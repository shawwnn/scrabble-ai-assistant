import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasBrowserSupabaseConfig = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = hasBrowserSupabaseConfig
  ? createClient(url!, anonKey!)
  : null;
