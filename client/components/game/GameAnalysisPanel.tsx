import { useEffect, useMemo, useRef, useState } from "react";
import type { AnalyzeResponse, BoardTileInput, Move } from "@shared/api";
import AnalysisSuggestions, {
  getAnalysisComparisons,
} from "@/components/analyzer/AnalysisSuggestions";
import DictionaryWarningDialog from "@/components/DictionaryWarningDialog";
import RackInputTiles from "@/components/RackInputTiles";
import RackTileRow from "@/components/RackTileRow";
import { Button } from "@/components/ui/button";
import { AnalysisRequestError, requestAnalysis } from "@/lib/analyze-api";
import { loadWordPlacements } from "@/lib/analyzer-analysis";
import { normalizeRack } from "@/lib/rack";
import type { TargetedMoveFilter } from "@/lib/suggestion-filtering";
import type { BoardTile } from "@/lib/game-data";

type Props = {
  board: Record<string, BoardTile>;
  rack: string;
  turnKey: string;
  onMoveSelected?: (move: Move | null) => void;
};

function boardToAnalysisInput(
  board: Record<string, BoardTile>,
): BoardTileInput[] {
  return Object.entries(board).map(([key, tile]) => {
    const [row, col] = key.split(",").map(Number);
    return {
      row,
      col,
      letter: tile.letter.toUpperCase(),
      ...(tile.wildcard ? { blank: true } : {}),
    };
  });
}

function dictionaryMismatch(issues: string[]): boolean {
  return (
    issues.length > 0 &&
    issues.every((issue) =>
      issue.includes("on the board is not in the word list."),
    )
  );
}

export default function GameAnalysisPanel({
  board,
  rack,
  turnKey,
  onMoveSelected,
}: Props) {
  const [rackInput, setRackInput] = useState(normalizeRack(rack));
  const [data, setData] = useState<AnalyzeResponse | null>(null);
  const [selected, setSelected] = useState<Move | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [liveUpdates, setLiveUpdates] = useState(true);
  const [error, setError] = useState("");
  const [dictionaryIssues, setDictionaryIssues] = useState<string[]>([]);
  const requestId = useRef(0);
  const lastAnalyzedRack = useRef("");
  const onMoveSelectedRef = useRef(onMoveSelected);

  useEffect(() => {
    onMoveSelectedRef.current = onMoveSelected;
  }, [onMoveSelected]);

  const analyses = useMemo(
    () => (data ? getAnalysisComparisons(data) : []),
    [data],
  );
  const currentRack =
    selected?.leftoverRack ?? data?.rack ?? rackInput.split("");
  useEffect(() => {
    const nextRack = normalizeRack(rack);
    setRackInput(nextRack);
    setData(null);
    setSelected(null);
    setError("");
    setDictionaryIssues([]);
    lastAnalyzedRack.current = "";
    onMoveSelectedRef.current?.(null);
  }, [rack, turnKey]);

  async function runAnalysis(
    requestedRack = rackInput,
    allowInvalidBoardWords = false,
  ): Promise<void> {
    const normalizedRack = normalizeRack(requestedRack);
    const rackLetters = normalizedRack.split("");
    if (!rackLetters.length) {
      setError("Enter your current rack before analyzing.");
      return;
    }

    const currentRequestId = ++requestId.current;
    setAnalyzing(true);
    setError("");
    if (!allowInvalidBoardWords) setDictionaryIssues([]);

    try {
      const result = await requestAnalysis({
        board: boardToAnalysisInput(board),
        rack: rackLetters,
        dictionaries: ["CSW2024", "NWL2023"],
        limitPerWordLength: 5,
        allowInvalidBoardWords,
      });
      if (currentRequestId !== requestId.current) return;
      setRackInput(normalizedRack);
      lastAnalyzedRack.current = normalizedRack;
      setData(result);
    } catch (reason) {
      if (currentRequestId !== requestId.current) return;
      const issues =
        reason instanceof AnalysisRequestError ? reason.issues : [];
      if (dictionaryMismatch(issues) && !allowInvalidBoardWords) {
        setError(
          "Some existing board words are not recognized by the selected dictionaries.",
        );
        setDictionaryIssues(issues);
      } else {
        setDictionaryIssues([]);
        setError(reason instanceof Error ? reason.message : "Analysis failed.");
      }
    } finally {
      if (currentRequestId === requestId.current) setAnalyzing(false);
    }
  }

  useEffect(() => {
    if (!liveUpdates || !data || analyzing) return;
    const normalizedRack = normalizeRack(rackInput);
    if (!normalizedRack || normalizedRack === lastAnalyzedRack.current) return;
    const timeout = window.setTimeout(() => {
      void runAnalysis(normalizedRack);
    }, 450);
    return () => window.clearTimeout(timeout);
  }, [analyzing, data, liveUpdates, rackInput]);

  useEffect(() => {
    const next = data?.recommendation ?? null;
    setSelected(next);
    onMoveSelectedRef.current?.(next);
  }, [data]);

  function clearAnalysis(): void {
    setData(null);
    setSelected(null);
    setError("");
    setDictionaryIssues([]);
    lastAnalyzedRack.current = "";
    onMoveSelectedRef.current?.(null);
  }

  function selectMove(move: Move): void {
    setSelected(move);
    onMoveSelectedRef.current?.(move);
  }

  return (
    <section className="mt-4 space-y-4 rounded-2xl border border-primary/20 bg-primary/5 p-3 shadow-sm sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Turn analyzer
          </p>
          <h2 className="mt-1 text-lg font-bold">Best moves for this turn</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Uses the saved board and a temporary analysis rack. Rack edits do
            not change the game.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <input
            type="checkbox"
            checked={liveUpdates}
            onChange={(event) => setLiveUpdates(event.target.checked)}
          />
          Live rack updates
        </label>
      </div>

      <div className="grid gap-3 rounded-xl border border-primary/15 bg-background/80 p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <label className="block text-xs font-semibold text-muted-foreground">
            Analysis rack
            <RackInputTiles
              value={rackInput}
              onChange={(value) => {
                setRackInput(value);
                setError("");
              }}
              className="mt-1 h-10"
            />
          </label>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {selected ? "Rack after preview" : "Current rack"}
          </p>
          <RackTileRow
            value={currentRack.join("")}
            readOnly
            ariaLabel={`Current rack after preview: ${currentRack.join(" ")}`}
            className="mt-1"
          />
        </div>
        <div className="flex gap-2 sm:flex-col">
          <Button
            type="button"
            onClick={() => void runAnalysis()}
            disabled={analyzing}
            className="h-10 flex-1 sm:min-w-32"
          >
            {analyzing ? "Analyzing…" : "Analyze"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRackInput(normalizeRack(rack));
              setError("");
            }}
            disabled={analyzing}
            className="h-10 flex-1 sm:min-w-32"
          >
            Reset rack
          </Button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="break-words rounded-lg bg-rose-50 p-3 text-sm font-semibold leading-5 text-rose-700"
        >
          {error}
        </p>
      )}

      {data?.recommendation && (
        <div className="rounded-xl border border-primary/20 bg-background p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
              Best move
            </span>
            <strong className="text-lg">{data.recommendation.word}</strong>
            <span className="font-bold text-primary">
              {data.recommendation.score} points
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {data.recommendation.explanation}
          </p>
          {selected && selected.word !== data.recommendation.word && (
            <p className="mt-2 text-xs font-semibold text-primary">
              Previewing {selected.word} on the board.
            </p>
          )}
        </div>
      )}

      {data ? (
        <div className="rounded-xl border border-border bg-card p-3">
          <AnalysisSuggestions
            data={data}
            onSelect={selectMove}
            onLoadPlacements={(dictionary, word) => {
              const analysis = analyses.find((item) => item.dictionary === dictionary);
              return analysis ? loadWordPlacements(data, analysis, word) : Promise.resolve([]);
            }}
            onFilterGroups={(filter: TargetedMoveFilter) =>
              requestAnalysis({
                board: boardToAnalysisInput(board),
                rack: data.rack,
                dictionaries: analyses.map((analysis) => analysis.dictionary),
                limitPerWordLength: 5,
                allowInvalidBoardWords: analyses.some(
                  (analysis) => (analysis.warnings?.length ?? 0) > 0,
                ),
                filter,
              }).then((result) => getAnalysisComparisons(result))
            }
          />
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-primary/20 bg-background/70 p-4 text-sm text-muted-foreground">
          Analyze the current turn to see ranked moves, filters, and the full
          move table.
        </p>
      )}

      {data && (
        <Button
          type="button"
          variant="outline"
          onClick={clearAnalysis}
          disabled={analyzing}
          className="h-9 w-full"
        >
          Clear analysis
        </Button>
      )}

      <DictionaryWarningDialog
        open={dictionaryIssues.length > 0}
        issues={dictionaryIssues}
        title="Continue with dictionary warning?"
        description="The current board contains words missing from one or more selected dictionaries. Analysis may miss dictionary-specific words."
        continueLabel={analyzing ? "Analyzing…" : "Analyze anyway"}
        onOpenChange={(open) => {
          if (!open && !analyzing) setDictionaryIssues([]);
        }}
        onContinue={() => {
          if (!analyzing) {
            setDictionaryIssues([]);
            void runAnalysis(rackInput, true);
          }
        }}
      />
    </section>
  );
}
