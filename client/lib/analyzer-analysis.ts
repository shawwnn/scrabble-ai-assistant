import type { AnalyzeResponse, DictionaryAnalysis } from "@shared/api";
import { requestAnalysis } from "@/lib/analyze-api";

export function expandAnalysisResults(
  data: AnalyzeResponse,
  analyses: DictionaryAnalysis[],
): Promise<AnalyzeResponse> {
  return requestAnalysis({
    board: data.board,
    rack: data.rack,
    dictionaries: analyses.map((analysis) => analysis.dictionary),
    limitPerWordLength: 100,
    allowInvalidBoardWords: analyses.some(
      (analysis) => (analysis.warnings?.length ?? 0) > 0,
    ),
  });
}
