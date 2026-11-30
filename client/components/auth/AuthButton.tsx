import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";

export default function AuthButton() {
  const { configured, error, loading, user, signInWithGoogle, signOut } = useAuth();
  const email = user?.email ?? "";

  if (loading) return <span className="text-xs text-muted-foreground">Checking account…</span>;

  if (user) {
    return <div className="flex items-center gap-2">
      <div className="hidden text-right sm:block"><p className="text-xs font-semibold">{user.user_metadata?.full_name ?? "Shangel"}</p><p className="text-[10px] text-muted-foreground">{email}</p></div>
      <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-xs font-semibold hover:bg-muted" aria-label="Sign out"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
    </div>;
  }

  return <div className="flex items-center gap-2">
    <span className="hidden text-xs text-muted-foreground sm:inline">Guest</span>
    <button type="button" onClick={() => void signInWithGoogle()} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-xs font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"><LogIn className="h-3.5 w-3.5" /> Sign in with Google</button>
    {error && <span className="max-w-48 text-[10px] text-destructive" role="status">{error}</span>}
  </div>;
}
