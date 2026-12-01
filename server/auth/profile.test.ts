import { describe, expect, it } from "vitest";
import { profileRowForUser } from "./profile.js";

describe("profileRowForUser", () => {
  it("maps the stable auth ID and Google profile fields", () => {
    const row = profileRowForUser({ id: "owner-id", email: "owner@example.com", user_metadata: { full_name: "Owner", avatar_url: "https://example.com/avatar" } });
    expect(row).toMatchObject({ id: "owner-id", email: "owner@example.com", display_name: "Owner", avatar_url: "https://example.com/avatar" });
    expect(row.updated_at).toEqual(expect.any(String));
  });
});
