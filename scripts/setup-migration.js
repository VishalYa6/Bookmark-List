#!/usr/bin/env node

/**
 * Supabase Database Migrator
 * Executes migrations by providing SQL content for the Supabase dashboard
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔐 Supabase Database Migration Setup');
console.log('=====================================\n');

const migrationPath = path.join(__dirname, '../supabase/migrations/001_create_bookmarks_table.sql');

if (!fs.existsSync(migrationPath)) {
  console.error('❌ Migration file not found:', migrationPath);
  process.exit(1);
}

const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');
const timestamp = new Date().toISOString();

console.log('✓ Migration file loaded successfully\n');

// Create a formatted output file
const outputPath = path.join(__dirname, '../.migration-ready.sql');
fs.writeFileSync(outputPath, migrationSQL);

console.log('📋 To apply this migration, follow these steps:\n');
console.log('1. Open your Supabase Dashboard:');
console.log('   https://app.supabase.com\n');

console.log('2. Select your project:');
console.log('   gwqocapnoiimzzzaidqn\n');

console.log('3. Navigate to SQL Editor (left sidebar)\n');

console.log('4. Click "New Query"\n');

console.log('5. Copy and paste the following SQL:\n');
console.log('─'.repeat(80));
console.log(migrationSQL);
console.log('─'.repeat(80));
console.log('\n6. Click the "Run" button (or press Ctrl+Enter)\n');

console.log('7. Wait for the query to complete and verify the bookmarks table');
console.log('   is created in the Table Editor\n');

console.log('✅ Once complete, your app will be ready to use!\n');

// Optional: Show where the SQL is saved
console.log(`💾 SQL content saved to: ${path.relative(process.cwd(), outputPath)}\n`);
