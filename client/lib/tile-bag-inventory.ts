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
