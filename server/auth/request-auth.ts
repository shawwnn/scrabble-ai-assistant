import type { Request } from "express";
import type { User } from "@supabase/supabase-js";
import { getSupabase, hasSupabaseConfig } from "../db/supabase.js";
import { isApprovedOwner } from "./owner.js";

export type RequestAuth = {
  token: string;
  user: User;
  isOwner: boolean;
};

export function readBearerToken(request: Request): string | null {
  const value = request.header("authorization");
  if (!value?.startsWith("Bearer ")) return null;
  const token = value.slice("Bearer ".length).trim();
  return token || null;
}

export async function authenticateRequest(request: Request): Promise<RequestAuth | null> {
  const token = readBearerToken(request);
  if (!token) return null;
  if (!hasSupabaseConfig()) throw new Error("Supabase authentication is not configured.");

  const { data, error } = await getSupabase().auth.getUser(token);
  if (error || !data.user) throw new Error("The Supabase access token is invalid.");
  return { token, user: data.user, isOwner: isApprovedOwner(data.user) };
}
