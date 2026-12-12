import type { BoardTile, Tile } from "@/lib/game-data";
import { buildManualTileInventory } from "@/lib/manual-tile-inventory";
import type { PersistedGame } from "@/lib/game-api";

export type ForesightTileStateSource = "manual-board" | "ongoing-game";

export type ForesightTileStateConfidence = "exact" | "derived" | "unavailable";

/**
 * Read-only tile-bag input for Offensive Foresight and its future probability
 * scorer. The source screen owns the bag; Foresight only consumes a snapshot.
 */
export type ForesightTileState = {
  remainingTiles: ReadonlyArray<Tile>;
  bagCount: number | null;
  source: ForesightTileStateSource;
  stateVersion: string;
  confidence: ForesightTileStateConfidence;
};

function fingerprintLetter(tile: Pick<Tile, "letter" | "wildcard">): string {
  return tile.wildcard || tile.letter === "?" ? "?" : tile.letter.toUpperCase();
}

/**
 * Returns a bag fingerprint based on the physical letter multiset. Tile order
 * and physical IDs do not affect probability, so reordering a bag does not
 * invalidate a Foresight result.
 */
export function getForesightTileFingerprint(
  tiles: ReadonlyArray<Pick<Tile, "letter" | "wildcard">>,
): string {
  const counts = tiles.reduce<Record<string, number>>((result, tile) => {
    const letter = fingerprintLetter(tile);
    result[letter] = (result[letter] ?? 0) + 1;
    return result;
  }, {});

  return Object.entries(counts)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([letter, count]) => `${letter}:${count}`)
    .join("|");
}

function createAvailableTileState(input: {
  source: ForesightTileStateSource;
  remainingTiles: ReadonlyArray<Tile>;
  confidence: Exclude<ForesightTileStateConfidence, "unavailable">;
  stateVersion?: string;
}): ForesightTileState {
  const remainingTiles = input.remainingTiles.map((tile) => ({ ...tile }));

  return {
    remainingTiles,
    bagCount: remainingTiles.length,
    source: input.source,
    stateVersion:
      input.stateVersion ??
      `${input.source}:${getForesightTileFingerprint(remainingTiles)}`,
    confidence: input.confidence,
  };
}

/** Build a derived snapshot from the Manual Board's current position. */
export function createManualForesightTileState(
  board: Readonly<Record<string, BoardTile>>,
  rackValue: string,
): ForesightTileState {
  const inventory = buildManualTileInventory(board, rackValue);

  return createAvailableTileState({
    source: "manual-board",
    remainingTiles: inventory.bag,
    confidence: "derived",
  });
}

/** Map the persisted Ongoing Game bag without rebuilding or mutating it. */
export function createOngoingGameForesightTileState(
  game: Pick<PersistedGame, "id" | "bag" | "bagEmptyConfirmed">,
): ForesightTileState {
  return createAvailableTileState({
    source: "ongoing-game",
    remainingTiles: game.bagEmptyConfirmed ? [] : game.bag,
    confidence: "exact",
    stateVersion: `game:${game.id}:${getForesightTileFingerprint(game.bag)}`,
  });
}

/** Preserve structural Foresight when a caller has no bag snapshot. */
export function createUnavailableForesightTileState(
  source: ForesightTileStateSource,
): ForesightTileState {
  return {
    remainingTiles: [],
    bagCount: null,
    source,
    stateVersion: `${source}:unavailable`,
    confidence: "unavailable",
  };
}
