import type { Move } from "../../shared/api.js";
import type { Dictionary } from "./dictionary.js";
import { analyzeBoard } from "./analyze.js";
import { projectForesightBoard } from "./foresight-board.js";
import type { DefensiveForesightContext } from "./foresight-defensive-input.js";
import {
  summarizeDefensiveThreat,
  type DefensiveThreatSummary,
} from "./foresight-defensive-threat.js";

export type DefensiveCandidateComparison = {
  move: Move;
  before: DefensiveThreatSummary;
  after: DefensiveThreatSummary;
  threatReduction: number;
};

export function compareDefensiveCandidates(
  context: DefensiveForesightContext,
  dictionary: Dictionary,
): DefensiveCandidateComparison[] {
  if (!context.opponentRack?.length || !context.candidates.length) return [];
  const before = summarizeDefensiveThreat(
    analyzeBoard(context.board, context.opponentRack, dictionary, {
      mode: "summary",
      limitPerWordLength: 5,
    }),
  );
  return context.candidates
    .slice(0, 10)
    .map((move) => {
      const after = summarizeDefensiveThreat(
        analyzeBoard(
          projectForesightBoard(context.board, move),
          context.opponentRack!,
          dictionary,
          { mode: "summary", limitPerWordLength: 5 },
        ),
      );
      return {
        move,
        before,
        after,
        threatReduction: before.value - after.value,
      };
    })
    .filter((comparison) => comparison.threatReduction > 0)
    .sort((left, right) => right.threatReduction - left.threatReduction);
}
