import type { AnalyzeResponse, DictionaryAnalysis, DictionaryName, Move } from "@shared/api";
import { requestWordPlacements } from "@/lib/analyze-api";

export function loadWordPlacements(
  data: AnalyzeResponse,
  analysis: DictionaryAnalysis,
  word: string,
): Promise<Move[]> {
  return requestWordPlacements({
    board: data.board,
    rack: data.rack,
    dictionary: analysis.dictionary as DictionaryName,
    word,
    allowInvalidBoardWords: (analysis.warnings?.length ?? 0) > 0,
  }).then((result) => result.placements);
}
