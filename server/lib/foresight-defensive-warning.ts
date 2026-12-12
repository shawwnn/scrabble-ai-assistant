import type {
  DefensiveForesightConfidence,
  DefensiveForesightSeverity,
  DefensiveForesightTriggerCode,
} from "../../shared/foresight-defensive.js";
import type {
  DefensiveForesightEvidence,
  DefensiveForesightWarning,
} from "../../shared/foresight-defensive-contract.js";

export function defensiveWarning(
  code: DefensiveForesightTriggerCode,
  severity: DefensiveForesightSeverity,
  confidence: DefensiveForesightConfidence,
  evidence: DefensiveForesightEvidence[],
  reason: string,
): DefensiveForesightWarning {
  return { code, severity, confidence, evidence, reason };
}
