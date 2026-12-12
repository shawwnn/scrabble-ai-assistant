import type { Move } from "../../shared/api.js";

export function moveWords(moves: Move[]): string[] {
  return moves.map((move) => move.word);
}

export function moveCoordinates(moves: Move[]): string[] {
  return moves.flatMap((move) =>
    move.tiles.map(
      (tile) => `${String.fromCharCode(65 + tile.col)}${tile.row + 1}`,
    ),
  );
}
