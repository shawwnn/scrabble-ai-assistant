import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveReplyEvidence } from "./foresight-defensive-replies.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";
import {
  moveCoordinates,
  moveWords,
} from "./foresight-defensive-reply-utils.js";

export function createBingoWarning(
  evidence: DefensiveReplyEvidence,
): DefensiveForesightWarning | null {
  if (!evidence.bingoReplies.length) return null;
  const replies = moveWords(evidence.bingoReplies);
  return {
    ...defensiveWarning(
      "BINGO_LANE_OPEN",
      "high",
      "high-risk",
      [
        {
          source: "dictionary",
          detail:
            "A known opponent rack produces a bingo in the projected position.",
          legalWords: replies,
        },
      ],
      "The projected board leaves a legal bingo lane open.",
    ),
    possibleReplies: replies,
    affectedCoordinates: moveCoordinates(evidence.bingoReplies),
  };
}
