import type { DictionaryAnalysis, Move, WordGroupSummary } from "@shared/api";
import { filterSuggestionMoves, type TargetedMoveFilter } from "@/lib/suggestion-filtering";
import type { SuggestionSortState } from "@/lib/suggestion-sorting";

export type SuggestionSelection = (
  move: Move,
  analysis: DictionaryAnalysis,
  group: WordGroupSummary,
) => void;

export type ActiveSuggestionPlacement = { groupKey: string; move: Move };

export function getWordGroups(analysis: DictionaryAnalysis): WordGroupSummary[] {
  if (analysis.groups.length > 0) return analysis.groups;
  return analysis.suggestions.map((move) => ({
    id: move.word,
    word: move.word,
    bestMove: move,
    placementCount: 1,
  }));
}

export function groupKey(dictionary: string, group: WordGroupSummary): string {
  return `${dictionary}:${group.id}`;
}

export function moveKey(move: Move): string {
  const blanks = move.tiles.map((tile) => `${tile.row},${tile.col}:${tile.blank ? "b" : "t"}`).join(";");
  return `${move.word}-${move.row}-${move.col}-${move.direction}-${blanks}`;
}

export function filterWordGroups(
  groups: WordGroupSummary[],
  filter: TargetedMoveFilter,
): WordGroupSummary[] {
  return groups.filter((group) => filterSuggestionMoves([group.bestMove], filter).length > 0);
}

export function sortWordGroups(
  groups: WordGroupSummary[],
  state: SuggestionSortState,
): WordGroupSummary[] {
  if (state.mode === "letters") {
    return [...groups].sort((a, b) => {
      const lengthOrder = a.bestMove.wordLength - b.bestMove.wordLength;
      return (state.direction === "ascending" ? lengthOrder : -lengthOrder)
        || a.word.localeCompare(b.word);
    });
  }

  return [...groups].sort((a, b) => {
    const primary = state.mode === "points"
      ? a.bestMove.score - b.bestMove.score
      : a.word.localeCompare(b.word);
    const direction = state.direction === "ascending" ? 1 : -1;
    return primary * direction || a.bestMove.row - b.bestMove.row || a.bestMove.col - b.bestMove.col;
  });
}

export function sortPlacementMoves(moves: Move[], state: SuggestionSortState): Move[] {
  return [...moves].sort((a, b) => {
    const primary = state.mode === "points"
      ? a.score - b.score
      : state.mode === "alphabetical"
        ? a.word.localeCompare(b.word)
        : a.row - b.row || a.col - b.col;
    const direction = state.direction === "ascending" ? 1 : -1;
    return primary * direction || a.row - b.row || a.col - b.col || (a.direction === "horizontal" ? -1 : 1);
  });
}
