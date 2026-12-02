import { useEffect, useMemo, useState } from "react";
import type { DictionaryAnalysis, Move } from "@shared/api";
import { formatCoordinate } from "@shared/coordinates";
import UsedTiles from "@/components/analyzer/UsedTiles";
import { filterMovesByMinimumScore, filterSuggestionMoves, type TargetedMoveFilter } from "@/lib/suggestion-filtering";
import goldBadge from "@/assets/rank-badges/rank-gold.svg";
import silverBadge from "@/assets/rank-badges/rank-silver.svg";
import threeBadge from "@/assets/rank-badges/rank-three.svg";
import { nextSuggestionSortState, sortSuggestionMoves, type SuggestionSortMode, type SuggestionSortState } from "@/lib/suggestion-sorting";
import { markAnalyzer } from "@/lib/analyzer-performance";

type Props = { analyses: DictionaryAnalysis[]; onSelect?: (move: Move) => void; onExpand?: () => void; expanding?: boolean };
type PreparedSection = { length: number; moves: Move[] };
type PreparedAnalysis = { analysis: DictionaryAnalysis; ranks: Map<string, number>; sections: PreparedSection[] };
const MAX_RENDERED_ROWS_PER_DICTIONARY = 200;

function hooks(move: Move): string {
  return move.hooks.length ? move.hooks.map((hook) => `${hook.letter} (${formatCoordinate(hook.row, hook.col)})`).join(", ") : "—";
}

function groups(moves: Move[], direction: SuggestionSortState["direction"]): Array<[number, Move[]]> {
  const grouped = new Map<number, Move[]>();
  moves.forEach((move) => {
    const group = grouped.get(move.wordLength);
    if (group) group.push(move);
    else grouped.set(move.wordLength, [move]);
  });
  return [...grouped.entries()].sort(([a], [b]) => direction === "ascending" ? a - b : b - a);
}

function moveKey(move: Move): string {
  return `${move.word}-${move.row}-${move.col}-${move.direction}`;
}

function globalRanks(moves: Move[]): Map<string, number> {
  // Preserve the engine's canonical full-result order while assigning one rank sequence across every length group.
  return new Map(moves.map((move, index) => [moveKey(move), index + 1]));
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

function describeTargetFilter(filter: TargetedMoveFilter): string {
  if (filter.letter && filter.coordinate) return `${filter.letter} at ${filter.coordinate}`;
  if (filter.letter) return `Letter ${filter.letter}`;
  return `Target ${filter.coordinate}`;
}

export default function SuggestionList({ analyses, onSelect, onExpand, expanding = false }: Props) {
  const [scoreFilter, setScoreFilter] = useState(false);
  const [letterFilter, setLetterFilter] = useState("");
  const [coordinateFilter, setCoordinateFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<TargetedMoveFilter | null>(null);
  const [filterError, setFilterError] = useState("");
  const [sortState, setSortState] = useState<SuggestionSortState>({ mode: "letters", direction: "descending" });
  const [showAllLoadedRows, setShowAllLoadedRows] = useState(false);
  const sortButtons: Array<[SuggestionSortMode, string]> = [["letters", "Letters"], ["points", "Points"], ["alphabetical", "Alphabetical"]];

  const wordDictionaries = useMemo(() => {
    const result = new Map<string, number>();
    analyses.forEach((analysis) => new Set(analysis.suggestions.map((move) => move.word)).forEach((word) => result.set(word, (result.get(word) ?? 0) + 1)));
    return result;
  }, [analyses]);

  const hasMore = useMemo(() => analyses.some((analysis) => Object.keys(analysis.suggestionCountsByLength).some((length) => {
    const loadedMoves = analysis.suggestions.filter((move) => move.wordLength === Number(length));
    const loaded = scoreFilter ? filterMovesByMinimumScore(loadedMoves).length : loadedMoves.length;
    const available = scoreFilter
      ? analysis.suggestionCountsByLengthAtLeast30?.[length] ?? 0
      : analysis.suggestionCountsByLength[length] ?? 0;
    return Math.min(available, 100) > loaded;
  })), [analyses, scoreFilter]);

  const preparedAnalyses = useMemo<PreparedAnalysis[]>(() => analyses.map((analysis) => {
    const filtered = activeFilter ? filterSuggestionMoves(analysis.suggestions, activeFilter) : analysis.suggestions;
    const orderedMoves = sortSuggestionMoves(filtered, sortState);
    const ranks = globalRanks(orderedMoves);
    const rawSections = sortState.mode === "letters"
      ? groups(orderedMoves, sortState.direction)
      : orderedMoves.length ? [[0, orderedMoves] as [number, Move[]]] : [];
    return {
      analysis,
      ranks,
      sections: rawSections
        .map(([length, moves]) => ({
          length,
          moves: scoreFilter ? filterMovesByMinimumScore(moves) : moves,
        }))
        .filter((section) => section.moves.length > 0),
    };
  }), [analyses, activeFilter, scoreFilter, sortState]);

  useEffect(() => {
    setShowAllLoadedRows(false);
    markAnalyzer("result-model-ready");
  }, [analyses]);

  const renderedAnalyses = useMemo<PreparedAnalysis[]>(() => {
    if (showAllLoadedRows) return preparedAnalyses;
    return preparedAnalyses.map(({ analysis, ranks, sections }) => {
      let remaining = MAX_RENDERED_ROWS_PER_DICTIONARY;
      return {
        analysis,
        ranks,
        sections: sections
          .map((section) => {
            const moves = section.moves.slice(0, remaining);
            remaining = Math.max(0, remaining - moves.length);
            return { ...section, moves };
          })
          .filter((section) => section.moves.length > 0),
      };
    });
  }, [preparedAnalyses, showAllLoadedRows]);

  const hiddenRowCount = useMemo(() => preparedAnalyses.reduce((total, { sections }) => {
    const loaded = sections.reduce((count, section) => count + section.moves.length, 0);
    return total + Math.max(0, loaded - MAX_RENDERED_ROWS_PER_DICTIONARY);
  }, 0), [preparedAnalyses]);

  function applyTargetFilter() {
    const letter = letterFilter.trim().toUpperCase();
    const coordinate = coordinateFilter.trim().toUpperCase();
    if (!letter && !coordinate) {
      setFilterError("Enter a letter, a target square, or both.");
      return;
    }
    if (letter && !/^[A-Z]$/.test(letter)) {
      setFilterError("Letter must be one A–Z character.");
      return;
    }
    if (coordinate && !/^[A-O](1[0-5]|[1-9])$/.test(coordinate)) {
      setFilterError("Target must be a square such as F6.");
      return;
    }
    setActiveFilter({ ...(letter ? { letter } : {}), ...(coordinate ? { coordinate } : {}) });
    setFilterError("");
  }

  function clearTargetFilter() {
    setActiveFilter(null);
    setLetterFilter("");
    setCoordinateFilter("");
    setFilterError("");
  }

  return <div className="min-w-0 space-y-5">
    <div className="flex min-w-0 flex-wrap items-center gap-3"><p className="text-sm font-semibold">Move options</p><div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1" aria-label="Sort move options"><span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Sort</span>{sortButtons.map(([mode, label]) => <button key={mode} type="button" aria-pressed={sortState.mode === mode} aria-label={`${label} sort, ${sortState.mode === mode ? sortState.direction : "default"}`} onClick={() => { markAnalyzer("sort-click"); setSortState((current) => nextSuggestionSortState(current, mode)); }} className={`rounded-md px-2 py-1 text-xs font-semibold ${sortState.mode === mode ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}>{label}{sortState.mode === mode ? (sortState.direction === "ascending" ? " ↑" : " ↓") : ""}</button>)}</div><label className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-muted-foreground"><input type="checkbox" checked={scoreFilter} onChange={(event) => setScoreFilter(event.target.checked)} /><span>30+ points</span></label></div>
    <form className="rounded-xl border border-border bg-muted/30 p-3" onSubmit={(event) => { event.preventDefault(); applyTargetFilter(); }}>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2">
        <label className="min-w-0 text-[11px] font-semibold text-muted-foreground">Letter<input value={letterFilter} maxLength={1} onChange={(event) => setLetterFilter(event.target.value.toUpperCase())} placeholder="P" aria-label="Letter at target square" className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-bold uppercase" /></label>
        <label className="min-w-0 text-[11px] font-semibold text-muted-foreground">Target<input value={coordinateFilter} maxLength={3} onChange={(event) => setCoordinateFilter(event.target.value.toUpperCase())} placeholder="F6" aria-label="Target square" className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-bold uppercase" /></label>
        <button type="submit" className="h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground">Filter</button>
      </div>
      {activeFilter && <div className="mt-2 flex items-center justify-between rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"><span>{describeTargetFilter(activeFilter)}</span><button type="button" onClick={clearTargetFilter} className="rounded px-1 text-base leading-none" aria-label="Clear target filter">×</button></div>}
      {filterError && <p className="mt-2 text-xs font-semibold text-destructive" role="alert">{filterError}</p>}
    </form>
    {renderedAnalyses.map(({ analysis, ranks, sections }) => <section key={analysis.dictionary} className="overflow-hidden rounded-xl border border-border">
      <div className="border-b border-border bg-muted/40 px-3 py-2 text-sm font-bold">{analysis.dictionary}</div>
      {!sections.length && <p className="px-3 py-4 text-sm text-muted-foreground">{scoreFilter ? activeFilter ? `No moves match ${describeTargetFilter(activeFilter)} with 30+ points.` : "No moves score 30+ points." : activeFilter ? `No moves match ${describeTargetFilter(activeFilter)}.` : "No moves match the current filter."}</p>}
      {sections.map(({ length, moves }) => {
        const heading = sortState.mode === "points" ? `All moves · ${sortState.direction === "ascending" ? "lowest" : "highest"} points` : sortState.mode === "alphabetical" ? `All moves · ${sortState.direction === "ascending" ? "A to Z" : "Z to A"}` : `${length} letters`;
        return <div key={`${analysis.dictionary}-${length}`} className="min-w-0 border-b border-border last:border-b-0"><h3 className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{heading}</h3><div className="w-full min-w-0 overflow-x-auto"><table className="w-full min-w-0 table-fixed text-left text-sm sm:min-w-[520px] md:min-w-[624px] lg:min-w-[736px]"><thead className="text-xs text-muted-foreground"><tr><th className="w-12 whitespace-nowrap px-2 py-2 sm:px-3">Rank</th><th className="hidden w-16 whitespace-nowrap px-3 py-2 sm:table-cell">Letters</th><th className="w-28 whitespace-nowrap px-2 py-2 sm:px-3">Move</th><th className="w-16 whitespace-nowrap px-2 py-2 sm:px-3">Points</th><th className="w-32 whitespace-nowrap px-2 py-2 sm:w-40 sm:px-3">Used tiles</th><th className="hidden w-24 whitespace-nowrap px-3 py-2 md:table-cell">Direction</th><th className="hidden w-28 whitespace-nowrap px-3 py-2 lg:table-cell">Hooks</th><th className="hidden w-20 whitespace-nowrap px-3 py-2 sm:table-cell">Location</th></tr></thead><tbody>{moves.map((move, index) => { const rank = ranks.get(moveKey(move)) ?? index + 1; const badge = rankBadge(rank); return <tr key={moveKey(move)} onClick={() => { markAnalyzer("move-selected"); onSelect?.(move); }} className={`cursor-pointer border-t border-border transition-colors hover:bg-primary/5 ${rankRowClass(rank)}`}><td className="px-2 py-2 font-semibold sm:px-3">{badge ? <img src={badge} alt={`Rank ${rank}`} className="h-7 w-7" /> : rank}</td><td className="hidden px-3 py-2 sm:table-cell">{move.wordLength}</td><td className="break-words px-2 py-2 font-bold sm:px-3 md:whitespace-nowrap md:break-normal">{move.word}{(wordDictionaries.get(move.word) ?? 0) < analyses.length && <span className="mt-1 block w-fit max-w-full whitespace-normal break-words rounded bg-amber-100 px-1.5 py-0.5 text-[10px] leading-tight text-amber-800">{analysis.dictionary} only</span>}<span className="block text-[10px] font-normal text-muted-foreground sm:hidden">{move.direction === "horizontal" ? "Across" : "Down"} · {formatCoordinate(move.row, move.col)}</span></td><td className="px-2 py-2 font-bold text-primary sm:px-3">{move.score}</td><td className="px-2 py-2 sm:px-3"><UsedTiles tiles={move.tiles} /></td><td className="hidden whitespace-nowrap px-3 py-2 capitalize md:table-cell">{move.direction === "horizontal" ? "Across" : "Down"}</td><td className="hidden whitespace-nowrap px-3 py-2 lg:table-cell">{hooks(move)}</td><td className="hidden whitespace-nowrap px-3 py-2 sm:table-cell">{formatCoordinate(move.row, move.col)}</td></tr>; })}</tbody></table></div></div>;
      })}
    </section>)}
    {hiddenRowCount > 0 && !showAllLoadedRows && <button type="button" onClick={() => setShowAllLoadedRows(true)} className="w-full rounded-lg border border-border px-3 py-2 text-sm font-semibold text-muted-foreground">Show {hiddenRowCount} more loaded moves</button>}
    <button type="button" onClick={onExpand} disabled={expanding || !hasMore} className="w-full rounded-lg border border-primary/30 px-3 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-60">{expanding ? "Loading more…" : hasMore ? "Show more moves" : "No more moves"}</button>
  </div>;
}
