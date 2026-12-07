import { randomUUID } from "node:crypto";
import { standardTileDistribution, tilePoints } from "../../shared/tiles.js";

export type RackTile = {
  id: string;
  letter: string;
  points: number;
  wildcard?: boolean;
};

export function createTileBag(): RackTile[] {
  const bag = Object.entries(standardTileDistribution).flatMap(
    ([letter, count]) =>
      Array.from({ length: count }, () => ({
        id: `tile-${randomUUID()}`,
        letter,
        points: tilePoints[letter] ?? 0,
        ...(letter === "?" ? { wildcard: true } : {}),
      })),
  );
  return shuffleTiles(bag);
}

export function drawTiles(
  bag: RackTile[],
  count: number,
): { drawn: RackTile[]; remaining: RackTile[] } {
  const safeCount = Math.max(0, Math.min(count, bag.length));
  return { drawn: bag.slice(0, safeCount), remaining: bag.slice(safeCount) };
}

export function shuffleTiles<T>(tiles: T[]): T[] {
  const shuffled = [...tiles];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}
