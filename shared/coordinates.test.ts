import { describe, expect, it } from "vitest";
import { formatCoordinate, parseCoordinate } from "./coordinates";

describe("Scrabble coordinates", () => {
  it("uses H8 for the zero-based center square", () => {
    expect(formatCoordinate(7, 7)).toBe("H8");
    expect(parseCoordinate("H8")).toEqual({ row: 7, col: 7 });
  });

  it("round-trips the professional A-O and 1-15 board boundary", () => {
    expect(formatCoordinate(0, 0)).toBe("A1");
    expect(formatCoordinate(14, 14)).toBe("O15");
    expect(parseCoordinate("a1")).toEqual({ row: 0, col: 0 });
    expect(parseCoordinate("O15")).toEqual({ row: 14, col: 14 });
  });

  it("rejects coordinates outside the 15 by 15 board", () => {
    expect(parseCoordinate("P1")).toBeNull();
    expect(parseCoordinate("A16")).toBeNull();
    expect(() => formatCoordinate(15, 0)).toThrow();
  });
});
