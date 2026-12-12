import { describe, expect, it } from "vitest";
import { tilePoints } from "@shared/tiles";
import { validateMove as validateServerMove } from "../../server/game/rules";
import { createGrid } from "../../server/lib/board";
import { scoreMove as scoreAnalyzerMove } from "../../server/lib/score";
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

function analyzerGrid(board: Record<string, BoardTile>) {
  const grid = createGrid();
  for (const [key, tile] of Object.entries(board)) {
    const [row, col] = key.split(",").map(Number);
    grid[row][col] = { letter: tile.letter, blank: false };
  }
  return grid;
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

  it("keeps client, live-game, and analyzer scores in parity", () => {
    const board = boardWord("IRONE", 7, 3);
    const pending = pendingWord("BIFID", 6, 5);
    const placements = Object.entries(pending).map(([key, tile]) => {
      const [row, col] = key.split(",").map(Number);
      return { row, col, letter: tile.letter };
    });
    const analyzer = scoreAnalyzerMove(
      analyzerGrid({ ...board, ...pending }),
      placements,
      "horizontal",
      6,
      5,
    );

    expect([
      validateMove(board, pending).score,
      validateServerMove(board, pending).score,
      analyzer.score,
    ]).toEqual([25, 25, 25]);
  });
});
