import { describe, expect, it } from "vitest";
import { normalizeDefensiveInput } from "./foresight-defensive-input";
import { detectSmallPlaySignals } from "./foresight-defensive-opponent-signals";
import { detectSpecialOpponentSignals } from "./foresight-defensive-special-signals";

const move = (overrides = {}) =>
  ({
    word: "S",
    rackTilesUsed: 1,
    score: 15,
    bingo: false,
    tiles: [],
    ...overrides,
  }) as any;

function context(overrides = {}) {
  return normalizeDefensiveInput({
    board: [],
    rack: ["A"],
    dictionary: "CSW2024",
    bag: ["S", "S"],
    candidates: [],
    opponentMove: move(),
    ...overrides,
  } as any);
}

describe("defensive foresight signals", () => {
  it("flags a small S play without asserting a hidden rack", () => {
    const codes = detectSmallPlaySignals(context()).map((item) => item.code);
    expect(codes).toEqual(["LOW_SCORE_SMALL_PLAY", "MULTIPLE_S_SIGNAL"]);
  });

  it("flags a blank non-bingo and an endgame small play", () => {
    const warnings = detectSpecialOpponentSignals(
      context({
        bag: [],
        endgameThreshold: 14,
        opponentMove: move({
          tiles: [{ row: 7, col: 7, letter: "A", blank: true }],
        }),
      }),
    );
    expect(warnings.map((item) => item.code)).toEqual([
      "BLANK_NON_BINGO",
      "ENDGAME_SMALL_PLAY",
    ]);
  });
});
