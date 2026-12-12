import { describe, expect, it } from "vitest";
import type { DefensiveForesightRequest } from "../../shared/foresight-defensive-contract";
import {
  hasDefensiveEvidence,
  normalizeDefensiveInput,
} from "./foresight-defensive-input";

const base = {
  board: [],
  rack: ["a"],
  dictionary: "CSW2024",
  bag: ["s", "s", "e"],
  candidates: [],
} satisfies DefensiveForesightRequest;

describe("defensive foresight input", () => {
  it("normalizes letters and tracks remaining counts", () => {
    const context = normalizeDefensiveInput({ ...base, endgameThreshold: 3 });
    expect(context.bag).toEqual(["S", "S", "E"]);
    expect(context.bagCounts.get("S")).toBe(2);
    expect(context.endgame).toBe(true);
  });

  it("requires an observed move, pending move, or known rack", () => {
    expect(hasDefensiveEvidence(base)).toBe(false);
    expect(hasDefensiveEvidence({ ...base, opponentRack: ["A"] })).toBe(true);
  });
});
