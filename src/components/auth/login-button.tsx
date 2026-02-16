'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { signInWithGoogle } from '@/lib/actions/auth';
import { Chrome } from 'lucide-react';

export default function LoginButton() {
  const [isPending, startTransition] = useTransition();

  const handleLogin = () => {
    startTransition(async () => {
      await signInWithGoogle();
    });
  };

  return (
    <Button
      variant="outline"
      type="button"
      onClick={handleLogin}
      disabled={isPending}
      className="w-full"
    >
      <Chrome className="mr-2 h-4 w-4" />
      Sign in with Google
    </Button>
  );
}
