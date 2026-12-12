import type { BoardTileInput, Move } from "@shared/api";

/** Apply a current legal move to the board for future-turn analysis. */
export function projectForesightBoard(
  board: ReadonlyArray<BoardTileInput>,
  move: Move,
): BoardTileInput[] {
  const projected = new Map(
    board.map((tile) => [`${tile.row},${tile.col}`, { ...tile }]),
  );
  for (const tile of move.tiles) {
    projected.set(`${tile.row},${tile.col}`, {
      row: tile.row,
      col: tile.col,
      letter: tile.letter,
      ...(tile.blank ? { blank: true } : {}),
    });
  }
  return [...projected.values()];
}
