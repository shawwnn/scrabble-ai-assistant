import type { BoardTileInput, Move } from "@shared/api";
import { analyzeBoard } from "./analyze.js";
import type { Dictionary } from "./dictionary.js";

export function findBestFutureMove(
  board: ReadonlyArray<BoardTileInput>,
  rack: ReadonlyArray<string>,
  dictionary: Dictionary,
): Move | null {
  const result = analyzeBoard(board as BoardTileInput[], [...rack], dictionary, {
    mode: "summary",
    limitPerWordLength: 5,
  });
  return result.recommendation;
}
