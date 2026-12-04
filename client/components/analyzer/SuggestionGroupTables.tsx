import { Fragment } from "react";
import type { DictionaryAnalysis, Move, WordGroupSummary } from "@shared/api";
import { formatCoordinate } from "@shared/coordinates";
import UsedTiles from "@/components/analyzer/UsedTiles";
import { filterSuggestionMoves, type TargetedMoveFilter } from "@/lib/suggestion-filtering";
import { moveKey, sortPlacementMoves } from "@/lib/suggestion-groups";
import type { SuggestionSortState } from "@/lib/suggestion-sorting";
import goldBadge from "@/assets/rank-badges/rank-gold.svg";
import silverBadge from "@/assets/rank-badges/rank-silver.svg";
import threeBadge from "@/assets/rank-badges/rank-three.svg";

export type PreparedAnalysis = {
  analysis: DictionaryAnalysis;
  groups: WordGroupSummary[];
  ranks: Map<string, number>;
};

type Props = {
  preparedAnalyses: PreparedAnalysis[];
  childScoreFilter: boolean;
  childFilter: TargetedMoveFilter | null;
  parentSortState: SuggestionSortState;
  childSortState: SuggestionSortState;
  expandedKey: string | null;
  placements: Record<string, Move[]>;
  loadingKey: string | null;
  detailError: string;
  wordDictionaries: Map<string, number>;
  onSelect?: (move: Move) => void;
  onToggleGroup: (analysis: DictionaryAnalysis, group: WordGroupSummary) => void;
};

function hooks(move: Move): string {
  return move.hooks.length
    ? move.hooks.map((hook) => `${hook.letter} (${formatCoordinate(hook.row, hook.col)})`).join(", ")
    : "—";
}

function rankRowClass(rank: number): string {
  if (rank === 1) return "border-l-4 border-l-amber-400 bg-amber-50/80";
  if (rank === 2) return "border-l-4 border-l-slate-400 bg-slate-50/80";
  if (rank === 3) return "border-l-4 border-l-orange-400 bg-orange-50/80";
  if (rank <= 5) return "border-l-4 border-l-violet-300 bg-violet-50/50";
  if (rank <= 7) return "border-l-4 border-l-sky-300 bg-sky-50/50";
  if (rank <= 10) return "border-l-4 border-l-emerald-300 bg-emerald-50/50";
  return "";
}

function rankBadge(rank: number): string | null {
  if (rank === 1) return goldBadge;
  if (rank === 2) return silverBadge;
  if (rank === 3) return threeBadge;
  return null;
}

function groupSections(
  groups: WordGroupSummary[],
  state: SuggestionSortState,
): Array<[number, WordGroupSummary[]]> {
  if (state.mode !== "letters") return groups.length ? [[0, groups]] : [];
  const sections = new Map<number, WordGroupSummary[]>();
  groups.forEach((group) => {
    const section = sections.get(group.bestMove.wordLength);
    if (section) section.push(group);
    else sections.set(group.bestMove.wordLength, [group]);
  });
  return [...sections.entries()].sort(([a], [b]) => state.direction === "ascending" ? a - b : b - a);
}

function childRows(
  rawPlacements: Move[],
  filter: TargetedMoveFilter | null,
  scoreFilter: boolean,
  sortState: SuggestionSortState,
): Move[] {
  const filtered = filter ? filterSuggestionMoves(rawPlacements, filter) : rawPlacements;
  const scored = scoreFilter ? filtered.filter((move) => move.score >= 30) : filtered;
  return sortPlacementMoves(scored, sortState);
}

export default function SuggestionGroupTables({
  preparedAnalyses,
  childScoreFilter,
  childFilter,
  parentSortState,
  childSortState,
  expandedKey,
  placements,
  loadingKey,
  detailError,
  wordDictionaries,
  onSelect,
  onToggleGroup,
}: Props) {
  return (
    <div className="space-y-4">
      {preparedAnalyses.map(({ analysis, groups, ranks }) => (
        <section key={analysis.dictionary} className="overflow-hidden rounded-xl border border-border">
          <div className="border-b border-border bg-muted/40 px-3 py-2 text-sm font-bold">
            {analysis.dictionary}
          </div>
          {!groups.length && (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              No words match the current filters.
            </p>
          )}
          {groupSections(groups, parentSortState).map(([length, sectionGroups]) => (
            <div key={`${analysis.dictionary}-${length}`} className="min-w-0 border-b border-border last:border-b-0">
              <h3 className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {parentSortState.mode === "points"
                  ? "Words · points"
                  : parentSortState.mode === "alphabetical"
                    ? "Words · alphabetical"
                    : `${length} letters`}
              </h3>
              <div className="w-full min-w-0 overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="text-xs text-muted-foreground">
                    <tr>
                      <th className="w-12 whitespace-nowrap px-2 py-2 sm:px-3">Rank</th>
                      <th className="w-32 whitespace-nowrap px-2 py-2 sm:px-3">Word</th>
                      <th className="w-20 whitespace-nowrap px-2 py-2 sm:px-3">Points</th>
                      <th className="w-40 whitespace-nowrap px-2 py-2 sm:px-3">Best placement</th>
                      <th className="w-20 whitespace-nowrap px-2 py-2 sm:px-3">Placements</th>
                      <th className="w-20 whitespace-nowrap px-2 py-2 sm:px-3">Expand</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sectionGroups.map((group) => {
                      const key = `${analysis.dictionary}:${group.id}`;
                      const rank = ranks.get(group.id) ?? 0;
                      const badge = rankBadge(rank);
                      const isExpanded = expandedKey === key;
                      const rawPlacements = placements[key] ?? [];
                      const rows = isExpanded
                        ? childRows(rawPlacements, childFilter, childScoreFilter, childSortState)
                        : [];
                      return (
                        <Fragment key={key}>
                          <tr
                            onClick={() => onSelect?.(group.bestMove)}
                            className={`cursor-pointer border-t border-border transition-colors hover:bg-primary/5 ${rankRowClass(rank)}`}
                          >
                            <td className="px-2 py-2 font-semibold sm:px-3">
                              {badge ? <img src={badge} alt={`Rank ${rank}`} className="h-7 w-7" /> : rank}
                            </td>
                            <td className="break-words px-2 py-2 font-bold sm:px-3">
                              {group.word}
                              {(wordDictionaries.get(group.word) ?? 0) < preparedAnalyses.length && (
                                <span className="mt-1 block w-fit rounded bg-amber-100 px-1.5 py-0.5 text-[10px] leading-tight text-amber-800">
                                  {analysis.dictionary} only
                                </span>
                              )}
                            </td>
                            <td className="px-2 py-2 font-bold text-primary sm:px-3">
                              {group.bestMove.score}
                            </td>
                            <td className="px-2 py-2 sm:px-3">
                              {formatCoordinate(group.bestMove.row, group.bestMove.col)} {group.bestMove.direction === "horizontal" ? "Across" : "Down"}
                            </td>
                            <td className="px-2 py-2 sm:px-3">{group.placementCount}</td>
                            <td className="px-2 py-2 sm:px-3">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-label={`${isExpanded ? "Collapse" : "Expand"} placements for ${group.word}`}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onToggleGroup(analysis, group);
                                }}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 text-lg font-bold text-primary"
                              >
                                {loadingKey === key ? "…" : isExpanded ? "−" : "+"}
                              </button>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr key={`${key}-detail`} className="border-t border-primary/20 bg-primary/[0.03]">
                              <td colSpan={6} className="p-3 sm:p-4">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-primary">All placements</p>
                                    <p className="mt-1 text-xs text-muted-foreground">{group.word} · unranked detail</p>
                                  </div>
                                  <span className="text-xs font-semibold text-muted-foreground">{rows.length} shown</span>
                                </div>
                                {detailError && loadingKey === null && (
                                  <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                                    {detailError}
                                  </p>
                                )}
                                {loadingKey === key && (
                                  <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                                    Loading placements…
                                  </p>
                                )}
                                {!loadingKey && !rows.length && (
                                  <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                                    No placements match the active child filters.
                                  </p>
                                )}
                                {rows.length > 0 && (
                                  <div className="overflow-x-auto">
                                    <table className="w-full min-w-[620px] text-left text-sm">
                                      <thead className="text-xs text-muted-foreground">
                                        <tr>
                                          <th className="px-2 py-2">Points</th>
                                          <th className="px-2 py-2">Direction</th>
                                          <th className="px-2 py-2">Location</th>
                                          <th className="px-2 py-2">Used tiles</th>
                                          <th className="px-2 py-2">Hooks</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {rows.map((move) => (
                                          <tr
                                            key={moveKey(move)}
                                            onClick={() => onSelect?.(move)}
                                            className="cursor-pointer border-t border-border hover:bg-primary/5"
                                          >
                                            <td className="px-2 py-2 font-bold text-primary">{move.score}</td>
                                            <td className="px-2 py-2">{move.direction === "horizontal" ? "Across" : "Down"}</td>
                                            <td className="px-2 py-2">{formatCoordinate(move.row, move.col)}</td>
                                            <td className="px-2 py-2"><UsedTiles tiles={move.tiles} /></td>
                                            <td className="px-2 py-2">{hooks(move)}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
