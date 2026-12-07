import type { DictionaryName } from "@shared/api";
import { requestAnalyzerWarmup } from "@/lib/analyze-api";

export const ANALYZER_WARMUP_DICTIONARIES: readonly DictionaryName[] = [
  "CSW2024",
  "NWL2023",
];

const warmupRequests = new Map<string, Promise<void>>();

function dictionaryKey(dictionaries: readonly DictionaryName[]): string {
  return [...new Set(dictionaries)].sort().join(",");
}

export function warmAnalyzer(
  dictionaries: readonly DictionaryName[] = ANALYZER_WARMUP_DICTIONARIES,
): Promise<void> {
  const key = dictionaryKey(dictionaries);
  const existing = warmupRequests.get(key);
  if (existing) return existing;

  const request = requestAnalyzerWarmup(dictionaries)
    .then(() => undefined)
    .catch((error: unknown) => {
      warmupRequests.delete(key);
      throw error;
    });
  warmupRequests.set(key, request);
  return request;
}

export function waitForAnalyzerWarmup(
  dictionaries: readonly DictionaryName[] = ANALYZER_WARMUP_DICTIONARIES,
): Promise<void> {
  return warmupRequests.get(dictionaryKey(dictionaries)) ?? Promise.resolve();
}
