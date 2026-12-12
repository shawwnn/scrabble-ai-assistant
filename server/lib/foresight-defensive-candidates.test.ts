import { describe, expect, it } from "vitest";
import { createDictionary } from "./dictionary";
import { compareDefensiveCandidates } from "./foresight-defensive-candidates";
import { normalizeDefensiveInput } from "./foresight-defensive-input";

describe("defensive candidate comparison", () => {
  it("finds a candidate that removes a known-rack bingo lane", () => {
    const result = compareDefensiveCandidates(
      normalizeDefensiveInput({
        board: [],
        rack: ["Z"],
        dictionary: "CSW2024",
        bag: [],
        candidates: [
          {
            word: "Z",
            wordLength: 1,
            row: 7,
            col: 7,
            direction: "horizontal",
            firstTile: { row: 7, col: 7, letter: "Z" },
            tiles: [{ row: 7, col: 7, letter: "Z" }],
            rackTilesUsed: 1,
            leftoverRack: [],
            hooks: [],
            boardTilesUsed: [],
            bingo: false,
            bingoBonus: 0,
            score: 10,
            crosswords: [],
          },
        ],
        opponentRack: ["T", "U", "R", "G", "E", "N", "T"],
      }),
      createDictionary(["TURGENT", "Z"]),
    );
    expect(result[0]?.threatReduction).toBeGreaterThan(0);
    expect(result[0]?.after.bingoCount).toBe(0);
  });
});
