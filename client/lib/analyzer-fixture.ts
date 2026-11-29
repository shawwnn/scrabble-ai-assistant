import type { BoardTile } from "@/lib/game-data";
import { parseCoordinate } from "@shared/coordinates";
import { tilePoints } from "@shared/tiles";

export type AnalyzerFixture = {
  rack?: string[];
  reviewed?: boolean;
  occupied_tiles?: Record<string, string>;
  user_suggested_best_word?: { word?: string; score?: number; reason?: string };
  user_suggested_best_move?: { type?: string; tiles?: string[] };
};

export function fixtureToBoard(occupied: Record<string, string> = {}): Record<string, BoardTile> {
  return Object.fromEntries(Object.entries(occupied).flatMap(([coordinate, letter]) => {
    const parsed = parseCoordinate(coordinate);
    return parsed ? [[`${parsed.row},${parsed.col}`, { letter, points: tilePoints[letter] ?? 0 }]] : [];
  }));
}
