import { describe, expect, it } from "vitest";
import { normalizeRack, reorderRack } from "@/lib/rack";

describe("normalizeRack", () => {
  it("uppercases letters and keeps blanks", () => {
    expect(normalizeRack("pGjB?si")).toBe("PGJB?SI");
  });

  it("removes invalid characters and caps the rack at seven tiles", () => {
    expect(normalizeRack("ab-12cdefgh")).toBe("ABCDEFG");
  });

  it("supports an empty rack", () => {
    expect(normalizeRack("   ")).toBe("");
  });

  it("reorders a tile without changing the rack contents", () => {
    expect(reorderRack("PGJB?SI", 4, 1)).toBe("P?GJBSI");
    expect(reorderRack("PGJB?SI", 0, 6)).toBe("GJB?SIP");
  });
});
