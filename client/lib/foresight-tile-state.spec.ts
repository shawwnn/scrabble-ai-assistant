import { describe, expect, it } from "vitest";
import {
  createManualForesightTileState,
  createOngoingGameForesightTileState,
  createUnavailableForesightTileState,
  getForesightTileFingerprint,
} from "./foresight-tile-state";

const tile = (id: string, letter: string, wildcard = false) => ({
  id,
  letter,
  points: wildcard ? 0 : 1,
  ...(wildcard ? { wildcard: true } : {}),
});

describe("Foresight tile-state contract", () => {
  it("derives the Manual Board snapshot from the existing inventory", () => {
    const state = createManualForesightTileState(
      {
        "7,7": { letter: "A", points: 1 },
        "7,8": { letter: "?", points: 0, wildcard: true },
      },
      "E?",
    );

    expect(state.source).toBe("manual-board");
    expect(state.confidence).toBe("derived");
    expect(state.bagCount).toBe(96);
    expect(state.remainingTiles).toHaveLength(96);
  });

  it("maps the persisted Ongoing Game bag as an exact snapshot", () => {
    const state = createOngoingGameForesightTileState({
      id: "game-1",
      bag: [tile("a-1", "A"), tile("blank-1", "?", true)],
      bagEmptyConfirmed: false,
    });

    expect(state.source).toBe("ongoing-game");
    expect(state.confidence).toBe("exact");
    expect(state.bagCount).toBe(2);
    expect(state.stateVersion).toBe("game:game-1:?:1|A:1");
  });

  it("does not expose hidden inventory as drawable tiles after bag confirmation", () => {
    const state = createOngoingGameForesightTileState({
      id: "game-1",
      bag: [tile("a-1", "A"), tile("b-1", "B")],
      bagEmptyConfirmed: true,
    });

    expect(state.bagCount).toBe(0);
    expect(state.remainingTiles).toEqual([]);
  });

  it("keeps the fingerprint stable when physical bag order changes", () => {
    expect(
      getForesightTileFingerprint([tile("a-1", "A"), tile("b-1", "B")]),
    ).toBe(getForesightTileFingerprint([tile("b-2", "B"), tile("a-2", "A")]));
  });

  it("marks probability input unavailable without inventing a bag", () => {
    const state = createUnavailableForesightTileState("manual-board");

    expect(state.confidence).toBe("unavailable");
    expect(state.bagCount).toBeNull();
    expect(state.remainingTiles).toEqual([]);
  });
});
