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
      filterSuggestionMoves(moves, { contains: "P", coordinate: "F6" }),
    ).toEqual(moves);
  });

  it("rejects a wrong letter, a move that misses the square, or an invalid filter", () => {
    const moves = [move("APPLE", 5, 3, "horizontal")];
    expect(
      filterSuggestionMoves(moves, { contains: "A", coordinate: "F6" }),
    ).toEqual([]);
    expect(
      filterSuggestionMoves(moves, { contains: "P", coordinate: "F7" }),
    ).toEqual([]);
    expect(
      filterSuggestionMoves(moves, { contains: "P", coordinate: "Z99" }),
    ).toEqual([]);
  });

  it("supports contains and target-only filters", () => {
    const moves = [
      move("PANE", 5, 5, "horizontal"),
      move("APPLE", 5, 3, "horizontal"),
      move("MOP", 3, 5, "vertical"),
    ];

    expect(filterSuggestionMoves(moves, { contains: "P" }).map((item) => item.word)).toEqual(["PANE", "APPLE", "MOP"]);
    expect(filterSuggestionMoves(moves, { coordinate: "F6" }).map((item) => item.word)).toEqual(["PANE", "APPLE", "MOP"]);
  });

  it("removes unrelated moves from a contains filter", () => {
    const moves = [
      move("TEEVEE", 12, 1, "horizontal"),
      move("UT", 6, 7, "vertical"),
      move("EVE", 5, 7, "vertical"),
    ];

    expect(filterSuggestionMoves(moves, { contains: "U" }).map((item) => item.word)).toEqual(["UT"]);
  });

  it("matches the blank-tile marker and blank tiles at a target square", () => {
    const blankMove = move("QA", 0, 0, "horizontal");
    blankMove.tiles = [{ row: 0, col: 0, letter: "Q", blank: true }];
    const regularMove = move("QA", 0, 0, "horizontal");
    regularMove.tiles = [{ row: 0, col: 0, letter: "Q" }];

    expect(filterSuggestionMoves([blankMove, regularMove], { contains: "?" }))
      .toEqual([blankMove]);
    expect(filterSuggestionMoves([blankMove, regularMove], { contains: "?", coordinate: "A1" }))
      .toEqual([blankMove]);
  });

  it("matches all filter letters in any order for include and exclude", () => {
    const moves = [
      move("JOINERS", 0, 0, "horizontal"),
      move("ESR", 0, 0, "horizontal"),
      move("SRE", 0, 0, "horizontal"),
      move("SER", 0, 0, "horizontal"),
      move("JOINER", 0, 0, "horizontal"),
      move("TILE", 0, 0, "horizontal"),
    ];

    expect(filterSuggestionMoves(moves, { contains: "ERS" }).map((item) => item.word))
      .toEqual(["JOINERS", "ESR", "SRE", "SER"]);
    expect(filterSuggestionMoves(moves, { contains: "ERS", exclude: true }).map((item) => item.word))
      .toEqual([]);

    expect(filterSuggestionMoves([
      move("ANNAS", 0, 0, "horizontal"),
      move("NAIAN", 0, 0, "horizontal"),
    ], { contains: "SR", exclude: true }).map((item) => item.word))
      .toEqual(["NAIAN"]);
  });

  it("can exclude moves that match a letter at a target square", () => {
    const moves = [
      move("PANE", 5, 5, "horizontal"),
      move("APPLE", 5, 3, "horizontal"),
      move("MOP", 3, 5, "vertical"),
    ];

    expect(filterSuggestionMoves(moves, { contains: "P", coordinate: "F6", exclude: true }).map((item) => item.word))
      .toEqual([]);
    expect(filterSuggestionMoves(moves, { coordinate: "F6", exclude: true }).map((item) => item.word))
      .toEqual([]);
    expect(filterSuggestionMoves(moves, { contains: "PA", coordinate: "F6" })).toEqual([]);
  });
});
