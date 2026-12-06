import { describe, expect, test } from "vitest";
import { scoreMove } from "../game/scoring.js";

const pendingTile = (key: string, letter: string) => ({
  key,
  letter,
  tile: { pending: true },
});

const boardTile = (key: string, letter: string) => ({
  key,
  letter,
  tile: { pending: false },
});

const blankTile = (key: string, letter: string) => ({
  key,
  letter,
  tile: { pending: true, wildcard: true },
});

describe("scoreMove premium squares", () => {
  test("doubles a newly placed letter on a double-letter square", () => {
    const result = scoreMove([
      {
        word: "QA",
        positions: ["0,3", "0,4"],
        tiles: [pendingTile("0,3", "Q"), pendingTile("0,4", "A")],
      },
    ]);

    expect(result.words[0]?.score).toBe(21);
    expect(result.totalProjectedScore).toBe(21);
  });

  test("triples the word when a newly placed tile lands on a triple-word square", () => {
    const result = scoreMove([
      {
        word: "CAT",
        positions: ["0,0", "0,1", "0,2"],
        tiles: [pendingTile("0,0", "C"), pendingTile("0,1", "A"), pendingTile("0,2", "T")],
      },
    ]);

    expect(result.words[0]?.score).toBe(15);
  });

  test("ignores premium squares under tiles already on the board", () => {
    const result = scoreMove([
      {
        word: "QA",
        positions: ["0,3", "0,4"],
        tiles: [boardTile("0,3", "Q"), pendingTile("0,4", "A")],
      },
    ]);

    expect(result.words[0]?.score).toBe(11);
  });

  test("scores a blank as zero while still applying premiums to regular tiles", () => {
    const result = scoreMove([
      {
        word: "QA",
        positions: ["0,3", "0,4"],
        tiles: [pendingTile("0,3", "Q"), blankTile("0,4", "A")],
      },
    ]);

    expect(result.words[0]?.score).toBe(20);
    expect(result.totalProjectedScore).toBe(20);
  });

  test("adds the fifty-point bingo bonus to seven newly placed tiles", () => {
    const letters = ["A", "B", "C", "D", "E", "F", "G"];
    const result = scoreMove([
      {
        word: letters.join(""),
        positions: letters.map((_, index) => `6,${index + 4}`),
        tiles: letters.map((letter, index) =>
          pendingTile(`6,${index + 4}`, letter),
        ),
      },
    ]);

    expect(result.bingo).toBe(true);
    expect(result.words[0]?.score).toBe(20);
    expect(result.totalProjectedScore).toBe(70);
  });
});
