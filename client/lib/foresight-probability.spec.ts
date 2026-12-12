import { describe, expect, it } from "vitest";
import { calculateExactFavorableDrawProbability } from "./foresight-probability";
import {
  createOngoingGameForesightTileState,
  createUnavailableForesightTileState,
} from "./foresight-tile-state";

const tile = (id: string, letter: string, wildcard = false) => ({
  id,
  letter,
  points: wildcard ? 0 : 1,
  ...(wildcard ? { wildcard: true } : {}),
});

describe("calculateExactFavorableDrawProbability", () => {
  it("calculates an exact one-tile draw probability", () => {
    const state = createOngoingGameForesightTileState({
      id: "game-1",
      bag: [tile("a-1", "A"), tile("a-2", "A"), tile("b-1", "B")],
    });

    const result = calculateExactFavorableDrawProbability(state, ["A"]);

    expect(result.status).toBe("calculated");
    expect(result.probability).toBeCloseTo(2 / 3);
    expect(result.numerator).toBe("2");
    expect(result.denominator).toBe("3");
  });

  it("calculates a duplicate-tile multiset without replacement", () => {
    const state = createOngoingGameForesightTileState({
      id: "game-1",
      bag: [
        tile("a-1", "A"),
        tile("a-2", "A"),
        tile("a-3", "A"),
        tile("b-1", "B"),
      ],
    });

    const result = calculateExactFavorableDrawProbability(state, ["A", "A"]);

    expect(result.status).toBe("calculated");
    expect(result.probability).toBeCloseTo(3 / 6);
    expect(result.numerator).toBe("3");
    expect(result.denominator).toBe("6");
  });

  it("treats blanks as explicit physical tiles", () => {
    const state = createOngoingGameForesightTileState({
      id: "game-1",
      bag: [tile("blank-1", "?", true), tile("a-1", "A")],
    });

    const result = calculateExactFavorableDrawProbability(state, ["?"]);

    expect(result.probability).toBe(0.5);
    expect(result.availableCounts["?"]).toBe(1);
  });

  it("returns impossible when a required tile count is unavailable", () => {
    const state = createOngoingGameForesightTileState({
      id: "game-1",
      bag: [tile("a-1", "A"), tile("b-1", "B")],
    });

    const result = calculateExactFavorableDrawProbability(state, ["A", "A"]);

    expect(result.status).toBe("impossible");
    expect(result.probability).toBe(0);
  });

  it("does not invent probability without a tile snapshot", () => {
    const result = calculateExactFavorableDrawProbability(
      createUnavailableForesightTileState("manual-board"),
      ["A"],
    );

    expect(result.status).toBe("unavailable");
    expect(result.probability).toBeNull();
  });
});
