import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

export function LoginPage() {
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogle = async () => {
    setLoading(true);
    setError("");
    try {
      await signInWithGoogle();
      // Redirect to Google happens automatically; nothing to do here.
    } catch (err: any) {
      setError(err?.message ?? "Failed to start Google sign-in.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-xl border bg-card p-8 text-center" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-foreground text-background text-lg font-bold">
            J
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">JobTrack</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track all your job applications in one place.
          </p>

          <div className="mt-6">
            <button
              onClick={handleGoogle}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#fff"
                    d="M12.48 10.92v3.28h7.84c-.24 1.84-.93 3.25-1.97 4.26-1.21 1.18-2.99 1.98-5.87 1.98-4.68 0-8.28-3.76-8.28-8.4 0-4.63 3.6-8.4 8.28-8.4 2.57 0 4.7.92 6.32 2.45l-2.43 2.33c-.62-.6-1.57-1.33-3.89-1.33-2.96 0-5.39 2.3-5.39 5.35 0 3.06 2.43 5.35 5.39 5.35 3.07 0 4.4-1.95 4.68-3.35H12.48z"
                  />
                </svg>
              )}
              Continue with Google
            </button>

            {error && (
              <p className="mt-3 text-xs text-destructive">{error}</p>
            )}

            {!supabase && (
              <p className="mt-3 text-xs text-muted-foreground">
                Supabase is not configured. Set VITE_SUPABASE_URL and
                VITE_SUPABASE_ANON_KEY, then rebuild.
              </p>
            )}
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Sign in to access your personal job tracker.
        </p>
      </div>
    </div>
  );
}
