import type { User as SupabaseUser } from '@supabase/supabase-js';

export type Database = {
  public: {
    Tables: {
      bookmarks: {
        Row: {
          id: string;
          created_at: string;
          title: string;
          url: string;
          description: string | null;
          user_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          title: string;
          url: string;
          description?: string | null;
          user_id: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          title?: string;
          url?: string;
          description?: string | null;
          user_id?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
  };
};

export type Bookmark = Database['public']['Tables']['bookmarks']['Row'];
export type User = SupabaseUser;
