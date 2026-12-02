import { randomUUID } from "node:crypto";

export type RackTile = {
  id: string;
  letter: string;
  points: number;
  wildcard?: boolean;
};

export const standardTileDistribution: Record<string, number> = {
  A: 9,
  B: 2,
  C: 2,
  D: 4,
  E: 12,
  F: 2,
  G: 3,
  H: 2,
  I: 9,
  J: 1,
  K: 1,
  L: 4,
  M: 2,
  N: 6,
  O: 8,
  P: 2,
  Q: 1,
  R: 6,
  S: 4,
  T: 6,
  U: 4,
  V: 2,
  W: 2,
  X: 1,
  Y: 2,
  Z: 1,
  "?": 2,
};

const points: Record<string, number> = {
  A: 1,
  B: 3,
  C: 3,
  D: 2,
  E: 1,
  F: 4,
  G: 2,
  H: 4,
  I: 1,
  J: 8,
  K: 5,
  L: 1,
  M: 3,
  N: 1,
  O: 1,
  P: 3,
  Q: 10,
  R: 1,
  S: 1,
  T: 1,
  U: 1,
  V: 4,
  W: 4,
  X: 8,
  Y: 4,
  Z: 10,
  "?": 0,
};

export function createTileBag(): RackTile[] {
  const bag = Object.entries(standardTileDistribution).flatMap(
    ([letter, count]) =>
      Array.from({ length: count }, () => ({
        id: `tile-${randomUUID()}`,
        letter,
        points: points[letter] ?? 0,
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
