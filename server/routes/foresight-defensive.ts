import { RequestHandler } from "express";
import { performance } from "node:perf_hooks";
import type { DefensiveForesightRequest } from "../../shared/foresight-defensive-contract.js";
import {
  DictionaryUnavailableError,
  loadDictionary,
} from "../lib/dictionary.js";
import { searchDefensiveForesight } from "../lib/foresight-defensive-search.js";
import { defensiveForesightRequest } from "./foresight-defensive-schema.js";

export const handleDefensiveForesight: RequestHandler = (req, res) => {
  const parsed = defensiveForesightRequest.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid Defensive Foresight request." });
    return;
  }
  const startedAt = performance.now();
  try {
    const input = parsed.data as unknown as DefensiveForesightRequest;
    const result = searchDefensiveForesight(
      input,
      loadDictionary(input.dictionary),
    );
    res.json({ ...result, durationMs: performance.now() - startedAt });
  } catch (error) {
    if (error instanceof DictionaryUnavailableError) {
      res.status(503).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Defensive Foresight calculation failed." });
  }
};
