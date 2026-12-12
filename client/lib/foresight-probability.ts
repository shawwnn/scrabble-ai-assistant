import type { ForesightTileState } from "@/lib/foresight-tile-state";

export type ForesightDrawProbabilityStatus =
  | "calculated"
  | "impossible"
  | "unavailable"
  | "invalid";

export type ExactFavorableDrawProbability = {
  status: ForesightDrawProbabilityStatus;
  favorableTiles: string[];
  drawCount: number;
  probability: number | null;
  percentage: number | null;
  bagCount: number | null;
  availableCounts: Readonly<Record<string, number>>;
  numerator: string | null;
  denominator: string | null;
  reason: string;
};

function normalizeTileLetter(letter: string): string {
  return letter.trim().toUpperCase();
}

function getTileLetter(tile: { letter: string; wildcard?: boolean }): string {
  return tile.wildcard || tile.letter === "?"
    ? "?"
    : normalizeTileLetter(tile.letter);
}

function countLetters(
  letters: ReadonlyArray<string>,
): Record<string, number> {
  return letters.reduce<Record<string, number>>((counts, letter) => {
    counts[letter] = (counts[letter] ?? 0) + 1;
    return counts;
  }, {});
}

function choose(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  const reducedK = Math.min(k, n - k);
  let result = 1n;
  for (let index = 1; index <= reducedK; index += 1) {
    result = (result * BigInt(n - reducedK + index)) / BigInt(index);
  }
  return result;
}

function resultForUnavailable(
  state: ForesightTileState,
  favorableTiles: string[],
  reason: string,
): ExactFavorableDrawProbability {
  return {
    status: "unavailable",
    favorableTiles,
    drawCount: favorableTiles.length,
    probability: null,
    percentage: null,
    bagCount: state.bagCount,
    availableCounts: {},
    numerator: null,
    denominator: null,
    reason,
  };
}

/**
 * Calculates the chance of drawing one exact favorable tile multiset from the
 * current bag. A blank is requested explicitly as `?`; it is not silently
 * substituted for a requested letter.
 *
 * This is deliberately a probability primitive, not a Foresight rank. It does
 * not score the current move or estimate the future play's points.
 */
export function calculateExactFavorableDrawProbability(
  state: ForesightTileState,
  requestedTiles: ReadonlyArray<string>,
): ExactFavorableDrawProbability {
  const favorableTiles = requestedTiles.map(normalizeTileLetter);
  const invalidTile = favorableTiles.find(
    (letter) => letter !== "?" && !/^[A-Z]$/.test(letter),
  );

  if (invalidTile)
    return {
      status: "invalid",
      favorableTiles,
      drawCount: favorableTiles.length,
      probability: null,
      percentage: null,
      bagCount: state.bagCount,
      availableCounts: {},
      numerator: null,
      denominator: null,
      reason: `Invalid favorable tile: ${invalidTile}. Use A–Z or ?.`,
    };

  if (state.confidence === "unavailable" || state.bagCount === null)
    return resultForUnavailable(
      state,
      favorableTiles,
      "The remaining tile snapshot is unavailable, so probability is not calculated.",
    );

  const availableCounts = countLetters(
    state.remainingTiles.map(getTileLetter),
  );
  const requiredCounts = countLetters(favorableTiles);

  if (favorableTiles.length === 0)
    return {
      status: "calculated",
      favorableTiles,
      drawCount: 0,
      probability: 1,
      percentage: 100,
      bagCount: state.bagCount,
      availableCounts,
      numerator: "1",
      denominator: "1",
      reason: "No draw is required for this continuation.",
    };

  if (
    favorableTiles.length > state.bagCount ||
    Object.entries(requiredCounts).some(
      ([letter, count]) => (availableCounts[letter] ?? 0) < count,
    )
  )
    return {
      status: "impossible",
      favorableTiles,
      drawCount: favorableTiles.length,
      probability: 0,
      percentage: 0,
      bagCount: state.bagCount,
      availableCounts,
      numerator: "0",
      denominator: choose(state.bagCount, favorableTiles.length).toString(),
      reason: "The bag does not contain the requested favorable tile multiset.",
    };

  const numerator = Object.entries(requiredCounts).reduce(
    (result, [letter, count]) =>
      result * choose(availableCounts[letter], count),
    1n,
  );
  const denominator = choose(state.bagCount, favorableTiles.length);
  const probability = Number(numerator) / Number(denominator);

  return {
    status: "calculated",
    favorableTiles,
    drawCount: favorableTiles.length,
    probability,
    percentage: probability * 100,
    bagCount: state.bagCount,
    availableCounts,
    numerator: numerator.toString(),
    denominator: denominator.toString(),
    reason: `Exact multiset probability: C(available tile counts) / C(${state.bagCount}, ${favorableTiles.length}).`,
  };
}
