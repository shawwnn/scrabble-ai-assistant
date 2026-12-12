import type { AnalysisResult } from "./analyze.js";

export type DefensiveThreatSummary = {
  bingoCount: number;
  bestScore: number;
  value: number;
};

export function summarizeDefensiveThreat(
  result: AnalysisResult,
): DefensiveThreatSummary {
  const bingoCount = result.suggestions.filter((move) => move.bingo).length;
  const bestScore = result.recommendation?.score ?? 0;
  return {
    bingoCount,
    bestScore,
    value: bingoCount * 100 + bestScore,
  };
}
