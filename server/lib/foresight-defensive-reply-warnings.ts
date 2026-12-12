import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveReplyEvidence } from "./foresight-defensive-replies.js";
import { createBingoWarning } from "./foresight-defensive-bingo-warning.js";
import { createPremiumWarning } from "./foresight-defensive-premium-warning.js";

export function createReplyWarnings(
  evidence: DefensiveReplyEvidence,
): DefensiveForesightWarning[] {
  return [createBingoWarning(evidence), createPremiumWarning(evidence)].filter(
    (warning): warning is DefensiveForesightWarning => warning !== null,
  );
}
