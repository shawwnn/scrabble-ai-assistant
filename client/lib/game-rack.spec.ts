import { describe, expect, it } from "vitest";
import { findPendingTileForLetter, getAnalysisRackLetters } from "./game-rack";

describe("getAnalysisRackLetters", () => {
  it("combines the visible rack and pending tiles into one stable rack", () => {
    expect(
      getAnalysisRackLetters(
        [{ letter: "T" }, { letter: "A" }],
        { "7,7": { letter: "?", wildcard: true } },
      ),
    ).toBe("?AT");
  });

  it("does not change when the physical rack is reordered", () => {
    expect(getAnalysisRackLetters([{ letter: "T" }, { letter: "A" }], {})).toBe(
      getAnalysisRackLetters([{ letter: "A" }, { letter: "T" }], {}),
    );
  });
});

describe("findPendingTileForLetter", () => {
  it("finds a loaded pending tile when Quick Place has no matching rack tile", () => {
    expect(
      findPendingTileForLetter("T", {
        "7,8": { letter: "P" },
        "7,9": { letter: "S" },
        "7,10": { letter: "T" },
      }),
    ).toBe("7,10");
  });

  it("returns the most recently loaded matching tile for duplicates", () => {
    expect(
      findPendingTileForLetter("T", {
        "7,8": { letter: "T" },
        "7,9": { letter: "T" },
      }),
    ).toBe("7,9");
  });

  it("matches blanks through the blank picker option", () => {
    expect(
      findPendingTileForLetter("?", {
        "7,8": { letter: "A", wildcard: true },
      }),
    ).toBe("7,8");
    expect(
      findPendingTileForLetter("A", {
        "7,8": { letter: "A", wildcard: true },
      }),
    ).toBe("7,8");
  });
});
