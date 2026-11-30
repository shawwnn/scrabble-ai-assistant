import type { User } from "@supabase/supabase-js";

export function configuredOwnerEmail(): string | null {
  const value = process.env.OWNER_GOOGLE_EMAIL?.trim().toLowerCase();
  return value || null;
}

export function configuredOwnerUserId(): string | null {
  const value = process.env.OWNER_GOOGLE_USER_ID?.trim();
  return value || null;
}

export function hasOwnerConfiguration(): boolean {
  return Boolean(configuredOwnerUserId() || configuredOwnerEmail());
}

export function isApprovedOwner(user: Pick<User, "id" | "email" | "app_metadata">, expectedEmail = configuredOwnerEmail(), expectedUserId = configuredOwnerUserId()): boolean {
  const provider = user.app_metadata?.provider;
  if (provider !== "google") return false;
  if (expectedUserId) return user.id === expectedUserId;
  const normalizedExpectedEmail = expectedEmail?.trim().toLowerCase() || null;
  return Boolean(normalizedExpectedEmail && user.email && user.email.trim().toLowerCase() === normalizedExpectedEmail);
}
