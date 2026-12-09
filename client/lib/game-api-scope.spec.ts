import { describe, expect, it, vi } from "vitest";
import {
  getGameCapabilities,
  isPracticeGameId,
  listPersistedGames,
  type GameCapabilities,
  type GameMode,
} from "./game-api";

describe("game mode capabilities", () => {
  it.each<[GameMode, GameCapabilities]>([
    ["owner", { canEdit: true, canDelete: true, canPersist: true }],
    ["practice", { canEdit: true, canDelete: true, canPersist: false }],
    ["public", { canEdit: false, canDelete: false, canPersist: false }],
  ])("maps %s to safe capabilities", (mode, expected) => {
    expect(getGameCapabilities(mode)).toEqual(expected);
  });
});

it("identifies browser Practice IDs", () => {
  expect(isPracticeGameId("practice_abc")).toBe(true);
  expect(isPracticeGameId("real-game")).toBe(false);
});

it("loads public summaries for guests", async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ games: [{ id: "real-game" }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetchMock);
  await expect(listPersistedGames("ongoing")).resolves.toEqual([
    { id: "real-game" },
  ]);
  expect(fetchMock).toHaveBeenCalledWith("/api/public-games?status=ongoing");
  vi.unstubAllGlobals();
});
