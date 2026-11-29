import ProcessingSpinner from "@/components/analyzer/ProcessingSpinner";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import SuggestionList from "@/components/analyzer/SuggestionList";
import { useAnalyzerSuggestions } from "@/hooks/useAnalyzerSuggestions";
import { requestAnalysis } from "@/lib/analyze-api";
import { setAnalysisResult } from "@/lib/analyzer-upload-store";
import { tilePoints } from "@shared/tiles";
import type { Move } from "@shared/api";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AnalyzerResults() {
  const navigate = useNavigate();
  const { data, error, isLoading } = useAnalyzerSuggestions();
  const [selected, setSelected] = useState<Move | null>(null);
  const [expanding, setExpanding] = useState(false);
  const [resultsExpanded, setResultsExpanded] = useState(false);

  useEffect(() => setSelected(data?.recommendation ?? null), [data]);

  useEffect(() => {
    if (!data) navigate("/analyzer/manual", { replace: true });
  }, [data, navigate]);

  const board = useMemo(() => Object.fromEntries((data?.board ?? []).map((tile) => [`${tile.row},${tile.col}`, { letter: tile.letter, points: tile.blank ? 0 : tilePoints[tile.letter] ?? 0, ...(tile.blank ? { wildcard: true } : {}) }])), [data]);
  const pending = useMemo(() => Object.fromEntries((selected?.tiles ?? []).map((tile) => [`${tile.row},${tile.col}`, { letter: tile.letter, points: tilePoints[tile.letter] ?? 0 }])), [selected]);

  async function expandResults() {
    if (!data) return;
    setExpanding(true);
    try {
      const result = await requestAnalysis({ board: data.board, rack: data.rack, dictionaries: data.comparisons.map((analysis) => analysis.dictionary), limitPerWordLength: 100 });
      setAnalysisResult(result);
    } finally {
      setExpanding(false);
    }
  }

  return (
    <section className="min-w-0 space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Step 3</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">Analysis results</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
          Highest-scoring legal moves found from the uploaded Scrabble board and rack.
        </p>
      </header>

      {isLoading && (
        <div className="flex justify-center py-10">
          <ProcessingSpinner />
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {error.message}
        </div>
      )}

      {data && (data.suggestions.length > 0 ? <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] xl:items-start"><div className="min-w-0 space-y-3"><ScrabbleBoard board={board} pending={pending} validationStatus={selected ? "valid" : "unchanged"} moveScore={selected?.score ?? 0} /><p className="text-sm text-muted-foreground">Rack: <strong className="tracking-[.2em]">{data.rack.join(" ")}</strong></p></div><div className={`w-full min-w-0 max-w-full overflow-x-hidden rounded-2xl border border-border bg-card p-3 shadow-sm md:max-h-none md:overflow-visible ${resultsExpanded ? "max-h-none overflow-visible" : "max-h-52 overflow-hidden"}`}><button type="button" aria-expanded={resultsExpanded} onClick={() => setResultsExpanded((current) => !current)} className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold text-muted-foreground md:hidden"><span className="h-1.5 w-12 rounded-full bg-border" /><span>{resultsExpanded ? "Hide move options" : "Show all move options"}</span></button><SuggestionList analyses={data.comparisons.length ? data.comparisons : [data]} onSelect={(move) => { setSelected(move); setResultsExpanded(false); }} onExpand={expandResults} expanding={expanding} /></div></div> : <p className="text-sm text-muted-foreground">No legal moves were found for this rack.</p>)}
    </section>
  );
}
