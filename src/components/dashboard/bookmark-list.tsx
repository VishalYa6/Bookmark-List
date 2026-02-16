'use client';

import { useEffect, useState } from 'react';
import type { Bookmark } from '@/lib/types';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import BookmarkCard from './bookmark-card';
import { Skeleton } from '@/components/ui/skeleton';

type BookmarkListProps = {
  initialBookmarks: Bookmark[];
};

export default function BookmarkList({ initialBookmarks }: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Artificial delay to show skeleton loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel('realtime-bookmarks')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookmarks' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setBookmarks((currentBookmarks) => [payload.new as Bookmark, ...currentBookmarks]);
          } else if (payload.eventType === 'DELETE') {
            setBookmarks((currentBookmarks) =>
              currentBookmarks.filter((b) => b.id !== (payload.old as Bookmark).id)
            );
          } else if (payload.eventType === 'UPDATE') {
             setBookmarks((currentBookmarks) =>
                currentBookmarks.map((b) => (b.id === (payload.new as Bookmark).id ? payload.new as Bookmark : b))
             );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
            <div key={i} className="p-4 border rounded-lg">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        ))}
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
        <div className="text-center py-20 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-medium text-muted-foreground">No bookmarks yet.</h2>
            <p className="text-muted-foreground mt-2">Click "Add Bookmark" to get started!</p>
        </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {bookmarks.map((bookmark) => (
        <BookmarkCard key={bookmark.id} bookmark={bookmark} />
      ))}
    </div>
  );
}
