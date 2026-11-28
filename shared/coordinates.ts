/**
 * Human Scrabble notation uses columns A–O and rows 1–15, so the center is H8.
 * The machine boundary remains zero-based: row 7, col 7 is the center square.
 */
export type BoardCoordinate = {
  row: number;
  col: number;
};

export const BOARD_SIZE = 15;

export function isValidCoordinate(row: number, col: number): boolean {
  return Number.isInteger(row) && Number.isInteger(col)
    && row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

/** Convert human/fixture notation such as K5 into the canonical zero-based coordinate. */
export function parseCoordinate(value: string): BoardCoordinate | null {
  const match = value.trim().toUpperCase().match(/^([A-O])(1[0-5]|[1-9])$/);
  if (!match) return null;

  return {
    row: Number(match[2]) - 1,
    col: match[1].charCodeAt(0) - 65,
  };
}

/** Convert a canonical zero-based coordinate into human/fixture notation such as K5. */
export function formatCoordinate(row: number, col: number): string {
  if (!isValidCoordinate(row, col)) {
    throw new Error(`Board coordinate out of bounds: (${row}, ${col})`);
  }

  return `${String.fromCharCode(65 + col)}${row + 1}`;
}
