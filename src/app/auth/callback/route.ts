import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = requestUrl.origin;
  const code = requestUrl.searchParams.get('code');
  const error = requestUrl.searchParams.get('error');
  const errorDescription = requestUrl.searchParams.get('error_description');

  // If the provider returned an error, redirect to the login page with the error message.
  if (error || errorDescription) {
    const errorMessage = errorDescription || error || 'An unknown OAuth error occurred.';
    console.error('OAuth Callback Error:', errorMessage);
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorMessage)}`);
  }

  // If a code is present, exchange it for a session.
  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error('Error exchanging code for session:', exchangeError.message);
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('Authentication failed: ' + exchangeError.message)}`);
      }
    } catch (e: any) {
        console.error('Exception during code exchange:', e.message);
        return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('An unexpected error occurred during authentication.')}`);
    }
    // On success, redirect to the home page.
    const next = requestUrl.searchParams.get('next') ?? '/';
    return NextResponse.redirect(`${origin}${next}`);
  }

  // If there's no code and no error, it's an unexpected state.
  console.error('No code or error found in OAuth callback.');
  return NextResponse.redirect(`${origin}/login?error=Invalid%20authentication%20callback.`);
}
