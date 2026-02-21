#!/usr/bin/env node

/**
 * Supabase Database Setup Checker
 * Verifies and helps set up the bookmarks table
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);
const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

async function setupDatabase() {
  try {
    console.log('\n🔐 Supabase Database Setup');
    console.log('===========================\n');
    
    console.log('📍 Checking your database...\n');

    // Check if bookmarks table already exists
    console.log('1️⃣  Checking if bookmarks table exists...');
    
    const { count, error: checkError } = await supabase
      .from('bookmarks')
      .select('id', { count: 'exact', head: true });

    if (!checkError) {
      console.log('✓ Bookmarks table already exists!\n');
      console.log('✅ Your database is ready to use!\n');
      return;
    }

    // Table doesn't exist, show setup instructions
    console.log('⚠️  Bookmarks table not found\n');

    console.log('━'.repeat(70));
    console.log('\n✅ DATABASE SETUP REQUIRED\n');
    console.log('The bookmarks table hasn\'t been created yet. Follow these steps:\n');
    console.log('1. Open your browser: https://app.supabase.com');
    console.log('2. Log in and select your project');
    console.log('3. Navigate to: SQL Editor (left sidebar)');
    console.log('4. Click: "+ New Query"');
    console.log('5. Paste the SQL code shown below');
    console.log('6. Click: "Run" (or press Ctrl+Enter)\n');
    console.log('━'.repeat(70));
    console.log('\n');
    console.log(migrationSQL);
    console.log('\n' + '━'.repeat(70));
    console.log('\n✨ After running the SQL above:');
    console.log('  - Bookmarks table will be created');
    console.log('  - Row-level security (RLS) will be enabled');
    console.log('  - Your Next.js app will work without errors\n');

  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : error);
  }
}

setupDatabase();
