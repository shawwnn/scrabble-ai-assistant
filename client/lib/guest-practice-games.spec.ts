import { describe, expect, it } from "vitest";
import {
  createGuestPracticeGame,
  deleteGuestPracticeGame,
  listGuestPracticeGames,
  loadGuestPracticeGame,
} from "./guest-practice-games";
import { clearGuestPracticeSession } from "./guest-practice-store";

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => values.set(key, value),
  removeItem: (key: string) => values.delete(key),
};

describe("guest practice games", () => {
  it("creates and loads a browser game", () => {
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: storage },
      configurable: true,
    });
    clearGuestPracticeSession(storage);
    const game = createGuestPracticeGame({
      opponentName: "Alex",
      firstPlayer: "user",
    });
    expect(loadGuestPracticeGame(game.id)).toEqual(game);
    expect(game.id.startsWith("practice_")).toBe(true);
  });

  it("lists and deletes only browser practice games", () => {
    const game = createGuestPracticeGame({ opponentName: "Sam" });
    expect(listGuestPracticeGames("ongoing").map(({ id }) => id)).toContain(
      game.id,
    );
    deleteGuestPracticeGame(game.id);
    expect(loadGuestPracticeGame(game.id)).toBeNull();
  });
});
