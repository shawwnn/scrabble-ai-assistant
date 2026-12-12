import { describe, expect, it } from "vitest";
import type { ForesightRequest } from "@shared/foresight";
import { createDictionary } from "./dictionary";
import { searchForesightScenarios } from "./foresight-search";

const candidate = {
  word: "R",
  wordLength: 1,
  row: 7,
  col: 7,
  direction: "horizontal",
  score: 1,
  tiles: [{ row: 7, col: 7, letter: "R" }],
  leftoverRack: ["A", "A", "A", "A", "A", "A"],
} as any;

describe("searchForesightScenarios", () => {
  it("returns a connected future move for a physical draw", () => {
    const input: ForesightRequest = {
      board: [],
      rack: ["R", "A", "A", "A", "A", "A", "A"],
      dictionary: "CSW2024",
      candidates: [candidate],
      bag: ["E"],
      maxDrawTiles: 1,
    };
    const result = searchForesightScenarios(
      input,
      createDictionary(["RE"]),
    );

    expect(result.status).toBe("ready");
    expect(result.scenarios[0]).toMatchObject({
      favorableTiles: ["E"],
      futureMove: { word: "RE" },
      drawProbability: 1,
      probabilityStatus: "calculated",
      expectedFutureScore: 2,
      rankingScore: 3,
    });
  });
});
