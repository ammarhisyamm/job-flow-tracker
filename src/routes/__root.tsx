import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  // NOTE: Do NOT call useRouter() here at the top level.
  // During SSR error rendering, router.stores is not yet initialized and
  // accessing router.stores.__store throws "Cannot read properties of null".
  // Instead, use a click handler that safely attempts invalidation.
  const handleRetry = () => {
    try {
      // Dynamically access router only when the button is actually clicked
      // (i.e. always in the browser, never during SSR).
      reset();
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    } catch {
      reset();
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong.</p>
        {error?.message && (
          <p className="mt-1 text-xs text-muted-foreground/60 font-mono break-all">{error.message}</p>
        )}
        <button
          onClick={handleRetry}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "JobTrack — Job Application Tracker" },
      { name: "description", content: "Track all your job applications in one place." },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { Toaster } from "sonner";
import { useEffect } from "react";
import { useApplicationStore } from "@/lib/store";
import { useAuthStore } from "@/lib/auth-store";
import { LoginPage } from "./login";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const loadApplications = useApplicationStore((state) => state.loadApplications);
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);

  useEffect(() => {
    if (user) {
      loadApplications();
    }
  }, [user, loadApplications]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster position="top-right" closeButton richColors />
    </QueryClientProvider>
  );
}
