import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveReplyEvidence } from "./foresight-defensive-replies.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";
import {
  moveCoordinates,
  moveWords,
} from "./foresight-defensive-reply-utils.js";

export function createPremiumWarning(
  evidence: DefensiveReplyEvidence,
): DefensiveForesightWarning | null {
  if (!evidence.premiumReplies.length) return null;
  const replies = moveWords(evidence.premiumReplies);
  return {
    ...defensiveWarning(
      "PREMIUM_ACCESS",
      "warning",
      "likely",
      [
        {
          source: "board-geometry",
          detail:
            "A known opponent reply reaches a triple-word or triple-letter square.",
          legalWords: replies,
        },
      ],
      "The projected board leaves premium-square access available.",
    ),
    possibleReplies: replies,
    affectedCoordinates: moveCoordinates(evidence.premiumReplies),
  };
}
