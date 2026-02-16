'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { suggestBookmarkDetails } from '@/ai/flows/suggest-bookmark-details';
import { z } from 'zod';

export async function getBookmarks() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated', data: null };
  }

  const { data, error } = await supabase
    .from('bookmarks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return { data, error };
}

const addBookmarkSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL.' }),
  title: z.string().min(1, { message: 'Title is required.' }),
  description: z.string().optional(),
});

export async function addBookmark(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Authentication required.' };
  }

  const validatedFields = addBookmarkSchema.safeParse({
    url: formData.get('url'),
    title: formData.get('title'),
    description: formData.get('description'),
  });
  
  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { url, title, description } = validatedFields.data;

  const { error } = await supabase
    .from('bookmarks')
    .insert({ url, title, description, user_id: user.id });

  if (error) {
    return { error: 'Failed to add bookmark.' };
  }

  revalidatePath('/');
  return { success: true };
}


export async function deleteBookmark(id: string) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('bookmarks').delete().match({ id, user_id: user.id });
  revalidatePath('/');
}

export async function getBookmarkSuggestions(url: string) {
    if (!url) {
        return { error: 'URL is required.' };
    }
    try {
        const result = await suggestBookmarkDetails({ url });
        return { data: result };
    } catch (error) {
        console.error('Error getting bookmark suggestions:', error);
        return { error: 'Failed to get suggestions from AI.' };
    }
}
