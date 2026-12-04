import type { Move } from "@shared/api";
import { parseCoordinate } from "@shared/coordinates";

export type TargetedMoveFilter = {
  contains?: string;
  coordinate?: string;
  exclude?: boolean;
};

export const MINIMUM_SCORE_FILTER = 30;

function containsAllLetters(word: string, letters: string): boolean {
  const remaining = new Map<string, number>();
  for (const letter of word) remaining.set(letter, (remaining.get(letter) ?? 0) + 1);
  for (const letter of letters) {
    const count = remaining.get(letter) ?? 0;
    if (count === 0) return false;
    remaining.set(letter, count - 1);
  }
  return true;
}

function containsAnyLetter(word: string, letters: string): boolean {
  return [...new Set(letters)].some((letter) => word.includes(letter));
}

/** Returns moves at or above the score threshold used by the results toggle. */
export function filterMovesByMinimumScore(
  moves: Move[],
  minimumScore = MINIMUM_SCORE_FILTER,
): Move[] {
  return moves.filter((move) => move.score >= minimumScore);
}

/** Returns moves whose main word contains the requested text or uses it at the requested square. */
export function filterSuggestionMoves(
  moves: Move[],
  filter: TargetedMoveFilter,
): Move[] {
  const coordinate = filter.coordinate?.trim().toUpperCase() ?? "";
  const target = coordinate ? parseCoordinate(coordinate) : null;
  const contains = filter.contains?.trim().toUpperCase() ?? "";
  if (
    (!target && coordinate)
    || (!contains && !target)
    || (contains && !/^[A-Z]+$/.test(contains))
    || (target && contains.length > 1)
  ) return [];

  return moves.filter((move) => {
    const matches = !target
      ? filter.exclude
        ? containsAnyLetter(move.word.toUpperCase(), contains)
        : containsAllLetters(move.word.toUpperCase(), contains)
      : (() => {
          const index = move.direction === "horizontal"
            ? target.row === move.row ? target.col - move.col : -1
            : target.col === move.col ? target.row - move.row : -1;
          return index >= 0 && index < move.word.length && (!contains || move.word[index]?.toUpperCase() === contains);
        })();
    return filter.exclude ? !matches : matches;
  });
}
