import { describe, expect, it } from "vitest";
import { createDictionary } from "./dictionary";
import { detectHookExposure } from "./foresight-defensive-hook-exposure";
import { normalizeDefensiveInput } from "./foresight-defensive-input";

describe("defensive hook exposure", () => {
  it("finds a dictionary-backed prefix extension", () => {
    const context = normalizeDefensiveInput({
      board: [],
      rack: ["A"],
      dictionary: "CSW2024",
      bag: ["T"],
      candidates: [],
      pendingMove: {
        word: "URGENT",
        row: 7,
        col: 7,
        direction: "horizontal",
        leftoverRack: ["A"],
        tiles: [],
      },
    } as any);
    const [warning] = detectHookExposure(
      context,
      createDictionary(["URGENT", "TURGENT"]),
    );
    expect(warning).toMatchObject({
      code: "HOOK_EXPOSURE",
      possibleReplies: ["TURGENT"],
      affectedCoordinates: ["G8"],
    });
  });
});
