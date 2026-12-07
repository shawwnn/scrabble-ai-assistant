import { performance } from "node:perf_hooks";
import { RequestHandler } from "express";
import type { AnalyzeErrorResponse, AnalyzerWarmupResponse, DictionaryName } from "@shared/api";
import { DICTIONARY_NAMES } from "../../shared/api.js";
import { DictionaryUnavailableError, preloadDictionaries } from "../lib/dictionary.js";

function parseDictionaryNames(value: unknown): DictionaryName[] | null {
  const requested = typeof value === "string" && value.length > 0
    ? value.split(",")
    : [...DICTIONARY_NAMES];
  const unique = [...new Set(requested)];
  const valid = unique.every((name): name is DictionaryName =>
    DICTIONARY_NAMES.includes(name as DictionaryName),
  );
  return valid && unique.length > 0
    ? (unique as DictionaryName[])
    : null;
}

export const handleAnalyzerWarmup: RequestHandler = (req, res) => {
  const startedAt = performance.now();
  const dictionaries = parseDictionaryNames(req.query.dictionaries);
  if (!dictionaries) {
    res.status(400).json({
      error: "Invalid dictionary warm-up request",
      issues: [`dictionaries must contain only: ${DICTIONARY_NAMES.join(", ")}`],
    } satisfies AnalyzeErrorResponse);
    return;
  }

  try {
    preloadDictionaries(dictionaries);
  } catch (error) {
    if (error instanceof DictionaryUnavailableError) {
      res.status(503).json({ error: error.message } satisfies AnalyzeErrorResponse);
      return;
    }
    throw error;
  }

  const total = performance.now() - startedAt;
  res.setHeader("Server-Timing", `dictionary-warm;dur=${total.toFixed(1)}, total;dur=${total.toFixed(1)}`);
  res.json({ ready: true, dictionaries } satisfies AnalyzerWarmupResponse);
};
