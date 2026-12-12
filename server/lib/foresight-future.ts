import type { BoardTileInput, Move } from "@shared/api";
import type { ForesightBingoMonitoring } from "@shared/foresight";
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

/** Monitor bingo routes in the bounded set of analyzed future suggestions. */
export function monitorFutureBingos(
  board: ReadonlyArray<BoardTileInput>,
  rack: ReadonlyArray<string>,
  dictionary: Dictionary,
): ForesightBingoMonitoring {
  const result = analyzeBoard(board as BoardTileInput[], [...rack], dictionary, {
    mode: "summary",
    limitPerWordLength: 5,
  });
  const routes = result.suggestions
    .filter((move) => move.bingo)
    .slice(0, 12)
    .map(({ word, row, col, direction, score }) => ({ word, row, col, direction, score }));
  return {
    horizontal: routes.filter((route) => route.direction === "horizontal").length,
    vertical: routes.filter((route) => route.direction === "vertical").length,
    routes,
    coverage: "analyzed-suggestions",
  };
}
