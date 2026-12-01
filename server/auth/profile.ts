import type { User } from "@supabase/supabase-js";
import { getSupabase, hasSupabaseConfig } from "../db/supabase.js";

export function profileRowForUser(user: Pick<User, "id" | "email" | "user_metadata">) {
  return {
    id: user.id,
    email: user.email ?? "",
    display_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
    avatar_url: user.user_metadata?.avatar_url ?? null,
    updated_at: new Date().toISOString(),
  };
}

export async function upsertOwnerProfile(user: User) {
  if (!hasSupabaseConfig()) throw new Error("Supabase is not configured.");
  const profile = profileRowForUser(user);
  const { data, error } = await getSupabase().from("profiles").upsert(profile, { onConflict: "id" }).select().single();
  if (error) throw error;
  return data;
}
