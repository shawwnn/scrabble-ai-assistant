import ProcessingSpinner from "@/components/analyzer/ProcessingSpinner";
import RackInputTiles from "@/components/RackInputTiles";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import SuggestionList from "@/components/analyzer/SuggestionList";
import AnalyzerActionButtons from "@/components/analyzer/AnalyzerActionButtons";
import { useAnalyzerSuggestions } from "@/hooks/useAnalyzerSuggestions";
import { requestAnalysis } from "@/lib/analyze-api";
import { setAnalysisResult } from "@/lib/analyzer-upload-store";
import { tilePoints } from "@shared/tiles";
import type { Move } from "@shared/api";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function AnalyzerResults() {
  const navigate = useNavigate();
  const { data, error, isLoading } = useAnalyzerSuggestions();
  const [selected, setSelected] = useState<Move | null>(null);
  const [expanding, setExpanding] = useState(false);
  const [resultsExpanded, setResultsExpanded] = useState(false);
  const [rackInput, setRackInput] = useState("");
  const [reanalyzing, setReanalyzing] = useState(false);
  const [rackError, setRackError] = useState("");
  const resultsDrawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => setSelected(data?.recommendation ?? null), [data]);
  useEffect(() => setRackInput(data?.rack.join("") ?? ""), [data]);

  useEffect(() => {
    if (!resultsExpanded) resultsDrawerRef.current?.scrollTo({ top: 0 });
  }, [resultsExpanded]);

  useEffect(() => {
    if (!data) navigate("/analyzer/manual", { replace: true });
  }, [data, navigate]);

  const board = useMemo(() => Object.fromEntries((data?.board ?? []).map((tile) => [`${tile.row},${tile.col}`, { letter: tile.letter, points: tile.blank ? 0 : tilePoints[tile.letter] ?? 0, ...(tile.blank ? { wildcard: true } : {}) }])), [data]);
  const pending = useMemo(() => Object.fromEntries((selected?.tiles ?? []).map((tile) => [
    `${tile.row},${tile.col}`,
    {
      letter: tile.letter,
      points: tile.blank ? 0 : tilePoints[tile.letter] ?? 0,
      ...(tile.blank ? { wildcard: true } : {}),
    },
  ])), [selected]);
  const dictionaryWarnings = useMemo(() => [...new Set((data?.comparisons ?? []).flatMap((analysis) => analysis.warnings ?? []))], [data]);
  const analyses = useMemo(() => data?.comparisons.length ? data.comparisons : data ? [data] : [], [data]);
  const hasSuggestions = analyses.some((analysis) => analysis.suggestions.length > 0);
  const resultsPanelClass = resultsExpanded
    ? "w-full min-w-0 rounded-2xl border border-border bg-card p-3 shadow-sm transition-[max-height,transform,box-shadow] duration-300 ease-in-out fixed inset-x-0 bottom-0 z-30 max-h-[65dvh] overflow-y-auto rounded-b-none pb-5 shadow-2xl lg:static lg:inset-auto lg:max-h-none lg:overflow-visible lg:rounded-2xl lg:pb-3 lg:shadow-sm"
    : "w-full min-w-0 rounded-2xl border border-border bg-card p-3 shadow-sm transition-[max-height,transform,box-shadow] duration-300 ease-in-out fixed inset-x-0 bottom-0 z-30 max-h-16 overflow-hidden rounded-b-none shadow-2xl lg:static lg:inset-auto lg:max-h-none lg:overflow-visible lg:rounded-2xl lg:pb-3 lg:shadow-sm";

  async function expandResults() {
    if (!data) return;
    setExpanding(true);
    try {
      const result = await requestAnalysis({ board: data.board, rack: data.rack, dictionaries: analyses.map((analysis) => analysis.dictionary), limitPerWordLength: 100, allowInvalidBoardWords: dictionaryWarnings.length > 0 });
      setAnalysisResult(result);
    } finally {
      setExpanding(false);
    }
  }

  async function reanalyzeRack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data) return;
    const rack = rackInput.split("");
    if (!rack.length) {
      setRackError("Enter at least one rack tile.");
      return;
    }
    setRackError("");
    setReanalyzing(true);
    try {
      const result = await requestAnalysis({ board: data.board, rack, dictionaries: analyses.map((analysis) => analysis.dictionary), limitPerWordLength: 5, allowInvalidBoardWords: dictionaryWarnings.length > 0 });
      setAnalysisResult(result);
      setResultsExpanded(false);
    } catch (reason) {
      setRackError(reason instanceof Error ? reason.message : "Analysis failed.");
    } finally {
      setReanalyzing(false);
    }
  }

  function clearBoard(): void {
    setAnalysisResult(null);
    navigate("/analyzer/manual", { replace: true });
  }

  return (
    <section className="min-w-0 space-y-6">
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

      {dictionaryWarnings.length > 0 && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">Dictionary warning</p>
          <p className="mt-1 leading-6">Analysis continued with board words that are missing from one or more selected dictionaries. Some valid words may not appear in the results.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">{dictionaryWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
        </div>
      )}

      {data && <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] xl:items-start">
        <div className="min-w-0 space-y-3">
          <ScrabbleBoard board={board} pending={pending} validationStatus={selected ? "valid" : "unchanged"} moveScore={selected?.score ?? 0} />
          <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
            <div className="flex min-w-0 flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current rack</p>
                <div className="mt-2 flex flex-wrap gap-1.5" aria-label={`Current rack: ${data.rack.join(" ")}`}>
                  {data.rack.map((letter, index) => <span key={`${letter}-${index}`} className="relative grid h-10 w-9 place-items-center rounded-lg border border-amber-200 bg-tile text-lg font-extrabold text-slate-800 shadow-sm"><span>{letter}</span><small className="absolute bottom-0.5 right-1 text-[9px]">{letter === "?" ? 0 : tilePoints[letter] ?? 0}</small></span>)}
                </div>
              </div>
              <form onSubmit={reanalyzeRack} className="flex w-full min-w-0 items-end gap-2 sm:w-auto sm:flex-1">
                <label className="min-w-0 flex-1 text-xs font-semibold text-muted-foreground sm:max-w-48">New rack<RackInputTiles value={rackInput} onChange={(value) => { setRackInput(value); setRackError(""); }} className="mt-1 h-9 text-sm" /></label>
                <AnalyzerActionButtons primaryLabel="Reanalyze" primaryType="submit" primaryBusy={reanalyzing} onClear={clearBoard} clearDisabled={reanalyzing} className="shrink-0" />
              </form>
            </div>
            {rackError && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{rackError}</p>}
          </div>
        </div>
        {hasSuggestions ? <div ref={resultsDrawerRef} className={resultsPanelClass}><button type="button" aria-expanded={resultsExpanded} onClick={() => setResultsExpanded((current) => !current)} className="sticky top-0 z-10 mb-2 flex min-w-0 w-full items-center justify-center gap-2 rounded-lg bg-card py-2 text-xs font-semibold text-muted-foreground lg:hidden"><span className="h-1.5 w-12 shrink-0 rounded-full bg-border" /><span className="min-w-0 text-center leading-tight">{resultsExpanded ? "Hide options" : "Show options"}</span></button><SuggestionList analyses={analyses} onSelect={(move) => { setSelected(move); setResultsExpanded(false); }} onExpand={expandResults} expanding={expanding} /></div> : <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">No legal moves were found for this rack.</p>}
      </div>}
    </section>
  );
}
