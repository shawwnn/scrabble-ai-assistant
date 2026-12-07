import type { AnalyzeResponse, Move } from "@shared/api";
import type { BoardTile } from "@/lib/game-data";
import { normalizeRack } from "@/lib/rack";
import { buildAnalyzerResultsBoard } from "@/lib/analyzer-results";

/** Tile order is cosmetic; blanks and occupied coordinates are part of identity. */
export function manualPositionKey(
  board: Record<string, BoardTile>,
  rack: string,
): string {
  return JSON.stringify({
    board: Object.entries(board)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, tile]) => [key, tile.letter, Boolean(tile.wildcard)]),
    rack: [...normalizeRack(rack)].sort().join(""),
  });
}

/** Always rebuild from the analyzed position, never from the previous preview. */
export function manualPreviewPosition(
  data: AnalyzeResponse,
  move: Move | null,
) {
  return {
    board: buildAnalyzerResultsBoard(data.board, move?.tiles ?? []).board,
    rack: (move?.leftoverRack ?? data.rack).join(""),
  };
}
