import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getBookmarks } from '@/lib/actions/bookmarks';
import Header from '@/components/dashboard/header';
import BookmarkList from '@/components/dashboard/bookmark-list';
import type { Bookmark } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: bookmarks, error } = await getBookmarks();

  if (error) {
    console.error('Error fetching bookmarks:', error);
    // Optionally render an error state
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header user={user} />
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 md:p-8">
        <BookmarkList initialBookmarks={(bookmarks as Bookmark[]) ?? []} />
      </main>
    </div>
  );
}
