import type { DefensiveForesightWarning } from "../../shared/foresight-defensive-contract.js";
import type { DefensiveForesightContext } from "./foresight-defensive-input.js";
import { defensiveWarning } from "./foresight-defensive-warning.js";
import { findHookCandidates } from "./foresight-defensive-hook-candidates.js";
import type { Dictionary } from "./dictionary.js";

export function detectRestrictedHook(
  context: DefensiveForesightContext,
  dictionary: Dictionary,
): DefensiveForesightWarning[] {
  const { replies, coordinates, letters } = findHookCandidates(
    context,
    dictionary,
  );
  if (replies.length !== 1) return [];
  return [
    {
      ...defensiveWarning(
        "RESTRICTED_HOOK",
        "info",
        "possible",
        [
          {
            source: "board-geometry",
            detail:
              "Only one legal extension survives the current bag and dictionary snapshot.",
            tiles: [...letters],
            coordinates,
            legalWords: replies,
          },
        ],
        `The pending play leaves a restricted hook: ${replies[0]}.`,
      ),
      affectedCoordinates: coordinates,
      possibleReplies: replies,
    },
  ];
}
