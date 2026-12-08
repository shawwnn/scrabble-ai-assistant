import { describe, expect, it } from "vitest";
import {
  findPendingTileForLetter,
  findRackTileForLetter,
  getAnalysisRackLetters,
  getUnusedRackTiles,
  matchesRackLetter,
  matchBagRackLetters,
} from "./game-rack";

type TestRackTile = {
  id: string;
  letter: string;
  wildcard?: boolean;
};

const rackTile = (
  id: string,
  letter: string,
  wildcard = false,
): TestRackTile => ({
  id,
  letter,
  ...(wildcard ? { wildcard: true } : {}),
});

describe("getAnalysisRackLetters", () => {
  it("combines the visible rack and pending tiles into one stable rack", () => {
    expect(
      getAnalysisRackLetters([{ letter: "T" }, { letter: "A" }], {
        "7,7": { letter: "?", wildcard: true },
      }),
    ).toBe("?AT");
  });

  it("does not change when the physical rack is reordered", () => {
    expect(getAnalysisRackLetters([{ letter: "T" }, { letter: "A" }], {})).toBe(
      getAnalysisRackLetters([{ letter: "A" }, { letter: "T" }], {}),
    );
  });

  it.each([
    ["empty rack and pending state", [], {}, ""],
    ["only visible rack", [{ letter: "C" }, { letter: "A" }], {}, "AC"],
    [
      "only pending tiles",
      [],
      { "7,7": { letter: "Z" }, "7,8": { letter: "B" } },
      "BZ",
    ],
    [
      "multiple pending tiles",
      [{ letter: "L" }],
      { "7,7": { letter: "E" }, "7,8": { letter: "A" } },
      "AEL",
    ],
    [
      "duplicate letters",
      [{ letter: "A" }, { letter: "A" }],
      { "7,7": { letter: "A" } },
      "AAA",
    ],
    [
      "mixed-case input",
      [{ letter: "t" }, { letter: "a" }],
      { "7,7": { letter: "B" } },
      "ABT",
    ],
    [
      "wildcard rack tile",
      [{ letter: "?", wildcard: true }, { letter: "E" }],
      {},
      "?E",
    ],
    [
      "wildcard pending tile with assigned display letter",
      [{ letter: "R" }],
      { "7,7": { letter: "A", wildcard: true } },
      "?R",
    ],
    [
      "all seven physical tiles",
      [
        { letter: "S" },
        { letter: "T" },
        { letter: "A" },
        { letter: "R" },
        { letter: "E" },
      ],
      { "7,7": { letter: "?", wildcard: true }, "7,8": { letter: "D" } },
      "?ADE RST".replace(" ", ""),
    ],
  ])("%s", (_label, rack, pending, expected) => {
    expect(getAnalysisRackLetters(rack, pending)).toBe(expected);
  });
});

describe("getUnusedRackTiles", () => {
  it("keeps duplicate letters that were not placed", () => {
    const selected = [
      rackTile("h-1", "H"),
      rackTile("i-1", "I"),
      rackTile("i-2", "I"),
    ];

    expect(getUnusedRackTiles(selected, ["h-1", "i-1"])).toEqual([
      rackTile("i-2", "I"),
    ]);
  });

  it("returns every unused tile from a longer observed selection", () => {
    const selected = [
      rackTile("w-1", "W"),
      rackTile("r-1", "R"),
      rackTile("e-1", "E"),
      rackTile("s-1", "S"),
      rackTile("t-1", "T"),
      rackTile("e-2", "E"),
      rackTile("d-1", "D"),
    ];

    expect(
      getUnusedRackTiles(selected, ["w-1", "r-1", "e-1", "s-1", "t-1"]),
    ).toEqual([rackTile("e-2", "E"), rackTile("d-1", "D")]);
  });

  it("keeps an unplaced blank as a physical tile", () => {
    const selected = [
      rackTile("a-1", "A"),
      rackTile("blank-1", "?", true),
    ];

    expect(getUnusedRackTiles(selected, ["a-1"])).toEqual([
      rackTile("blank-1", "?", true),
    ]);
  });
});

describe("matchesRackLetter", () => {
  it.each([
    ["a regular tile", "A", { letter: "A" }, true],
    ["a different regular tile", "A", { letter: "B" }, false],
    ["a blank shortcut", "?", { letter: "?", wildcard: true }, true],
    ["a blank shortcut against a regular tile", "?", { letter: "?" }, false],
    [
      "a chosen letter represented by a blank tile",
      "A",
      { letter: "A", wildcard: true },
      true,
    ],
    [
      "a different letter represented by a blank tile",
      "B",
      { letter: "A", wildcard: true },
      false,
    ],
    [
      "lowercase input against uppercase rack data",
      "a",
      { letter: "A" },
      false,
    ],
  ])("%s", (_label, letter, tile, expected) => {
    expect(matchesRackLetter(letter, tile)).toBe(expected);
  });
});

describe("findRackTileForLetter", () => {
  it("returns the matching physical tile", () => {
    const tile = rackTile("a-1", "A");
    expect(findRackTileForLetter("A", [tile])).toBe(tile);
  });

  it("returns null when the rack is empty", () => {
    expect(findRackTileForLetter("A", [])).toBeNull();
  });

  it("returns null when the letter is not available", () => {
    expect(findRackTileForLetter("Z", [rackTile("a-1", "A")])).toBeNull();
  });

  it("returns the first matching duplicate tile", () => {
    const first = rackTile("a-1", "A");
    const second = rackTile("a-2", "A");
    expect(findRackTileForLetter("A", [first, second])).toBe(first);
  });

  it("finds a wildcard for the blank shortcut", () => {
    const blank = rackTile("blank-1", "?", true);
    expect(findRackTileForLetter("?", [rackTile("a-1", "A"), blank])).toBe(
      blank,
    );
  });

  it("finds a wildcard that already has a chosen display letter", () => {
    const blank = rackTile("blank-1", "A", true);
    expect(findRackTileForLetter("A", [blank])).toBe(blank);
  });

  it("preserves the tile ID needed for board placement", () => {
    expect(
      findRackTileForLetter("T", [rackTile("physical-tile-42", "T")])?.id,
    ).toBe("physical-tile-42");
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

  it.each([
    ["empty pending state", "A", {}, null],
    [
      "no matching letter",
      "Z",
      { "7,7": { letter: "A" }, "7,8": { letter: "B" } },
      null,
    ],
    [
      "regular letter among other pending tiles",
      "E",
      { "7,7": { letter: "A" }, "7,8": { letter: "E" } },
      "7,8",
    ],
    [
      "blank shortcut among regular pending tiles",
      "?",
      { "7,7": { letter: "A" }, "7,8": { letter: "?", wildcard: true } },
      "7,8",
    ],
    [
      "latest matching tile when unrelated tiles follow it",
      "A",
      { "7,7": { letter: "A" }, "7,8": { letter: "B" } },
      "7,7",
    ],
  ])("%s", (_label, letter, pending, expected) => {
    expect(findPendingTileForLetter(letter, pending)).toBe(expected);
  });
});

describe("matchBagRackLetters", () => {
  it("matches distinct copies in typed order and preserves a blank", () => {
    const e1 = rackTile("e1", "E");
    const e2 = rackTile("e2", "E");
    const j = rackTile("j", "J");
    const blank = rackTile("blank", "?", true);

    expect(matchBagRackLetters("JEE?", [e1, blank, j, e2])).toEqual({
      tiles: [j, e1, e2, blank],
      missing: [],
    });
  });

  it("reports exhausted letters without spending a blank or reusing a copy", () => {
    const e = rackTile("e", "E");
    const blank = rackTile("blank", "?", true);

    expect(matchBagRackLetters("EEJ", [e, blank])).toEqual({
      tiles: [e],
      missing: ["E", "J"],
    });
  });
});
