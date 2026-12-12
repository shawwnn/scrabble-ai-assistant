export function extensionCoordinate(
  move: { row: number; col: number; word: string; direction: string },
  before: boolean,
): string | null {
  const delta = before ? -1 : move.word.length;
  const row = move.row + (move.direction === "vertical" ? delta : 0);
  const col = move.col + (move.direction === "horizontal" ? delta : 0);
  return row >= 0 && row < 15 && col >= 0 && col < 15
    ? `${String.fromCharCode(65 + col)}${row + 1}`
    : null;
}
