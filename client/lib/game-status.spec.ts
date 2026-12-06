import { describe, expect, it } from "vitest";
import {
  formatMoveMessage,
  getGameStatusMessage,
  getInitialTurnMessage,
  getLatestCompletedTurn,
  type GameStatusPlayer,
  type GameStatusTurn,
} from "./game-status";

const user: GameStatusPlayer = { id: "user", role: "user", name: "You" };
const opponent: GameStatusPlayer = {
  id: "opponent",
  role: "opponent",
  name: "Jen213ess",
};

function turn(overrides: Partial<GameStatusTurn> = {}): GameStatusTurn {
  return {
    playerId: user.id,
    playerName: user.name,
    turnNumber: 1,
    move: [],
    words: ["OX"],
    score: 18,
    actionType: "play",
    ...overrides,
  };
}

describe("game status messages", () => {
  it("uses the initial turn fallback for either player", () => {
    expect(getInitialTurnMessage(user)).toBe("My Turn");
    expect(getInitialTurnMessage(opponent)).toBe("Opponent’s Turn");
  });

  it("selects the latest turn by turn number", () => {
    expect(
      getLatestCompletedTurn([turn(), turn({ turnNumber: 2, words: ["POI"] })]),
    ).toMatchObject({ turnNumber: 2, words: ["POI"] });
  });

  it("formats the user's played move with its saved score", () => {
    expect(formatMoveMessage(turn(), user)).toBe("You played OX for 18 points");
  });

  it("formats the latest move with its existing anchor hook", () => {
    expect(formatMoveMessage(turn({ words: ["IN"], hook: "N" }), user)).toBe(
      "You played IN for 18 points · Hook: N",
    );
  });

  it("shows the played line before a saved hook without duplicating the hook", () => {
    expect(
      formatMoveMessage(
        turn({ words: ["SE", "BE"], hook: "SE", score: 12 }),
        user,
      ),
    ).toBe("You played BE for 12 points · Hook: SE");
  });

  it("keeps the full one-tile word and shows only the existing anchor as hook", () => {
    expect(
      formatMoveMessage(turn({ words: ["SE"], hook: "S", score: 2 }), user),
    ).toBe("You played SE for 2 points · Hook: S");
  });

  it("formats an opponent's move with the actual name", () => {
    expect(
      formatMoveMessage(
        turn({
          playerId: opponent.id,
          playerName: opponent.name,
          words: ["POI"],
          score: 20,
        }),
        opponent,
      ),
    ).toBe("Jen213ess played POI for 20 points");
  });

  it("formats pass and exchange actions", () => {
    expect(
      formatMoveMessage(
        turn({ actionType: "pass", words: [], score: 0 }),
        user,
      ),
    ).toBe("You passed");
    expect(
      formatMoveMessage(
        turn({
          actionType: "exchange",
          move: { returned: ["A", "E"] },
          words: [],
          score: 0,
        }),
        opponent,
      ),
    ).toBe("Jen213ess exchanged 2 tiles");
  });

  it("keeps the latest completed move after the current player changes", () => {
    expect(
      getGameStatusMessage({
        state: "ready",
        currentPlayerId: opponent.id,
        players: [user, opponent],
        turns: [turn()],
      }),
    ).toMatchObject({
      kind: "last-move",
      message: "You played OX for 18 points",
    });
  });

  it("distinguishes loading, errors, and empty history", () => {
    expect(getGameStatusMessage({ state: "loading" })).toMatchObject({
      kind: "loading",
    });
    expect(
      getGameStatusMessage({
        state: "error",
        message: "Unable to load this game.",
      }),
    ).toMatchObject({ kind: "error", message: "Unable to load this game." });
    expect(
      getGameStatusMessage({
        state: "ready",
        currentPlayerId: user.id,
        players: [user, opponent],
        turns: [],
      }),
    ).toEqual({ kind: "current-turn", message: "My Turn" });
  });
});
