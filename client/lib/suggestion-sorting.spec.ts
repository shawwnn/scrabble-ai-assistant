import { describe, expect, it } from "vitest";
import type { Move } from "@shared/api";
import { nextSuggestionSortState, sortSuggestionMoves, type SuggestionSortState } from "@/lib/suggestion-sorting";

const move = (word: string, score: number, row = 0): Move => ({
  word, wordLength: word.length, row, col: 0, direction: "horizontal", firstTile: null,
  tiles: [], rackTilesUsed: 0, leftoverRack: [], hooks: [], boardTilesUsed: [], bingo: false,
  bingoBonus: 0, score, crosswords: [],
});

describe("suggestion sorting", () => {
  it("toggles the active mode and resets a newly selected mode", () => {
    const points: SuggestionSortState = { mode: "points", direction: "descending" };
    expect(nextSuggestionSortState(points, "points").direction).toBe("ascending");
    expect(nextSuggestionSortState(points, "alphabetical")).toEqual({ mode: "alphabetical", direction: "ascending" });
  });

  it("sorts alphabetically in both directions", () => {
    const moves = [move("ZEBRA", 1), move("APPLE", 2), move("MANGO", 3)];
    expect(sortSuggestionMoves(moves, { mode: "alphabetical", direction: "ascending" }).map((item) => item.word)).toEqual(["APPLE", "MANGO", "ZEBRA"]);
    expect(sortSuggestionMoves(moves, { mode: "alphabetical", direction: "descending" }).map((item) => item.word)).toEqual(["ZEBRA", "MANGO", "APPLE"]);
  });

  it("reverses points and letters using their active sort", () => {
    const moves = [move("CAT", 8), move("SQUARE", 4), move("DOG", 12)];
    expect(sortSuggestionMoves(moves, { mode: "points", direction: "descending" }).map((item) => item.word)).toEqual(["DOG", "CAT", "SQUARE"]);
    expect(sortSuggestionMoves(moves, { mode: "points", direction: "ascending" }).map((item) => item.word)).toEqual(["SQUARE", "CAT", "DOG"]);
    expect(sortSuggestionMoves(moves, { mode: "letters", direction: "ascending" }).map((item) => item.word)).toEqual(["CAT", "DOG", "SQUARE"]);
  });
});
