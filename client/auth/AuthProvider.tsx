import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { hasBrowserSupabaseConfig, supabase } from "@/lib/supabase";

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  user: User | null;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function validateOwnerSession(session: Session): Promise<boolean> {
  const response = await fetch("/api/auth/session", {
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  return response.ok;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(hasBrowserSupabaseConfig);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const acceptSession = async (nextSession: Session | null) => {
      if (!nextSession) {
        if (active) {
          setSession(null);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      try {
        const approved = await validateOwnerSession(nextSession);
        if (!active) return;
        if (!approved) {
          await supabase.auth.signOut();
          setSession(null);
          setError("This application is restricted to the approved Google account.");
        } else {
          setSession(nextSession);
          setError(null);
        }
      } catch {
        if (active) {
          await supabase.auth.signOut();
          setSession(null);
          setError("Unable to verify the Google account right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void supabase.auth.getSession().then(({ data }) => acceptSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void acceptSession(nextSession);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    configured: hasBrowserSupabaseConfig,
    loading,
    user: session?.user ?? null,
    error,
    signInWithGoogle: async () => {
      if (!supabase) {
        setError("Google login is not configured for this deployment.");
        return;
      }
      setError(null);
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: { prompt: "select_account" },
        },
      });
      if (signInError) setError(signInError.message);
    },
    signOut: async () => {
      if (!supabase) return;
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) setError(signOutError.message);
    },
  }), [error, loading, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
