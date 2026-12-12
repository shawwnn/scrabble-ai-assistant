import type { ForesightRequest, ForesightResponse } from "@shared/foresight";
import type { Dictionary } from "./dictionary.js";
import { enumerateTileDraws } from "./foresight-combinations.js";
import { projectForesightBoard } from "./foresight-board.js";
import { exactDrawProbability } from "./foresight-probability.js";
import { findBestFutureMove, monitorFutureBingos } from "./foresight-future.js";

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
    if (currentMove.bingo || drawCount === 0) {
      scenarios.push({
        currentMove,
        futureMove: null,
        favorableTiles: [],
        drawProbability: 1,
        probabilityStatus: "calculated",
        expectedFutureScore: null,
        rankingScore: currentMove.score,
        bingoMonitoring: {
          horizontal: 0,
          vertical: 0,
          routes: [],
          coverage: "analyzed-suggestions",
        },
        reason: `Play ${currentMove.word} now; this is a current-turn discovery and needs no favorable draw.`,
      });
      continue;
    }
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
      const bingoMonitoring = monitorFutureBingos(
        board,
        [...currentMove.leftoverRack, ...favorableTiles],
        dictionary,
      );
      const probability = exactDrawProbability(input.bag, favorableTiles);
      const expectedFutureScore =
        probability === null ? null : futureMove.score * probability;
      scenarios.push({
        currentMove,
        futureMove,
        favorableTiles,
        drawProbability: probability,
        probabilityStatus: probability === null ? "impossible" : "calculated",
        expectedFutureScore,
        rankingScore:
          expectedFutureScore === null
            ? null
            : currentMove.score + expectedFutureScore,
        bingoMonitoring,
        reason: `Score ${currentMove.score} now; draw ${favorableTiles.join(", ")} for ${futureMove.word} next.`,
      });
    }
  }
  scenarios.sort(
    (left, right) => (right.rankingScore ?? 0) - (left.rankingScore ?? 0),
  );
  return {
    status: scenarios.length ? (skipped ? "partial" : "ready") : "unavailable",
    scenarios: scenarios.slice(0, MAX_SCENARIOS),
    ...(skipped ? { message: `${skipped} candidates need more than the supported draw depth.` } : {}),
  };
}
