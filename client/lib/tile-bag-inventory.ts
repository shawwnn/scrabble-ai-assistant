import { tilePoints } from "@shared/tiles";

export type TileInventorySource = {
  id?: string;
  letter: string;
  points?: number;
  wildcard?: boolean;
};

export type TileInventoryStatus = "unseen" | "seen-board" | "seen-rack";

export type InventoryTile = {
  key: string;
  id?: string;
  letter: string;
  points: number;
  status: TileInventoryStatus;
};

export type InventoryGroup = {
  label: string;
  letters: string[];
  tiles: InventoryTile[];
};

export type TileBagPreviewRole = "user" | "opponent" | null;

export type TileBagPreviewInput = {
  /** The current candidate inventory after the user's known rack and board. */
  candidateCount: number;
  activeRole: TileBagPreviewRole;
  /**
   * The hidden opponent rack reserve. When omitted, the normal seven-tile
   * turn rule is inferred from the candidate inventory.
   */
  opponentRackCount?: number;
};

/**
 * Returns the turn-aware total shown in the Tile Bag control.
 *
 * The persisted candidate inventory already excludes the user's known rack,
 * but it can still include the hidden opponent rack. On the opponent's turn,
 * reserve that rack from the displayed total without exposing its letters.
 */
export function getTileBagPreviewCount({
  candidateCount,
  activeRole,
  opponentRackCount,
}: TileBagPreviewInput): number {
  const safeCandidateCount = Math.max(0, Math.floor(candidateCount));
  if (activeRole !== "opponent") return safeCandidateCount;

  const reserve =
    opponentRackCount === undefined
      ? Math.min(7, safeCandidateCount)
      : Math.max(0, Math.min(7, Math.floor(opponentRackCount)));
  return Math.max(0, safeCandidateCount - reserve);
}

export function inventoryLetter(tile: TileInventorySource): string {
  return tile.wildcard ? "?" : tile.letter.toUpperCase();
}

function tilePointsFor(tile: TileInventorySource, letter: string): number {
  return tile.wildcard ? 0 : (tile.points ?? tilePoints[letter] ?? 0);
}

/**
 * Builds one visible tile inventory from the remaining bag and known tiles.
 *
 * The bag contains unseen physical tiles. Board and rack tiles are appended
 * as muted copies so the inventory represents every known tile copy without
 * making a seen tile selectable again.
 */
export function buildInventoryGroup(
  label: string,
  letters: string[],
  bag: ReadonlyArray<TileInventorySource>,
  board: Readonly<Record<string, TileInventorySource>>,
  rack: ReadonlyArray<TileInventorySource> = [],
): InventoryGroup {
  const normalizedLetters = letters.map((letter) => letter.toUpperCase());
  const tiles = normalizedLetters.flatMap((letter) => {
    const unseen = bag
      .filter((tile) => inventoryLetter(tile) === letter)
      .map<InventoryTile>((tile) => ({
        key: tile.id ?? `bag-${letter}`,
        id: tile.id,
        letter,
        points: tilePointsFor(tile, letter),
        status: "unseen",
      }));
    const seenOnBoard = Object.entries(board)
      .filter(([, tile]) => inventoryLetter(tile) === letter)
      .map<InventoryTile>(([boardKey, tile]) => ({
        key: `board-${boardKey}`,
        letter,
        points: tilePointsFor(tile, letter),
        status: "seen-board",
      }));
    const seenOnRack = rack
      .map((tile, index) => ({ tile, index }))
      .filter(({ tile }) => inventoryLetter(tile) === letter)
      .map<InventoryTile>(({ tile, index }) => ({
        key: `rack-${tile.id ?? `${letter}-${index}`}`,
        letter,
        points: tilePointsFor(tile, letter),
        status: "seen-rack",
      }));

    return [...unseen, ...seenOnBoard, ...seenOnRack];
  });

  return { label, letters: normalizedLetters, tiles };
}
