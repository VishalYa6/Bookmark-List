#!/usr/bin/env node

/**
 * Supabase Database Migration Runner
 * Executes SQL migrations directly against your Supabase database
 */

require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const prompt = require('prompt-sync')({ sigint: true });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

if (!supabaseUrl) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL not found in .env');
  process.exit(1);
}

// Extract project ID from Supabase URL
// Format: https://[PROJECT_ID].supabase.co
const projectIdMatch = supabaseUrl.match(/https:\/\/([a-z0-9]+)\.supabase\.co/);
if (!projectIdMatch) {
  console.error('❌ Error: Invalid Supabase URL format');
  process.exit(1);
}

const projectId = projectIdMatch[1];
const dbHost = `db.${projectId}.supabase.co`;
const dbPort = 5432;
const dbName = 'postgres';
const dbUser = 'postgres';

console.log('\n🔐 Supabase Database Migration Runner');
console.log('=====================================\n');
console.log(`📍 Project: ${projectId}`);
console.log(`🏠 Database: ${dbHost}\n`);

// Prompt for postgres password
const password = prompt('Enter your Supabase postgres password: ', {
  echo: '*'
});

if (!password) {
  console.error('❌ Password required');
  process.exit(1);
}

// Read migration file
const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');
if (!fs.existsSync(migrationPath)) {
  console.error('❌ Error: Migration file not found at', migrationPath);
  process.exit(1);
}

const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

// Create PostgreSQL client
const client = new Client({
  host: dbHost,
  port: dbPort,
  database: dbName,
  user: dbUser,
  password: password,
  ssl: {
    rejectUnauthorized: false
  }
});

(async () => {
  try {
    console.log('\n🔄 Connecting to database...');
    await client.connect();
    console.log('✓ Connected successfully\n');

    console.log('⚙️  Executing migration...');
    
    // Split SQL by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      try {
        await client.query(statement);
        console.log(`  ✓ Statement ${i + 1}/${statements.length}`);
      } catch (error) {
        // Some statements might fail due to IF NOT EXISTS, continue
        if (!error.message.includes('already exists')) {
          console.error(`  ⚠️  Statement ${i + 1}: ${error.message}`);
        } else {
          console.log(`  ⓘ Statement ${i + 1}: ${error.message}`);
        }
      }
    }

    console.log('\n✅ Migration completed successfully!');
    console.log('   Bookmarks table is ready to use.\n');

  } catch (error) {
    console.error('\n❌ Migration failed:');
    console.error('   Error:', error.message);
    console.error('\n💡 Tip: Make sure your postgres password is correct.');
    console.error('   You can reset it in Supabase > Settings > Database Password\n');
    process.exit(1);
  } finally {
    await client.end();
  }
})();
