#!/usr/bin/env node

/**
 * Direct Migration Executor via Supabase SQL
 * Uses REST API to execute migration SQL
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const https = require('https');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing credentials');
  process.exit(1);
}

// Read migration SQL
const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

// Split SQL by semicolons and filter empty statements
const statements = migrationSQL
  .split(';')
  .map(s => s.trim())
  .filter(s => s && !s.startsWith('--'));

console.log('\n🔄 Executing Migration...');
console.log('=======================\n');
console.log(`Found ${statements.length} SQL statements to execute\n`);

const url = new URL(supabaseUrl);
const projectId = url.hostname.split('.')[0];

// Function to execute a single SQL statement
function executeSQL(sql) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({ query: sql });

    const options = {
      hostname: url.hostname,
      port: 443,
      path: '/rest/v1/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Length': payload.length,
        'Prefer': 'return=minimal'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, data });
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

// Alternative: Use curl command to execute SQL via PostgreSQL wire protocol
async function runViaCurl() {
  const { execSync } = require('child_process');
  
  // This requires psql to be installed
  try {
    const fullSQL = statements.join('\n');
    const escapedSQL = fullSQL.replace(/"/g, '\\"');
    
    console.log('Attempting to execute via REST endpoint...\n');

    // Try to use the exec SQL endpoint if available
    const result = await executeSQL(statements[0]);
    
    if (result.status === 404) {
      throw new Error('SQL execution endpoint not available via REST API');
    }

    resolve();
  } catch (error) {
    console.log('⚠️  REST endpoint approach not available\n');
    return false;
  }
}

async function main() {
  try {
    console.log('Verifying migration SQL syntax...');
    
    // Check if migration file is valid
    if (statements.length === 0) {
      console.error('❌ No SQL statements found in migration file');
      process.exit(1);
    }

    console.log(`✓ ${statements.length} statements found\n`);

    // Try REST API approach
    console.log('⏳ Attempting automated SQL execution...\n');
    
    let success = false;
    try {
      const testResult = await executeSQL('SELECT 1');
      if (testResult.status >= 200 && testResult.status < 300) {
        success = true;
      }
    } catch (e) {
      // Continue to manual approach
    }

    if (!success) {
      console.log('━'.repeat(70));
      console.log('\n📋 MANUAL SETUP REQUIRED\n');
      console.log('The automated execution is not available. Please run this SQL');
      console.log('manually in your Supabase dashboard:\n');
      console.log('1. Go to: https://app.supabase.com');
      console.log('2. Select your project');
      console.log('3. Click: SQL Editor');
      console.log('4. Click: + New Query');
      console.log('5. Copy & paste the SQL below');
      console.log('6. Click: Run\n');
      console.log('━'.repeat(70));
      console.log('\n');
      
      statements.forEach((stmt, i) => {
        console.log(`-- Statement ${i + 1}`);
        console.log(stmt + ';\n');
      });

      console.log('━'.repeat(70));
      console.log('\nAfter executing, verify with:\n');
      console.log('   SELECT * FROM public.bookmarks LIMIT 1;\n');
    }

  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : error);
  }
}

main();
