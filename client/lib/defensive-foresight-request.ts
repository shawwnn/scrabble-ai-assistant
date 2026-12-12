import type { AnalyzeResponse, Move } from "@shared/api";
import type { DefensiveForesightRequest } from "@shared/foresight-defensive-contract";

export function createDefensiveForesightRequest(
  position: AnalyzeResponse,
  pendingMove: Move,
  bag: string[],
): DefensiveForesightRequest {
  return {
    board: position.board,
    rack: position.rack,
    dictionary: position.dictionary,
    candidates: position.suggestions,
    pendingMove,
    bag,
  };
}
