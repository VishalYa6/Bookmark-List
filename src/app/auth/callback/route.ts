import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    // Error exchanging code, fall through to redirect with the error.
    console.error('Error exchanging code for session:', error.message);
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
  }

  // An error from the provider may be in the URL query
  const errorDescription = searchParams.get('error_description');
  if (errorDescription) {
    console.error('Error from OAuth provider:', errorDescription);
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorDescription)}`);
  }
  
  console.error('Error exchanging code for session or no code found');
  return NextResponse.redirect(`${origin}/login?error=Could%20not%20authenticate%20user.`);
}
