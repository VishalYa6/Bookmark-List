#!/usr/bin/env node

const https = require('https');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Error: Missing environment variables');
  console.error('   - NEXT_PUBLIC_SUPABASE_URL');
  console.error('   - SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

async function runMigration() {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(supabaseUrl);
    
    const payload = JSON.stringify({
      query: migrationSQL.split(';').map(q => q.trim()).filter(q => q)
    });

    const options = {
      hostname: urlObj.hostname,
      port: 443,
      path: '/rest/v1/rpc/exec_sql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': payload.length,
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Prefer': 'return=minimal'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log('✓ Migration executed successfully!');
          console.log('  The bookmarks table has been created in your Supabase database.');
          resolve(true);
        } else {
          console.error('❌ Migration failed');
          console.error('  Status:', res.statusCode);
          console.error('  Response:', data);
          reject(new Error(`HTTP ${res.statusCode}`));
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request error:', error.message);
      reject(error);
    });

    req.write(payload);
    req.end();
  });
}

console.log('🔄 Running migration...');
console.log('  Project:', supabaseUrl);

runMigration().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
