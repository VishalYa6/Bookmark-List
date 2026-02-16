
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SupabaseConfigError() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Alert variant="destructive" className="max-w-lg">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Supabase Configuration Error</AlertTitle>
        <AlertDescription>
          <div className="space-y-4">
            <p>
              Your application is not configured to connect to Supabase. Please
              update your environment variables.
            </p>
            <p>
              Create a file named <code>.env</code> in the root of your project and
              add the following, replacing the placeholder values with your
              actual Supabase credentials:
            </p>
            <div className="p-4 rounded-md bg-zinc-900 text-white font-mono text-sm overflow-x-auto">
              <pre>
                <code>
                  NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
                  <br />
                  NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
                </code>
              </pre>
            </div>
            <p>
              You can find these values in your Supabase project's API settings.
              After updating the <code>.env</code> file, you will need to restart
              the development server.
            </p>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
}
