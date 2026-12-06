import { describe, expect, it } from "vitest";
import { detectHookWords, serializeHookWords } from "./hooks.js";
import type { Board } from "./rules.js";

const tile = (letter: string) => ({ letter, points: 1 });

describe("hook detection", () => {
  it("does not mark a first play as a hook", () => {
    const after: Board = {
      "7,7": tile("I"),
      "7,8": tile("N"),
    };

    expect(
      detectHookWords({}, after, [{ row: 7, col: 7, letter: "I" }], ["IN"]),
    ).toEqual([]);
  });

  it("detects a horizontal word joined to the existing board", () => {
    const before: Board = { "7,8": tile("N") };
    const after: Board = {
      ...before,
      "7,7": tile("I"),
    };

    expect(
      detectHookWords(before, after, [{ row: 7, col: 7, letter: "I" }], ["IN"]),
    ).toEqual(["IN"]);
    expect(
      serializeHookWords(
        before,
        after,
        [{ row: 7, col: 7, letter: "I" }],
        ["IN"],
      ),
    ).toBe("N");
  });

  it("detects a vertical word joined to the existing board", () => {
    const before: Board = { "8,7": tile("N") };
    const after: Board = {
      ...before,
      "7,7": tile("I"),
    };

    expect(
      detectHookWords(before, after, [{ row: 7, col: 7, letter: "I" }], ["IN"]),
    ).toEqual(["IN"]);
  });

  it("only returns validated words that actually use an existing tile", () => {
    const before: Board = { "0,0": tile("A") };
    const after: Board = {
      ...before,
      "7,7": tile("I"),
      "7,8": tile("N"),
    };

    expect(
      detectHookWords(
        before,
        after,
        [
          { row: 7, col: 7, letter: "I" },
          { row: 7, col: 8, letter: "N" },
        ],
        ["IN"],
      ),
    ).toEqual([]);
  });

  it("returns hooks in a stable horizontal-then-vertical order", () => {
    const before: Board = {
      "7,8": tile("N"),
      "8,7": tile("T"),
    };
    const after: Board = {
      ...before,
      "7,7": tile("I"),
    };

    expect(
      detectHookWords(
        before,
        after,
        [{ row: 7, col: 7, letter: "I" }],
        ["IN", "IT"],
      ),
    ).toEqual(["IN", "IT"]);
  });

  it("keeps the played horizontal word separate from its vertical hook", () => {
    const before: Board = {
      "6,5": tile("S"),
    };
    const after: Board = {
      ...before,
      "7,4": tile("B"),
      "7,5": tile("E"),
    };
    const move = [
      { row: 7, col: 4, letter: "B" },
      { row: 7, col: 5, letter: "E" },
    ];

    expect(detectHookWords(before, after, move, ["BE", "SE"])).toEqual(["SE"]);
    expect(serializeHookWords(before, after, move, ["BE", "SE"])).toBe("SE");
  });

  it("stores the existing anchor letter for a one-tile play", () => {
    const before: Board = {
      "6,5": tile("S"),
    };
    const after: Board = {
      ...before,
      "7,5": tile("E"),
    };

    expect(
      serializeHookWords(
        before,
        after,
        [{ row: 7, col: 5, letter: "E" }],
        ["SE"],
      ),
    ).toBe("S");
  });
});
