import { describe, expect, it } from "vitest";
import { isApprovedOwner } from "./owner.js";

describe("isApprovedOwner", () => {
  it("requires the configured Google identity", () => {
    expect(isApprovedOwner({ id: "owner-id", email: "shangel@example.com", app_metadata: { provider: "google" } }, "shangel@example.com")).toBe(true);
  });

  it("rejects other providers and accounts", () => {
    expect(isApprovedOwner({ id: "owner", email: "shangel@example.com", app_metadata: { provider: "github" } }, "shangel@example.com")).toBe(false);
    expect(isApprovedOwner({ id: "other", email: "someone@example.com", app_metadata: { provider: "google" } }, "shangel@example.com")).toBe(false);
  });

  it("can pin the durable Supabase user ID after bootstrap", () => {
    expect(isApprovedOwner({ id: "owner-id", email: "changed@example.com", app_metadata: { provider: "google" } }, null, "owner-id")).toBe(true);
    expect(isApprovedOwner({ id: "other-id", email: "shangel@example.com", app_metadata: { provider: "google" } }, "shangel@example.com", "owner-id")).toBe(false);
  });
});
