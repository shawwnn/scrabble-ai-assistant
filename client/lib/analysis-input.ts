import type { BoardTileInput } from "@shared/api";
import type { BoardTile } from "@/lib/game-data";

export function boardToAnalysisInput(
  board: Record<string, BoardTile>,
): BoardTileInput[] {
  return Object.entries(board).map(([key, tile]) => {
    const [row, col] = key.split(",").map(Number);
    return {
      row,
      col,
      letter: tile.letter.toUpperCase(),
      ...(tile.wildcard ? { blank: true } : {}),
    };
  });
}
