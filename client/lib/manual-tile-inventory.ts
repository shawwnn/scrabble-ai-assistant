import type { BoardTile, Tile } from "@/lib/game-data";
import { normalizeRack } from "@/lib/rack";
import { standardTileDistribution, tilePoints } from "@shared/tiles";

export type ManualTileInventory = {
  bag: Tile[];
  rack: Tile[];
  remaining: number;
};

export function buildManualTileInventory(
  board: Readonly<Record<string, BoardTile>>,
  rackValue: string,
): ManualTileInventory {
  const counts = { ...standardTileDistribution };
  const remove = (letter: string, wildcard = false) => {
    const key = wildcard ? "?" : letter.toUpperCase();
    counts[key] = Math.max(0, (counts[key] ?? 0) - 1);
  };

  Object.values(board).forEach((tile) => remove(tile.letter, tile.wildcard));
  const rackLetters = [...normalizeRack(rackValue)];
  rackLetters.forEach((letter) => remove(letter, letter === "?"));

  const rack = rackLetters.map((letter, index) => ({
    id: `manual-rack-${index}`,
    letter,
    points: tilePoints[letter] ?? 0,
    ...(letter === "?" ? { wildcard: true } : {}),
  }));
  const bag = Object.entries(counts).flatMap(([letter, count]) =>
    Array.from({ length: count }, (_, index) => ({
      id: `manual-bag-${letter}-${index}`,
      letter,
      points: tilePoints[letter] ?? 0,
      ...(letter === "?" ? { wildcard: true } : {}),
    })),
  );

  return { bag, rack, remaining: bag.length };
}
