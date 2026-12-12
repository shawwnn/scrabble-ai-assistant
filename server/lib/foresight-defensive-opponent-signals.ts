import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveForesightContext } from "./foresight-defensive-input.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";

export function detectSmallPlaySignals(
  context: DefensiveForesightContext,
): DefensiveForesightWarning[] {
  const move = context.opponentMove;
  if (!move || move.rackTilesUsed > 2 || move.score > 20) return [];
  const coordinates = move.tiles.map((tile) => `${tile.col},${tile.row}`);
  const warnings: DefensiveForesightWarning[] = [
    defensiveWarning(
      "LOW_SCORE_SMALL_PLAY",
      "info",
      "possible",
      [
        {
          source: "known-tile",
          detail: `${move.word} used ${move.rackTilesUsed} tile(s) for ${move.score} points.`,
          coordinates,
        },
      ],
      "A low-scoring small play may preserve a stronger opponent leave.",
    ),
  ];
  if (
    (move.word.match(/S/g) ?? []).length > 0 &&
    (context.bagCounts.get("S") ?? 0) >= 2
  ) {
    warnings.push(
      defensiveWarning(
        "MULTIPLE_S_SIGNAL",
        "warning",
        "possible",
        [
          {
            source: "tile-count",
            detail: "At least two S tiles remain in the reconstructed bag.",
            tiles: ["S", "S"],
          },
        ],
        "The small S play is compatible with a possible S-heavy leave.",
      ),
    );
  }
  return warnings;
}
