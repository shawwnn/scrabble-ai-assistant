import { describe, expect, it } from "vitest";
import {
  nextPassStreak,
  passWouldEndGame,
  playEndsWithEmptyRack,
} from "./action-rules.js";

describe("annotated game ending rules", () => {
  it("requires four alternating passes for a two-player deadlock", () => {
    expect(nextPassStreak(0)).toBe(1);
    expect(passWouldEndGame(2)).toBe(false);
    expect(passWouldEndGame(3, 0)).toBe(true);
    expect(passWouldEndGame(3, 1)).toBe(false);
  });

  it("ends after an empty bag and an empty known or observed rack", () => {
    expect(playEndsWithEmptyRack(0, 0)).toBe(true);
    expect(playEndsWithEmptyRack(0, 1)).toBe(false);
    expect(playEndsWithEmptyRack(0, null)).toBe(false);
    expect(playEndsWithEmptyRack(0, null, true)).toBe(true);
  });
});
