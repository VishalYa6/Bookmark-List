# Supabase Setup Guide

## Database Setup

To set up the bookmarks table in your Supabase project, follow these steps:

### Using Supabase Dashboard (Recommended)

1. Go to [https://app.supabase.com](https://app.supabase.com) and log in to your account
2. Select your project: **gwqocapnoiimzzzaidqn**
3. Navigate to **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy the entire contents from `/supabase/migrations/001_create_bookmarks_table.sql`
6. Paste it into the SQL editor
7. Click **Run** to execute the migration

### What Gets Created

The migration script will:
- Create a `bookmarks` table with proper schema
- Add indexes for performance optimization
- Enable Row Level Security (RLS)
- Add RLS policies to ensure users can only see/modify their own bookmarks

### Columns Created

- `id` - Unique identifier (UUID)
- `user_id` - Reference to the authenticated user
- `url` - The bookmark URL
- `title` - Bookmark title
- `description` - Optional bookmark description
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### After Setup

Once the migration runs successfully:
1. Return to your Next.js app
2. The error should be resolved
3. Users can now create and fetch bookmarks

If you encounter any issues, check the Supabase dashboard for error messages or RLS policy violations.
