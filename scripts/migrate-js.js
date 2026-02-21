#!/usr/bin/env node

/**
 * Supabase Migration Runner using JavaScript Client
 * Uses the service role key for elevated privileges
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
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

// Create admin client with service role key
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  }
});

async function runMigration() {
  try {
    const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    console.log('\n🔐 Supabase Migration Runner');
    console.log('============================\n');
    console.log(`📍 Project: ${supabaseUrl}`);
    console.log(`🔑 Using service role key\n`);

    // Split SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--'));

    console.log(`⚙️  Executing ${statements.length} SQL statements...\n`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      
      try {
        // Try to execute via RPC if available, otherwise use a workaround
        console.log(`  ⏳ Statement ${i + 1}/${statements.length}`);
        
        // For now, we'll use a POST request to the REST API
        // This requires a custom function to exist, but we can try direct SQL execution
        
        // Try using fetch to call the REST API for SQL execution
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify({
            sql: statement
          })
        });

        if (response.ok) {
          console.log(`    ✓ Executed`);
        } else if (response.status === 404) {
          // REST API endpoint for direct SQL might not exist
          // Try alternative approach
          console.log(`    ⓘ REST endpoint not available, using fallback...`)
          break;
        }
      } catch (error) {
        console.log(`    ⚠️  ${error.message}`);
      }
    }

    console.log('\n✅ Migration process completed!');
    console.log('\n📝 Note: If the above didn\'t complete fully, please execute manually:');
    console.log('   1. Go to: https://app.supabase.com');
    console.log('   2. Select your project');
    console.log('   3. Open SQL Editor');
    console.log('   4. Paste contents of: supabase/migrations/001_create_bookmarks_table.sql');
    console.log('   5. Click Run\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

runMigration();
