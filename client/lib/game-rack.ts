export type RackLetterTile = {
  letter: string;
  wildcard?: boolean;
};

export type PhysicalRackTile = RackLetterTile & {
  id: string;
};

/** Returns selected physical tiles that were not used by the board draft. */
export function getUnusedRackTiles<T extends PhysicalRackTile>(
  selectedTiles: ReadonlyArray<T>,
  placedTileIds: ReadonlyArray<string | undefined>,
): T[] {
  const placedIds = new Set(placedTileIds.filter(Boolean));
  return selectedTiles.filter((tile) => !placedIds.has(tile.id));
}

/**
 * Returns the rack letters available to the ongoing-game analyzer.
 *
 * Pending tiles are still part of the physical rack for analysis purposes:
 * they have only moved from the rack to the temporary board draft. Sorting
 * makes the value stable when a player reorders rack tiles, since rack order
 * does not change the available letters or require a fresh analysis.
 */
export function getAnalysisRackLetters(
  rack: ReadonlyArray<RackLetterTile>,
  pending: Readonly<Record<string, RackLetterTile>>,
): string {
  return [...rack, ...Object.values(pending)]
    .map((tile) => (tile.wildcard ? "?" : tile.letter.toUpperCase()))
    .sort()
    .join("");
}

export function matchesRackLetter(
  letter: string,
  tile: RackLetterTile,
): boolean {
  return letter === "?" ? Boolean(tile.wildcard) : tile.letter === letter;
}

/** Finds the first physical rack tile matching a selected letter. */
export function findRackTileForLetter<T extends RackLetterTile>(
  letter: string,
  rack: ReadonlyArray<T>,
): T | null {
  return rack.find((tile) => matchesRackLetter(letter, tile)) ?? null;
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
