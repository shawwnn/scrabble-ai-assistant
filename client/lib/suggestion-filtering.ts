import type { Move } from "@shared/api";
import { parseCoordinate } from "@shared/coordinates";

export type TargetedMoveFilter = {
  letter: string;
  coordinate: string;
};

export const MINIMUM_SCORE_FILTER = 30;

/** Returns moves at or above the score threshold used by the results toggle. */
export function filterMovesByMinimumScore(
  moves: Move[],
  minimumScore = MINIMUM_SCORE_FILTER,
): Move[] {
  return moves.filter((move) => move.score >= minimumScore);
}

/** Returns moves whose main word places the requested letter on the requested square. */
export function filterSuggestionMoves(
  moves: Move[],
  filter: TargetedMoveFilter,
): Move[] {
  const target = parseCoordinate(filter.coordinate);
  const letter = filter.letter.trim().toUpperCase();
  if (!target || !/^[A-Z]$/.test(letter)) return [];

  return moves.filter((move) => {
    const index =
      move.direction === "horizontal"
        ? target.row === move.row
          ? target.col - move.col
          : -1
        : target.col === move.col
          ? target.row - move.row
          : -1;
    return (
      index >= 0 &&
      index < move.word.length &&
      move.word[index]?.toUpperCase() === letter
    );
  });
}
