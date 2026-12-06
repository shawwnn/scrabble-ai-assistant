import type { Board } from "./rules.js";

type HookDirection = "horizontal" | "vertical";

type WordCandidate = {
  word: string;
  positions: string[];
  direction: HookDirection;
  startRow: number;
  startCol: number;
};

const directions: Array<{
  name: HookDirection;
  rowStep: number;
  colStep: number;
}> = [
  { name: "horizontal", rowStep: 0, colStep: 1 },
  { name: "vertical", rowStep: 1, colStep: 0 },
];

/**
 * Find words from a confirmed play that use at least one pre-existing tile.
 *
 * A hook is stored as the full word created by joining the new placement to
 * the existing board. The result is deterministic: horizontal words are
 * ordered left-to-right by row, followed by vertical words top-to-bottom by
 * column. Only words already approved by move validation are returned.
 */
export function detectHookWords(
  boardBefore: Board,
  boardAfter: Board,
  move: unknown,
  savedWords: readonly string[],
): string[] {
  const placedKeys = getPlacedTileKeys(move);
  if (!placedKeys.size || !savedWords.length) return [];

  const savedWordsByValue = new Set(
    savedWords.map((word) => word.trim().toUpperCase()).filter(Boolean),
  );
  const candidates = getWordCandidates(boardAfter, placedKeys)
    .filter((candidate) => {
      const usesExistingTile = candidate.positions.some(
        (position) => boardBefore[position],
      );
      const usesPlacedTile = candidate.positions.some((position) =>
        placedKeys.has(position),
      );
      return (
        usesExistingTile &&
        usesPlacedTile &&
        savedWordsByValue.has(candidate.word.toUpperCase())
      );
    })
    .sort(compareCandidates);

  const seen = new Set<string>();
  return candidates.flatMap((candidate) => {
    const normalized = candidate.word.toUpperCase();
    if (seen.has(normalized)) return [];
    seen.add(normalized);
    return [candidate.word];
  });
}

/** Serialize the detected hooks for the nullable text column on `turns`. */
export function serializeHookWords(
  boardBefore: Board,
  boardAfter: Board,
  move: unknown,
  savedWords: readonly string[],
): string | null {
  const hookWords = detectHookWords(boardBefore, boardAfter, move, savedWords);
  return hookWords.length ? hookWords.join(", ") : null;
}

function getWordCandidates(
  board: Board,
  placedKeys: ReadonlySet<string>,
): WordCandidate[] {
  const candidates: WordCandidate[] = [];
  const seen = new Set<string>();

  for (const key of placedKeys) {
    for (const direction of directions) {
      const candidate = getWordCandidate(board, key, direction);
      if (!candidate || candidate.positions.length < 2) continue;
      const identity = `${direction.name}:${candidate.positions.join("|")}`;
      if (seen.has(identity)) continue;
      seen.add(identity);
      candidates.push(candidate);
    }
  }

  return candidates;
}

function getWordCandidate(
  board: Board,
  key: string,
  direction: (typeof directions)[number],
): WordCandidate | null {
  const [row, col] = key.split(",").map(Number) as [number, number];
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null;

  let startRow = row;
  let startCol = col;
  while (
    board[`${startRow - direction.rowStep},${startCol - direction.colStep}`]
  ) {
    startRow -= direction.rowStep;
    startCol -= direction.colStep;
  }

  const positions: string[] = [];
  let word = "";
  let currentRow = startRow;
  let currentCol = startCol;
  while (board[`${currentRow},${currentCol}`]) {
    const currentKey = `${currentRow},${currentCol}`;
    positions.push(currentKey);
    word += board[currentKey].letter;
    currentRow += direction.rowStep;
    currentCol += direction.colStep;
  }

  return {
    word,
    positions,
    direction: direction.name,
    startRow,
    startCol,
  };
}

function compareCandidates(a: WordCandidate, b: WordCandidate): number {
  const directionOrder = (direction: HookDirection) =>
    direction === "horizontal" ? 0 : 1;
  const positionOrder = (candidate: WordCandidate) =>
    candidate.direction === "horizontal"
      ? [candidate.startRow, candidate.startCol]
      : [candidate.startCol, candidate.startRow];
  const [aPrimary, aSecondary] = positionOrder(a);
  const [bPrimary, bSecondary] = positionOrder(b);
  return (
    directionOrder(a.direction) - directionOrder(b.direction) ||
    aPrimary - bPrimary ||
    aSecondary - bSecondary
  );
}

function getPlacedTileKeys(move: unknown): Set<string> {
  if (!Array.isArray(move)) return new Set();

  return new Set(
    move.flatMap((placement) => {
      if (!placement || typeof placement !== "object") return [];
      const data = placement as Record<string, unknown>;
      if (
        Number.isInteger(data.row) &&
        Number.isInteger(data.col) &&
        Number(data.row) >= 0 &&
        Number(data.row) <= 14 &&
        Number(data.col) >= 0 &&
        Number(data.col) <= 14
      )
        return [`${data.row},${data.col}`];
      return [];
    }),
  );
}
