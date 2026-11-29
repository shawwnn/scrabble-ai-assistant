import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

function supabaseSecretKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
}

export function hasSupabaseConfig(): boolean {
  return Boolean(process.env.SUPABASE_URL && supabaseSecretKey());
}

export function getSupabase(): SupabaseClient {
  client ??= createClient(process.env.SUPABASE_URL!, supabaseSecretKey()!);
  return client;
}
