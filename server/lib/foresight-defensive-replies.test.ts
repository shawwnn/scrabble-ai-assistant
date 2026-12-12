import { describe, expect, it } from "vitest";
import { createDictionary } from "./dictionary";
import { findOpponentReplyEvidence } from "./foresight-defensive-replies";
import { createReplyWarnings } from "./foresight-defensive-reply-warnings";
import { normalizeDefensiveInput } from "./foresight-defensive-input";

describe("defensive reply evidence", () => {
  it("finds a known-rack bingo route", () => {
    const context = normalizeDefensiveInput({
      board: [],
      rack: ["A"],
      dictionary: "CSW2024",
      bag: [],
      candidates: [],
      opponentRack: ["T", "U", "R", "G", "E", "N", "T"],
    } as any);
    const evidence = findOpponentReplyEvidence(
      context,
      createDictionary(["TURGENT"]),
    );
    expect(evidence.bingoReplies.map((move) => move.word)).toContain("TURGENT");
    expect(createReplyWarnings(evidence)[0]?.code).toBe("BINGO_LANE_OPEN");
  });
});
