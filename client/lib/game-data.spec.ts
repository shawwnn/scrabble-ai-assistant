import { describe, expect, it } from "vitest";
import { tilePoints } from "@shared/tiles";
import { validateMove, type BoardTile } from "./game-data";

function boardWord(
  word: string,
  row: number,
  col: number,
): Record<string, BoardTile> {
  return Object.fromEntries(
    [...word].map((letter, index) => [
      `${row},${col + index}`,
      { letter, points: tilePoints[letter] },
    ]),
  );
}

function pendingWord(
  word: string,
  row: number,
  col: number,
): Record<string, BoardTile> {
  return Object.fromEntries(
    [...word].map((letter, index) => [
      `${row},${col + index}`,
      { letter, points: tilePoints[letter], pending: true },
    ]),
  );
}

describe("board-aware live move scoring", () => {
  it("scores BIFID over IRONE as 25 points", () => {
    const result = validateMove(
      boardWord("IRONE", 7, 3),
      pendingWord("BIFID", 6, 5),
    );

    expect(result.status).toBe("valid");
    expect(result.score).toBe(25);
    expect(result.words).toEqual(
      expect.arrayContaining(["BIFID", "BO", "IN", "FE"]),
    );
  });
});
