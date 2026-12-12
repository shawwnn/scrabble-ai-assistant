import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";
import type { DefensiveCandidateComparison } from "./foresight-defensive-candidates.js";

export function createThreatReductionWarning(
  comparison: DefensiveCandidateComparison,
): DefensiveForesightWarning {
  const { move, before, after, threatReduction } = comparison;
  const coordinates = move.tiles.map((tile) => `${tile.col},${tile.row}`);
  return {
    ...defensiveWarning(
      "THREAT_REDUCED",
      "warning",
      threatReduction >= 100 ? "high-risk" : "likely",
      [
        {
          source: "dictionary",
          detail: `The modeled opponent threat changes from ${before.bestScore} points/${before.bingoCount} bingo(s) to ${after.bestScore} points/${after.bingoCount} bingo(s).`,
          coordinates,
        },
      ],
      `${move.word} reduces modeled opponent access by ${threatReduction} threat points while scoring ${move.score}.`,
    ),
    affectedCoordinates: coordinates,
    immediateScore: move.score,
    threatReduction,
  };
}
