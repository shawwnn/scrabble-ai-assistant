import { useMemo, useState } from "react";
import type { DictionaryAnalysis, Move } from "@shared/api";
import { formatCoordinate } from "@shared/coordinates";

type Props = { analyses: DictionaryAnalysis[]; onSelect?: (move: Move) => void; onExpand?: () => void; expanding?: boolean };

function hooks(move: Move): string {
  return move.hooks.length ? move.hooks.map((hook) => `${hook.letter} (${formatCoordinate(hook.row, hook.col)})`).join(", ") : "—";
}

function groups(moves: Move[]): Array<[number, Move[]]> {
  const grouped = new Map<number, Move[]>();
  moves.forEach((move) => grouped.set(move.wordLength, [...(grouped.get(move.wordLength) ?? []), move]));
  return [...grouped.entries()].sort(([a], [b]) => b - a);
}

export default function SuggestionList({ analyses, onSelect, onExpand, expanding = false }: Props) {
  const [scoreFilter, setScoreFilter] = useState(false);
  const wordDictionaries = useMemo(() => {
    const result = new Map<string, number>();
    analyses.forEach((analysis) => new Set(analysis.suggestions.map((move) => move.word)).forEach((word) => result.set(word, (result.get(word) ?? 0) + 1)));
    return result;
  }, [analyses]);
  const hasMore = analyses.some((analysis) => Object.keys(analysis.suggestionCountsByLength).some((length) => {
    const loaded = analysis.suggestions.filter((move) => move.wordLength === Number(length) && (!scoreFilter || move.score >= 30)).length;
    const available = scoreFilter
      ? analysis.suggestionCountsByLengthAtLeast30?.[length] ?? 0
      : analysis.suggestionCountsByLength[length] ?? 0;
    return Math.min(available, 100) > loaded;
  }));
  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2"><p className="text-sm font-semibold">Move options</p><label className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-muted-foreground"><input type="checkbox" checked={scoreFilter} onChange={(event) => setScoreFilter(event.target.checked)} /><span>30+ points</span></label></div>
    {analyses.map((analysis) => <section key={analysis.dictionary} className="overflow-hidden rounded-xl border border-border">
      <div className="border-b border-border bg-muted/40 px-3 py-2 text-sm font-bold">{analysis.dictionary}</div>
      {groups(analysis.suggestions).map(([length, moves]) => {
        const visible = scoreFilter ? moves.filter((move) => move.score >= 30) : moves;
        return <div key={`${analysis.dictionary}-${length}`} className="min-w-0 border-b border-border last:border-b-0"><h3 className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{length} letters</h3><div className="min-w-0 max-w-full overflow-x-auto"><table className="w-full min-w-[360px] table-fixed text-left text-sm"><thead className="text-xs text-muted-foreground"><tr><th className="w-12 whitespace-nowrap px-2 py-2 sm:px-3">Rank</th><th className="hidden w-16 whitespace-nowrap px-3 py-2 sm:table-cell">Letters</th><th className="w-28 whitespace-nowrap px-2 py-2 sm:px-3">Move</th><th className="w-16 whitespace-nowrap px-2 py-2 sm:px-3">Points</th><th className="hidden w-24 whitespace-nowrap px-3 py-2 md:table-cell">Direction</th><th className="hidden w-28 whitespace-nowrap px-3 py-2 lg:table-cell">Hooks</th><th className="hidden w-20 whitespace-nowrap px-3 py-2 sm:table-cell">Location</th></tr></thead><tbody>{visible.map((move, index) => <tr key={`${move.word}-${move.row}-${move.col}-${move.direction}`} onClick={() => onSelect?.(move)} className="cursor-pointer border-t border-border hover:bg-primary/5"><td className="px-2 py-2 font-semibold sm:px-3">{index + 1}</td><td className="hidden px-3 py-2 sm:table-cell">{move.wordLength}</td><td className="break-words px-2 py-2 font-bold sm:px-3 md:whitespace-nowrap md:break-normal">{move.word}{(wordDictionaries.get(move.word) ?? 0) < analyses.length && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">{analysis.dictionary} only</span>}<span className="block text-[10px] font-normal text-muted-foreground sm:hidden">{move.direction === "horizontal" ? "Across" : "Down"} · {formatCoordinate(move.row, move.col)}</span></td><td className="px-2 py-2 font-bold text-primary sm:px-3">{move.score}</td><td className="hidden whitespace-nowrap px-3 py-2 capitalize md:table-cell">{move.direction === "horizontal" ? "Across" : "Down"}</td><td className="hidden whitespace-nowrap px-3 py-2 lg:table-cell">{hooks(move)}</td><td className="hidden whitespace-nowrap px-3 py-2 sm:table-cell">{formatCoordinate(move.row, move.col)}</td></tr>)}</tbody></table></div></div>;
      })}
    </section>)}
    <button type="button" onClick={onExpand} disabled={expanding || !hasMore} className="w-full rounded-lg border border-primary/30 px-3 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-60">{expanding ? "Loading more…" : hasMore ? "Show more moves" : "No more moves"}</button>
  </div>;
}
