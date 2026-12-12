import { describe, expect, it } from "vitest";
import {
  drawableBagCount,
  nextPassStreak,
  passWouldEndGame,
  playEndsWithEmptyRack,
} from "./action-rules.js";

describe("annotated game ending rules", () => {
  it("withholds unseen opponent inventory after the physical bag is confirmed empty", () => {
    expect(drawableBagCount(2, false)).toBe(2);
    expect(drawableBagCount(2, true)).toBe(0);
  });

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
