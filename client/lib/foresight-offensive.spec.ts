import { describe, expect, it } from "vitest";
import type { Move } from "@shared/api";
import { evaluateOffensiveForesightScenario } from "./foresight-offensive";
import { createOngoingGameForesightTileState } from "./foresight-tile-state";

const move: Move = {
  word: "QI",
  wordLength: 2,
  row: 6,
  col: 10,
  direction: "horizontal",
  firstTile: { row: 6, col: 10, letter: "Q" },
  tiles: [{ row: 6, col: 10, letter: "Q" }],
  rackTilesUsed: 1,
  leftoverRack: ["A"],
  hooks: [],
  boardTilesUsed: [],
  bingo: false,
  bingoBonus: 0,
  score: 11,
  crosswords: [],
};

describe("evaluateOffensiveForesightScenario", () => {
  it("connects a scenario to the exact tile-state probability result", () => {
    const evaluated = evaluateOffensiveForesightScenario(
      createOngoingGameForesightTileState({
        id: "game-1",
        bag: [
          { id: "a-1", letter: "A", points: 1 },
          { id: "e-1", letter: "E", points: 1 },
        ],
      }),
      {
        currentMove: move,
        favorableTiles: ["A"],
        futureMove: null,
        reason: "The A draw enables the recorded follow-up.",
      },
    );

    expect(evaluated.currentMove).toBe(move);
    expect(evaluated.reason).toContain("A draw");
    expect(evaluated.drawProbability.status).toBe("calculated");
    expect(evaluated.drawProbability.probability).toBe(0.5);
  });
});
