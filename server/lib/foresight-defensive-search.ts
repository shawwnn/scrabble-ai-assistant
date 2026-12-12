import type { DefensiveForesightResponse } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveForesightRequest } from "../../shared/foresight-defensive-contract.js";
import type { Dictionary } from "./dictionary.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";
import {
  normalizeDefensiveInput,
  hasDefensiveEvidence,
} from "./foresight-defensive-input.js";
import { detectSmallPlaySignals } from "./foresight-defensive-opponent-signals.js";
import { detectSpecialOpponentSignals } from "./foresight-defensive-special-signals.js";
import { detectHookExposure } from "./foresight-defensive-hook-exposure.js";
import { findOpponentReplyEvidence } from "./foresight-defensive-replies.js";
import { createReplyWarnings } from "./foresight-defensive-reply-warnings.js";

export function searchDefensiveForesight(
  input: DefensiveForesightRequest,
  dictionary: Dictionary,
): DefensiveForesightResponse {
  if (!hasDefensiveEvidence(input)) {
    return {
      status: "unavailable",
      coverage: "unavailable",
      warnings: [
        defensiveWarning(
          "DATA_UNAVAILABLE",
          "info",
          "unavailable",
          [],
          "Provide an opponent move, pending play, or known opponent rack.",
        ),
      ],
      message: "Defensive evidence is unavailable for this position.",
    };
  }
  const context = normalizeDefensiveInput(input);
  const coverage = context.opponentRack?.length
    ? "known-opponent-rack"
    : "pending-play-only";
  const replyEvidence = findOpponentReplyEvidence(context, dictionary);
  const warnings = [
    ...detectSmallPlaySignals(context),
    ...detectSpecialOpponentSignals(context),
    ...detectHookExposure(context, dictionary),
    ...createReplyWarnings(replyEvidence),
  ];
  return warnings.length
    ? { status: "ready", coverage, warnings }
    : {
        status: "no-warning",
        coverage,
        warnings: [],
        message: "No actionable defensive threat was found.",
      };
}
