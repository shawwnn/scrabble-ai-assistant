export type MoveTile = {
  key: string;
  letter: string;
  tile: Record<string, unknown>;
};

export type WordDirection = "horizontal" | "vertical";

export type FormedWord = {
  word: string;
  positions: string[];
  tiles: MoveTile[];
  /** Present for words collected from a board; optional for scoring fixtures. */
  direction?: WordDirection;
};

/**
 * Put the word made along the placement line before perpendicular words.
 *
 * A Scrabble play can create the main word and one or more cross-words. The
 * order in which the board is traversed is not the play's direction, so it
 * must not be used for the user-facing move description or persisted history.
 */
export function orderWordsForMove(
  words: FormedWord[],
  moveTiles: MoveTile[],
): FormedWord[] {
  const pendingPositions = moveTiles
    .filter((tile) => tile.tile?.pending === true)
    .map(({ key }) => key.split(",").map(Number) as [number, number]);

  const preferredDirection: WordDirection | null =
    pendingPositions.length > 1
      ? pendingPositions.every(([row]) => row === pendingPositions[0]?.[0])
        ? "horizontal"
        : pendingPositions.every(([_, col]) => col === pendingPositions[0]?.[1])
          ? "vertical"
          : null
      : null;

  const directionRank = (word: FormedWord): number => {
    if (preferredDirection)
      return word.direction === preferredDirection ? 0 : 1;
    return word.direction === "horizontal" ? 0 : 1;
  };

  return [...words].sort((a, b) => {
    if (!preferredDirection) {
      // A one-tile play has no chosen direction. Prefer the longest complete
      // word, then use horizontal order only as a deterministic tie-breaker.
      const lengthDifference = b.positions.length - a.positions.length;
      if (lengthDifference) return lengthDifference;
    }

    const rankDifference = directionRank(a) - directionRank(b);
    if (rankDifference) return rankDifference;

    return a.positions.join("|").localeCompare(b.positions.join("|"));
  });
}

export function getWordsFromMove(moveTiles: MoveTile[]): FormedWord[] {
  const cells = new Map<string, MoveTile>();

  for (const tile of moveTiles) {
    cells.set(tile.key, tile);
  }

  const words: FormedWord[] = [];
  const seen = new Set<string>();

  const directions: Array<{
    name: WordDirection;
    rowStep: number;
    colStep: number;
  }> = [
    { name: "horizontal", rowStep: 0, colStep: 1 },
    { name: "vertical", rowStep: 1, colStep: 0 },
  ];

  for (const tile of moveTiles) {
    const [row, col] = tile.key.split(",").map(Number) as [number, number];

    for (const direction of directions) {
      const { rowStep, colStep } = direction;
      let startRow = row;
      let startCol = col;

      while (cells.has(`${startRow - rowStep},${startCol - colStep}`)) {
        startRow -= rowStep;
        startCol -= colStep;
      }

      const positions: string[] = [];
      const tiles: MoveTile[] = [];
      let word = "";

      while (cells.has(`${startRow},${startCol}`)) {
        const key = `${startRow},${startCol}`;
        const currentTile = cells.get(key)!;

        positions.push(key);
        tiles.push(currentTile);
        word += currentTile.letter;

        startRow += rowStep;
        startCol += colStep;
      }

      const hasPendingTile = tiles.some(
        (currentTile) => currentTile.tile?.pending === true,
      );

      const identity = `${direction.name}:${positions.join("|")}`;
      if (positions.length >= 2 && hasPendingTile && !seen.has(identity)) {
        seen.add(identity);

        words.push({
          word,
          positions,
          tiles,
          direction: direction.name,
        });
      }
    }
  }

  return orderWordsForMove(words, moveTiles);
}
