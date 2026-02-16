import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/';
  const origin = requestUrl.origin;

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`);
      }
      console.error('Error exchanging code for session:', error.message);
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('Error authenticating: ' + error.message)}`);
    } catch (e: any) {
      console.error('Exception during code exchange:', e.message);
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('An unexpected error occurred during authentication.')}`);
    }
  }

  // An error from the provider may be in the URL query
  const errorDescription = requestUrl.searchParams.get('error_description');
  if (errorDescription) {
    console.error('Error from OAuth provider:', errorDescription);
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorDescription)}`);
  }
  
  console.error('No code or error found in callback.');
  return NextResponse.redirect(`${origin}/login?error=Could%20not%20authenticate%20user.`);
}
