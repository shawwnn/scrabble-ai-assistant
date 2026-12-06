import { describe, expect, it } from "vitest";
import {
  isLocalOrigin,
  readOAuthCallbackError,
  resolveAuthRedirectUrl,
} from "./auth-config";

describe("isLocalOrigin", () => {
  it("recognizes browser-local origins", () => {
    expect(isLocalOrigin("http://localhost:8080")).toBe(true);
    expect(isLocalOrigin("http://127.0.0.1:8080")).toBe(true);
  });

  it("does not treat hosted origins as local", () => {
    expect(isLocalOrigin("https://scrabble-analyzer.vercel.app")).toBe(false);
  });
});

describe("resolveAuthRedirectUrl", () => {
  it("uses the current origin when no hosted callback is configured", () => {
    expect(resolveAuthRedirectUrl(undefined, "http://localhost:8080")).toBe(
      "http://localhost:8080",
    );
  });

  it("pins hosted OAuth to the configured origin", () => {
    expect(
      resolveAuthRedirectUrl(
        "https://scrabble-analyzer.vercel.app/",
        "https://preview-scrabble-analyzer.vercel.app",
      ),
    ).toBe("https://scrabble-analyzer.vercel.app");
  });

  it("rejects insecure non-local callback origins", () => {
    expect(
      resolveAuthRedirectUrl(
        "http://scrabble-analyzer.example.com",
        "https://scrabble-analyzer.vercel.app",
      ),
    ).toBe("https://scrabble-analyzer.vercel.app");
  });
});

describe("readOAuthCallbackError", () => {
  it("reads errors returned in either callback location", () => {
    expect(
      readOAuthCallbackError({
        search: "?error=access_denied&error_description=Login%20cancelled",
        hash: "",
      }),
    ).toBe("Login cancelled");
    expect(
      readOAuthCallbackError({ search: "", hash: "#error=server_error" }),
    ).toBe("server_error");
  });

  it("returns null for a normal callback", () => {
    expect(readOAuthCallbackError({ search: "", hash: "" })).toBeNull();
  });
});
