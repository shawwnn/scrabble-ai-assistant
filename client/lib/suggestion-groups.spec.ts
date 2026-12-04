import { describe, expect, it } from "vitest";
import type { Move, WordGroupSummary } from "@shared/api";
import { moveKey, sortPlacementMoves, sortWordGroups } from "@/lib/suggestion-groups";

const move = (word: string, score: number, row = 0): Move => ({
  word,
  wordLength: word.length,
  row,
  col: 0,
  direction: "horizontal",
  firstTile: null,
  tiles: [],
  rackTilesUsed: 1,
  leftoverRack: [],
  hooks: [],
  boardTilesUsed: [],
  bingo: false,
  bingoBonus: 0,
  score,
  crosswords: [],
});

const group = (word: string, score: number): WordGroupSummary => ({
  id: word,
  word,
  bestMove: move(word, score),
  placementCount: 2,
});

describe("grouped suggestion helpers", () => {
  it("sorts word groups by points in both directions", () => {
    const groups = [group("LOW", 8), group("HIGH", 12), group("MID", 10)];
    expect(sortWordGroups(groups, { mode: "points", direction: "descending" }).map((item) => item.word))
      .toEqual(["HIGH", "MID", "LOW"]);
    expect(sortWordGroups(groups, { mode: "points", direction: "ascending" }).map((item) => item.word))
      .toEqual(["LOW", "MID", "HIGH"]);
  });

  it("sorts detail placements without adding a rank", () => {
    const moves = [move("WORD", 8, 2), move("WORD", 12, 1), move("WORD", 10, 3)];
    expect(sortPlacementMoves(moves, { mode: "points", direction: "descending" }).map((item) => item.score))
      .toEqual([12, 10, 8]);
  });

  it("keeps blank-tile variants distinct in placement keys", () => {
    const tile = { row: 0, col: 0, letter: "A", blank: false };
    const regular = { ...move("A", 1), tiles: [tile] };
    const blank = { ...move("A", 0), tiles: [{ ...tile, blank: true }] };
    expect(moveKey(regular)).not.toBe(moveKey(blank));
  });
});
