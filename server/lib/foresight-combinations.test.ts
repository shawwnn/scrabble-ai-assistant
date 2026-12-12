import { describe, expect, it } from "vitest";
import { enumerateTileDraws } from "./foresight-combinations";

describe("enumerateTileDraws", () => {
  it("preserves duplicate-letter multisets", () => {
    const draws = enumerateTileDraws(["A", "A", "B"], 2);

    expect(draws.map((draw) => draw.join("")).sort()).toEqual(["AA", "AB"]);
  });

  it("keeps blanks as physical draw values", () => {
    const draws = enumerateTileDraws(["?", "A", "B"], 1);

    expect(draws).toContainEqual(["?"]);
    expect(draws).toHaveLength(3);
  });

  it("returns no draws when the requested count is impossible", () => {
    expect(enumerateTileDraws(["A"], 2)).toEqual([]);
  });

  it("supports a hard result cap for deeper draw searches", () => {
    expect(enumerateTileDraws(["A", "B", "C", "D"], 2, 3)).toHaveLength(3);
  });
});
