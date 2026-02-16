# **App Name**: LinkWise

## Core Features:

- Google OAuth: Users can sign up and log in using their Google account, without needing a separate email/password.
- Add Bookmark: Logged-in users can add new bookmarks by providing a URL and a title.
- View Bookmarks: Display bookmarks in a list view, showing the title and URL.
- Real-time Updates: Bookmarks list updates in real-time without requiring a page refresh, using Supabase realtime feature.
- Delete Bookmark: Users can delete their own bookmarks.
- Bookmark Recommendations: Suggest titles or descriptions for bookmarks based on URL content using a tool that will parse the DOM of the URL. Powered by generative AI.

## Style Guidelines:

- Primary color: Soft purple (#A093E2), for calmness and focus
- Background color: Very light purple (#F1EFFB), a muted version of the primary color, creating a gentle contrast
- Accent color: Bluish purple (#7363BD), analogous to the primary color, for interactive elements.
- Font: 'Inter', a grotesque sans-serif, suitable for both headlines and body text. Note: currently only Google Fonts are supported.
- Simple, outline-style icons for actions like 'add,' 'delete,' and 'open link.'
- Clean, minimalist layout with a focus on readability and ease of use. Use of white space to create a sense of calm.
- Subtle transitions and animations on user interactions.