import type { Move } from "../../shared/api.js";
import type { DefensiveForesightContext } from "./foresight-defensive-input.js";
import type { Dictionary } from "./dictionary.js";
import { analyzeBoard } from "./analyze.js";
import { projectForesightBoard } from "./foresight-board.js";
import { getPremium } from "../../shared/premiums.js";

export type DefensiveReplyEvidence = {
  replies: Move[];
  bingoReplies: Move[];
  premiumReplies: Move[];
  coverage: "analyzed-suggestions" | "unavailable";
};

export function findOpponentReplyEvidence(
  context: DefensiveForesightContext,
  dictionary: Dictionary,
): DefensiveReplyEvidence {
  if (!context.opponentRack?.length) {
    return {
      replies: [],
      bingoReplies: [],
      premiumReplies: [],
      coverage: "unavailable",
    };
  }
  const board = context.pendingMove
    ? projectForesightBoard(context.board, context.pendingMove)
    : context.board;
  const result = analyzeBoard(board, context.opponentRack, dictionary, {
    mode: "summary",
    limitPerWordLength: 5,
  });
  const replies = result.suggestions.slice(0, 12);
  const bingoReplies = replies.filter((move) => move.bingo);
  const premiumReplies = replies.filter((move) =>
    move.tiles.some((tile) =>
      ["tw", "tl"].includes(getPremium(tile.row, tile.col) ?? ""),
    ),
  );
  return {
    replies,
    bingoReplies,
    premiumReplies,
    coverage: "analyzed-suggestions",
  };
}
