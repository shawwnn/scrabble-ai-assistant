export type RackLetterTile = {
  letter: string;
  wildcard?: boolean;
};

export function matchesRackLetter(
  letter: string,
  tile: RackLetterTile,
): boolean {
  return letter === "?" ? Boolean(tile.wildcard) : tile.letter === letter;
}

/** Finds the most recently loaded pending tile for a Quick Place letter. */
export function findPendingTileForLetter(
  letter: string,
  pending: Record<string, RackLetterTile>,
): string | null {
  return (
    [...Object.entries(pending)]
      .reverse()
      .find(([, tile]) => matchesRackLetter(letter, tile))?.[0] ?? null
  );
}
