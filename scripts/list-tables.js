#!/usr/bin/env node

/**
 * Database Table Inspector
 * Lists all tables in the public schema
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function listTables() {
  try {
    // Query the information_schema to list all tables
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (error) {
      console.error('❌ Error querying tables:', error);
      return;
    }

    console.log('\n📊 Tables in public schema:');
    console.log('===========================\n');
    
    if (!data || data.length === 0) {
      console.log('⚠️  No tables found in public schema\n');
    } else {
      data.forEach((table, i) => {
        console.log(`${i + 1}. ${table.table_name}`);
      });
      console.log('');
    }

  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : error);
  }
}

listTables();
