import { create } from "zustand";
import { supabase } from "./supabase";
import type { User } from "@supabase/supabase-js";

interface AuthState {
  /** Current logged-in Supabase user, or null. */
  user: User | null;
  /** True while the initial session is still being resolved. */
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  loading: true,

  signInWithGoogle: async () => {
    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first.",
      );
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
  },

  signOut: async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  },
}));

// Resolve the initial session + subscribe to auth changes (PKCE redirect
// from Google is handled automatically by getSession()).
if (typeof window !== "undefined" && supabase) {
  supabase.auth.getSession().then(({ data: { session } }) => {
    useAuthStore.setState({ user: session?.user ?? null, loading: false });
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    useAuthStore.setState({ user: session?.user ?? null, loading: false });
  });
} else if (typeof window !== "undefined") {
  // Supabase env vars missing — stop the loading spinner so the app can show
  // the "not configured" login screen instead of hanging forever.
  useAuthStore.setState({ user: null, loading: false });
}
