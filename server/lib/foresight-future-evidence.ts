import type { BoardTileInput, Move } from "@shared/api";
import type { ForesightBingoMonitoring } from "@shared/foresight";
import { analyzeBoard } from "./analyze.js";
import type { Dictionary } from "./dictionary.js";

export type FutureMoveEvidence = {
  futureMove: Move | null;
  bingoMonitoring: ForesightBingoMonitoring;
};

export function findFutureEvidence(
  board: ReadonlyArray<BoardTileInput>,
  rack: ReadonlyArray<string>,
  dictionary: Dictionary,
): FutureMoveEvidence {
  const result = analyzeBoard(board as BoardTileInput[], [...rack], dictionary, {
    mode: "summary",
    limitPerWordLength: 5,
  });
  const routes = result.suggestions
    .filter((move) => move.bingo)
    .slice(0, 12)
    .map(({ word, row, col, direction, score }) => ({
      word,
      row,
      col,
      direction,
      score,
    }));
  return {
    futureMove: result.recommendation,
    bingoMonitoring: {
      horizontal: routes.filter((route) => route.direction === "horizontal").length,
      vertical: routes.filter((route) => route.direction === "vertical").length,
      routes,
      coverage: "analyzed-suggestions",
    },
  };
}
