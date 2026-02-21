#!/usr/bin/env node

/**
 * Direct HTTP Execution of Supabase Migration
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing credentials');
  process.exit(1);
}

const migrationPath = path.join(__dirname, '../.migration-ready.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

// Split into individual statements
const statements = migrationSQL
  .split(';')
  .map(s => s.trim())
  .filter(s => s && !s.startsWith('--'));

console.log('\n🔄 Executing ' + statements.length + ' SQL statements...\n');

let completed = 0;

function executeStatement(sql, index) {
  return new Promise((resolve) => {
    const url = new URL(supabaseUrl);
    
    // Build payload - try to execute via a function endpoint
    const payload = JSON.stringify({
      sql: sql + ';'
    });

    const options = {
      method: 'POST',
      hostname: url.hostname,
      port: 443,
      path: '/rest/v1/rpc/execute_sql',  // This might not exist, but worth trying
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Length': payload.length,
        'Prefer': 'return=minimal'
      },
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log(`  ✓ Statement ${index + 1}`);
          completed++;
        } else if (res.statusCode === 404 || res.statusCode === 401) {
          // Function doesn't exist or auth failed
          if (index === 0) {
            console.log(`  ⓘ Direct SQL endpoint not available`);
            console.log(`     Please run SQL manually in Supabase Dashboard\n`);
          }
        } else {
          console.log(`  ⚠️  Statement ${index + 1}: HTTP ${res.statusCode}`);
        }
        resolve();
      });
    });

    req.on('error', () => {
      resolve();
    });

    req.write(payload);
    req.end();
  });
}

async function runAll() {
  for (let i = 0; i < statements.length; i++) {
    await executeStatement(statements[i], i);
  }

  console.log('\n' + (completed > 0 
    ? `✅ Executed ${completed} statements successfully!\n`
    : `ⓘ API execution not available\n`));

  console.log('📝 Manual Setup Instructions:');
  console.log('   1. Go to: https://app.supabase.com');
  console.log('   2. Open SQL Editor');
  console.log('   3. Create New Query');
  console.log('   4. Paste content from: .migration-ready.sql');
  console.log('   5. Click Run\n');
}

runAll();
