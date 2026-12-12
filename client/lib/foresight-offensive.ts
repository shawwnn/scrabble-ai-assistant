import type { Move } from "@shared/api";
import {
  calculateExactFavorableDrawProbability,
  type ExactFavorableDrawProbability,
} from "@/lib/foresight-probability";
import type { ForesightTileState } from "@/lib/foresight-tile-state";

export type OffensiveForesightScenario = {
  currentMove: Move;
  favorableTiles: ReadonlyArray<string>;
  futureMove: Move | null;
  reason: string;
};

export type EvaluatedOffensiveForesightScenario =
  OffensiveForesightScenario & {
    drawProbability: ExactFavorableDrawProbability;
  };

/**
 * Attach exact draw evidence to one explainable Offensive scenario.
 * Candidate generation, board simulation, opponent responses, and ranking
 * remain separate work so this boundary cannot hide unsupported assumptions.
 */
export function evaluateOffensiveForesightScenario(
  tileState: ForesightTileState,
  scenario: OffensiveForesightScenario,
): EvaluatedOffensiveForesightScenario {
  return {
    ...scenario,
    favorableTiles: [...scenario.favorableTiles],
    drawProbability: calculateExactFavorableDrawProbability(
      tileState,
      scenario.favorableTiles,
    ),
  };
}
