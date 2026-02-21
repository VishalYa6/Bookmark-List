# 🚀 Supabase Database Setup - Complete Instructions

Your Supabase bookmarks table needs to be created. Follow these exact steps:

## ✅ Step-by-Step Instructions

### 1. Open Supabase Dashboard
- Go to: **https://app.supabase.com**
- Log in with your credentials

### 2. Select Your Project
- Click on your project: **gwqocapnoiimzzzaidqn**

### 3. Navigate to SQL Editor
- Click **"SQL Editor"** in the left sidebar
- You should see a list of existing queries

### 4. Create a New Query
- Click the **"+ New Query"** button (top right area)
- A blank SQL editor will open

### 5. Copy the Migration SQL
The SQL code below needs to be pasted into the SQL Editor. Copy the entire block:

```sql
-- Create bookmarks table
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON public.bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_created_at ON public.bookmarks(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can only see their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can insert their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can update their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON public.bookmarks;

-- Create RLS policies
CREATE POLICY "Users can only see their own bookmarks"
  ON public.bookmarks
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own bookmarks"
  ON public.bookmarks
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookmarks"
  ON public.bookmarks
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bookmarks"
  ON public.bookmarks
  FOR DELETE
  USING (auth.uid() = user_id);
```

### 6. Paste into Supabase
- In the SQL Editor, paste the SQL code above
- You should see all the SQL statements displayed

### 7. Execute the Query
- Click the **"Run"** button (or press `Ctrl+Enter` / `Cmd+Enter`)
- Wait for the query to complete (usually takes 1-2 seconds)
- You should see a success message

### 8. Verify Success
- You can verify it worked by running this query:
  ```sql
  SELECT table_name FROM information_schema.tables 
  WHERE table_schema = 'public' AND table_name = 'bookmarks';
  ```
- If it returns "bookmarks", the table was created successfully!

## ✨ What Gets Created

✅ **bookmarks** table with:
- `id` - Unique identifier
- `user_id` - Links to authenticated user
- `url` - The bookmark URL
- `title` - Bookmark title
- `description` - Optional description
- `created_at` - Creation timestamp
- `updated_at` - Last modified timestamp

✅ **Performance indexes** on:
- `user_id` - For fast user lookups
- `created_at` - For sorting recent bookmarks

✅ **Row-Level Security (RLS)** policies:
- Users can only see their own bookmarks
- Users can only add bookmarks to their account
- Users can only edit/delete their own bookmarks

## 🎉 After Setup

Once you've executed the SQL in Supabase:

1. Return to your Next.js app
2. Refresh the browser (or the dev server will auto-reload)
3. The error will be gone
4. You can now create and manage bookmarks!

## ❓ Troubleshooting

### If you get "table already exists" error
- That's fine! The migration uses `CREATE TABLE IF NOT EXISTS`
- Just skip the table creation and continue

### If you get an "access denied" error
- Make sure you're logged into Supabase with the correct account

### If nothing happens
- Check that your browser console isn't showing JavaScript errors
- Verify your `.env` file has the correct Supabase credentials

---

**Questions?** Check the Supabase documentation at https://supabase.com/docs
