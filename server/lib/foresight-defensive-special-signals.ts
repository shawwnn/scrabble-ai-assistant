import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveForesightContext } from "./foresight-defensive-input.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";

export function detectSpecialOpponentSignals(
  context: DefensiveForesightContext,
): DefensiveForesightWarning[] {
  const move = context.opponentMove;
  if (!move) return [];
  const coordinates = move.tiles.map((tile) => `${tile.col},${tile.row}`);
  const warnings: DefensiveForesightWarning[] = [];
  if (!move.bingo && move.tiles.some((tile) => tile.blank)) {
    warnings.push(
      defensiveWarning(
        "BLANK_NON_BINGO",
        "warning",
        "possible",
        [
          {
            source: "known-tile",
            detail: `${move.word} used a blank without a bingo.`,
            coordinates,
          },
        ],
        "Blank usage may indicate that the opponent retained a bingo-friendly leave.",
      ),
    );
  }
  if (context.endgame && move.rackTilesUsed <= 2) {
    warnings.push(
      defensiveWarning(
        "ENDGAME_SMALL_PLAY",
        "high",
        "likely",
        [
          {
            source: "turn-state",
            detail: "The position is in the configured endgame window.",
            coordinates,
          },
        ],
        "A one- or two-tile endgame play may preserve a dangerous finishing leave.",
      ),
    );
  }
  return warnings;
}
