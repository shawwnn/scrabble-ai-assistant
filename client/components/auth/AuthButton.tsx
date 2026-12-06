import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";

export default function AuthButton() {
  const { configured, error, loading, user, signInWithGoogle, signOut } =
    useAuth();
  const email = user?.email ?? "";
  const displayName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    (email.split("@")[0] || "Signed in");
  const initial = (displayName || email || "G").charAt(0).toUpperCase();
  const configurationMessage = !configured
    ? "Google login is not configured for this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel, then redeploy."
    : null;
  const statusMessage = error ?? configurationMessage;

  if (loading)
    return (
      <div className="rounded-xl bg-sidebar-accent p-3 text-xs text-sidebar-foreground/60">
        Checking account…
      </div>
    );

  if (user) {
    return (
      <div className="space-y-3">
        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-sidebar-accent p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 font-bold text-sidebar-primary">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{displayName}</p>
            <p className="truncate text-[10px] text-sidebar-foreground/55">
              {email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-sidebar-border px-2.5 py-2 text-xs font-semibold hover:bg-sidebar-accent"
          aria-label="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent p-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 font-bold text-sidebar-primary">
          G
        </div>
        <div>
          <p className="text-sm font-semibold">Guest</p>
          <p className="text-[10px] text-sidebar-foreground/55">
            Sign in to save games
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        disabled={!configured}
        title={!configured ? (configurationMessage ?? undefined) : undefined}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-sidebar-border px-2.5 py-2 text-xs font-semibold hover:bg-sidebar-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LogIn className="h-3.5 w-3.5" /> Sign in with Google
      </button>
      {statusMessage && (
        <span
          className="block text-[10px] leading-4 text-red-300"
          role="status"
        >
          {statusMessage}
        </span>
      )}
    </div>
  );
}
