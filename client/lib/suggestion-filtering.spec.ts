import { describe, expect, it } from "vitest";
import type { Move } from "@shared/api";
import { filterMovesByMinimumScore, filterSuggestionMoves } from "@/lib/suggestion-filtering";

const move = (
  word: string,
  row: number,
  col: number,
  direction: Move["direction"],
): Move => ({
  word,
  wordLength: word.length,
  row,
  col,
  direction,
  firstTile: null,
  tiles: [],
  rackTilesUsed: 0,
  leftoverRack: [],
  hooks: [],
  boardTilesUsed: [],
  bingo: false,
  bingoBonus: 0,
  score: 0,
  crosswords: [],
});

describe("targeted suggestion filtering", () => {
  it("keeps scores at or above 30 for the score toggle", () => {
    const moves = [
      { ...move("LOW", 5, 5, "horizontal"), score: 29 },
      { ...move("THRESHOLD", 5, 5, "horizontal"), score: 30 },
      { ...move("HIGH", 5, 5, "horizontal"), score: 42 },
    ];

    expect(filterMovesByMinimumScore(moves).map((item) => item.word)).toEqual(["THRESHOLD", "HIGH"]);
  });
  it("matches a letter at any position in a horizontal or vertical move", () => {
    const moves = [
      move("PANE", 5, 5, "horizontal"),
      move("APPLE", 5, 3, "horizontal"),
      move("MOP", 3, 5, "vertical"),
    ];
    expect(
      filterSuggestionMoves(moves, { letter: "P", coordinate: "F6" }),
    ).toEqual(moves);
  });

  it("rejects a wrong letter, a move that misses the square, or an invalid filter", () => {
    const moves = [move("APPLE", 5, 3, "horizontal")];
    expect(
      filterSuggestionMoves(moves, { letter: "A", coordinate: "F6" }),
    ).toEqual([]);
    expect(
      filterSuggestionMoves(moves, { letter: "P", coordinate: "F7" }),
    ).toEqual([]);
    expect(
      filterSuggestionMoves(moves, { letter: "P", coordinate: "Z99" }),
    ).toEqual([]);
  });

  it("supports letter-only and target-only filters", () => {
    const moves = [
      move("PANE", 5, 5, "horizontal"),
      move("APPLE", 5, 3, "horizontal"),
      move("MOP", 3, 5, "vertical"),
    ];

    expect(filterSuggestionMoves(moves, { letter: "P" }).map((item) => item.word)).toEqual(["PANE", "APPLE", "MOP"]);
    expect(filterSuggestionMoves(moves, { coordinate: "F6" }).map((item) => item.word)).toEqual(["PANE", "APPLE", "MOP"]);
  });

  it("removes unrelated moves from a letter-only filter", () => {
    const moves = [
      move("TEEVEE", 12, 1, "horizontal"),
      move("UT", 6, 7, "vertical"),
      move("EVE", 5, 7, "vertical"),
    ];

    expect(filterSuggestionMoves(moves, { letter: "U" }).map((item) => item.word)).toEqual(["UT"]);
  });

  it("supports excluding a letter from every matching word", () => {
    const moves = [
      move("JOINERS", 0, 0, "horizontal"),
      move("JOINER", 0, 0, "horizontal"),
      move("TILE", 0, 0, "horizontal"),
    ];

    expect(filterSuggestionMoves(moves, { letter: "S", exclude: true }).map((item) => item.word))
      .toEqual(["JOINER", "TILE"]);
  });

  it("can exclude moves that match a letter at a target square", () => {
    const moves = [
      move("PANE", 5, 5, "horizontal"),
      move("APPLE", 5, 3, "horizontal"),
      move("MOP", 3, 5, "vertical"),
    ];

    expect(filterSuggestionMoves(moves, { letter: "P", coordinate: "F6", exclude: true }).map((item) => item.word))
      .toEqual([]);
    expect(filterSuggestionMoves(moves, { coordinate: "F6", exclude: true }).map((item) => item.word))
      .toEqual([]);
  });
});
