# Bookmark List - Next.js App

A modern bookmark management application built with Next.js, Supabase, and TailwindCSS.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

## Setup Instructions

### 1. Environment Setup

Make sure your `.env` file has the following variables:
```
NEXT_PUBLIC_SUPABASE_URL=https://gwqocapnoiimzzzaidqn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=<your-publishable-key>
NEXT_PUBLIC_SITE_URL=http://localhost:9002
GEMINI_API_KEY=<your-gemini-api-key>
```

### 2. Database Setup

The application requires a `bookmarks` table in Supabase. To set this up:

1. Go to your Supabase dashboard: https://app.supabase.com
2. Select your project
3. Navigate to **SQL Editor**
4. Create a new query and paste the contents of `/supabase/migrations/001_create_bookmarks_table.sql`
5. Execute the query

See [supabase/README.md](supabase/README.md) for detailed instructions.

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) in your browser.

## Features

- User authentication via Supabase
- Create, read, and manage bookmarks
- AI-powered bookmark descriptions (using Google Gemini)
- Responsive design with TailwindCSS
- Row Level Security (RLS) for data protection

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── components/       # React components
├── lib/
│   ├── actions/      # Server actions (bookmarks, auth)
│   ├── supabase/     # Supabase client setup
│   └── types/        # TypeScript type definitions
└── ai/               # AI integration (Genkit flows)
```

## Technologies Used

- **Framework**: Next.js 15
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: TailwindCSS
- **UI Components**: shadcn/ui
- **AI**: Google Genkit with Gemini
- **Language**: TypeScript
