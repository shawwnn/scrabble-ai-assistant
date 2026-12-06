import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { resolveAuthRedirectUrl } from "./auth-config";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const configuredAuthRedirectUrl =
  import.meta.env.VITE_AUTH_REDIRECT_URL ||
  (import.meta.env.PROD ? "https://scrabble-analyzer.vercel.app" : undefined);

export const hasBrowserSupabaseConfig = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = hasBrowserSupabaseConfig
  ? createClient(url!, anonKey!)
  : null;

export function getAuthRedirectUrl(): string {
  return resolveAuthRedirectUrl(
    configuredAuthRedirectUrl,
    window.location.origin,
  );
}
