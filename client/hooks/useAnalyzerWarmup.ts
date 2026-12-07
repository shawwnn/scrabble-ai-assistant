import { useEffect } from "react";
import type { DictionaryName } from "@shared/api";
import {
  ANALYZER_WARMUP_DICTIONARIES,
  warmAnalyzer,
} from "@/lib/analyzer-warmup";

export function useAnalyzerWarmup(
  enabled: boolean,
  dictionaries: readonly DictionaryName[] = ANALYZER_WARMUP_DICTIONARIES,
): void {
  const dictionaryKey = dictionaries.join(",");

  useEffect(() => {
    if (!enabled) return;
    void warmAnalyzer(dictionaries).catch(() => undefined);
  }, [dictionaryKey, dictionaries, enabled]);
}
