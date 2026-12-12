import type { ForesightRequest, ForesightResponse } from "@shared/foresight";
import type { Dictionary } from "./dictionary.js";
import { enumerateTileDraws } from "./foresight-combinations.js";
import { projectForesightBoard } from "./foresight-board.js";
import { exactDrawProbability } from "./foresight-probability.js";
import { findBestFutureMove } from "./foresight-future.js";

const MAX_CANDIDATES = 10;
const MAX_SCENARIOS = 24;

export function searchForesightScenarios(
  input: ForesightRequest,
  dictionary: Dictionary,
): ForesightResponse {
  const scenarios = [] as ForesightResponse["scenarios"];
  let skipped = 0;
  for (const currentMove of input.candidates.slice(0, MAX_CANDIDATES)) {
    const drawCount = 7 - currentMove.leftoverRack.length;
    if (drawCount < 1 || drawCount > (input.maxDrawTiles ?? 2)) {
      skipped += 1;
      continue;
    }
    const board = projectForesightBoard(input.board, currentMove);
    for (const favorableTiles of enumerateTileDraws(input.bag, drawCount)) {
      const futureMove = findBestFutureMove(
        board,
        [...currentMove.leftoverRack, ...favorableTiles],
        dictionary,
      );
      if (!futureMove) continue;
      const probability = exactDrawProbability(input.bag, favorableTiles);
      scenarios.push({
        currentMove,
        futureMove,
        favorableTiles,
        drawProbability: probability,
        probabilityStatus: probability === null ? "impossible" : "calculated",
        reason: `Draw ${favorableTiles.join(", ")} and enable ${futureMove.word}.`,
      });
    }
  }
  scenarios.sort((left, right) => (right.futureMove?.score ?? 0) - (left.futureMove?.score ?? 0));
  return {
    status: scenarios.length ? (skipped ? "partial" : "ready") : "unavailable",
    scenarios: scenarios.slice(0, MAX_SCENARIOS),
    ...(skipped ? { message: `${skipped} candidates need more than the supported draw depth.` } : {}),
  };
}
