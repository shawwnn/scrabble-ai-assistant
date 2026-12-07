import type {
  AnalyzeResponse,
  DictionaryAnalysis,
  DictionaryName,
  Move,
} from "@shared/api";
import { loadCachedWordPlacements } from "@/lib/placement-query-cache";

export function loadWordPlacements(
  data: AnalyzeResponse,
  analysis: DictionaryAnalysis,
  word: string,
  options?: { keepAlive?: boolean },
): Promise<Move[]> {
  return loadCachedWordPlacements(
    {
      board: data.board,
      rack: data.rack,
      dictionary: analysis.dictionary as DictionaryName,
      word,
      allowInvalidBoardWords: (analysis.warnings?.length ?? 0) > 0,
    },
    options,
  );
}
