import type { BoardTile } from "@/lib/game-data";
import type { BoardTileInput, PlacedTile } from "@shared/api";
import { tilePoints } from "@shared/tiles";

export type AnalyzerResultsBoard = {
  board: Record<string, BoardTile>;
  editableBoardKeys: string[];
};

function toBoardTile(tile: BoardTileInput | PlacedTile): BoardTile {
  return {
    letter: tile.letter,
    points: tile.blank ? 0 : (tilePoints[tile.letter] ?? 0),
    ...(tile.blank ? { wildcard: true } : {}),
  };
}

/**
 * Projects an analyzed position and a selected recommendation into the board
 * editor while preserving which occupied cells came from the rack.
 */
export function buildAnalyzerResultsBoard(
  boardTiles: ReadonlyArray<BoardTileInput>,
  playTiles: ReadonlyArray<PlacedTile>,
): AnalyzerResultsBoard {
  const editableBoardKeys = new Set(
    playTiles.map((tile) => `${tile.row},${tile.col}`),
  );
  const board = Object.fromEntries([
    ...boardTiles.map((tile) => [
      `${tile.row},${tile.col}`,
      toBoardTile(tile),
    ]),
    ...playTiles.map((tile) => [
      `${tile.row},${tile.col}`,
      toBoardTile(tile),
    ]),
  ]);

  return { board, editableBoardKeys: [...editableBoardKeys] };
}
