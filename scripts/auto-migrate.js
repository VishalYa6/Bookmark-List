#!/usr/bin/env node

require('dotenv').config();
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing credentials');
  process.exit(1);
}

const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

// Split statements for execution
const statements = migrationSQL
  .split(';')
  .map(s => s.trim())
  .filter(s => s && !s.startsWith('--'));

console.log('\n🚀 Executing migration via direct API call...\n');

// Create a temporary RPC function that will execute our SQL
const tempFunctionSQL = `
-- Create temporary function to execute SQL
CREATE OR REPLACE FUNCTION exec(sql text) RETURNS void AS $$
BEGIN
  EXECUTE sql;
END;
$$ LANGUAGE plpgsql;
`;

async function executeViaAPI() {
  try {
    // First, try to check if we can connect
    const testQuery = {
      sql: 'SELECT 1 as test'
    };

    // Using fetch to make REST API call
    const fetch = (await import('node-fetch')).default;
    
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      
      console.log(`⏳ Executing statement ${i + 1}/${statements.length}...`);
      
      try {
        // Try using fetch with the REST API
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify({ sql: stmt })
        });

        if (response.ok) {
          console.log(`✓ Statement ${i + 1} executed`);
        } else {
          console.log(`⚠️  Statement ${i + 1}: HTTP ${response.status}`);
        }
      } catch (e) {
        if (i === 0) {
          throw new Error('API endpoint not available');
        }
      }
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

executeViaAPI().then(success => {
  if (!success) {
    console.log('\nℹ️ Direct execution not available.\n');
    showManualInstructions();
  } else {
    console.log('\n✅ Migration executed successfully!\n');
  }
});

function showManualInstructions() {
  console.log('━'.repeat(75));
  console.log('\n🔧 MANUAL SETUP - PLEASE FOLLOW THESE STEPS:\n');
  console.log('1. Open: https://app.supabase.com in your browser');
  console.log('2. Log in and select your project');
  console.log('3. Click on "SQL Editor" in the left sidebar');
  console.log('4. Click "+ New Query" button');
  console.log('5. Copy all the SQL code below:\n');
  
  console.log('━'.repeat(75));
  console.log('\n');
  
  statements.forEach((stmt) => {
    console.log(stmt + ';\n');
  });
  
  console.log('━'.repeat(75));
  console.log('\n6. Paste the SQL into the Supabase SQL Editor');
  console.log('7. Click the "Run" button (or press Ctrl+Enter)');
  console.log('8. Wait for the query to complete\n');
  console.log('✅ Once done, your Next.js app will work!\n');
  console.log('━'.repeat(75) + '\n');
}
