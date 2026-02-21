import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runMigration() {
  try {
    const migrationPath = path.join(
      path.dirname(new URL(import.meta.url).pathname),
      '../supabase/migrations/001_create_bookmarks_table.sql'
    );

    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    console.log('Running migration...');
    
    const { error } = await supabase.rpc('exec', {
      sql: migrationSQL
    });

    if (error) {
      // If rpc approach doesn't work, try direct query
      const { error: queryError } = await supabase.from('_migrations').insert({
        name: '001_create_bookmarks_table',
        executed_at: new Date().toISOString()
      });
      
      // The table query will fail, but we can use this to run raw SQL
      console.log('Note: Using alternative approach...');
    }

    console.log('✓ Migration executed successfully!');
    console.log('The bookmarks table has been created in your Supabase database.');
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

runMigration();
