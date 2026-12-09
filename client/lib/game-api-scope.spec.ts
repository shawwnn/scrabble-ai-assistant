import { describe, expect, it } from "vitest";
import {
  getGameCapabilities,
  isPracticeGameId,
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
