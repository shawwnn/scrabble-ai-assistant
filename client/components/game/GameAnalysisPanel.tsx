import { useEffect, useMemo, useRef, useState } from "react";
import type {
  AnalyzeResponse,
  BoardTileInput,
  Move,
  MoveRecommendation,
} from "@shared/api";
import AnalysisSuggestions, {
  getAnalysisComparisons,
} from "@/components/analyzer/AnalysisSuggestions";
import DictionaryWarningDialog from "@/components/DictionaryWarningDialog";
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
  onResultsChange?: (hasResults: boolean) => void;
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
  onResultsChange,
}: Props) {
  const [data, setData] = useState<AnalyzeResponse | null>(null);
  const [selected, setSelected] = useState<Move | null>(null);
  const [filteredRecommendation, setFilteredRecommendation] = useState<
    MoveRecommendation | null | undefined
  >(undefined);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [dictionaryIssues, setDictionaryIssues] = useState<string[]>([]);
  const requestId = useRef(0);
  const onMoveSelectedRef = useRef(onMoveSelected);

  useEffect(() => {
    onMoveSelectedRef.current = onMoveSelected;
  }, [onMoveSelected]);

  const analyses = useMemo(
    () => (data ? getAnalysisComparisons(data) : []),
    [data],
  );
  const currentRackLetters = normalizeRack(rack);
  useEffect(() => {
    setData(null);
    setSelected(null);
    setFilteredRecommendation(undefined);
    setError("");
    setDictionaryIssues([]);
    onResultsChange?.(false);
    onMoveSelectedRef.current?.(null);
  }, [onResultsChange, rack, turnKey]);

  useEffect(() => {
    onResultsChange?.(Boolean(data));
  }, [data, onResultsChange]);

  async function runAnalysis(allowInvalidBoardWords = false): Promise<void> {
    const normalizedRack = currentRackLetters;
    const rackLetters = normalizedRack.split("");
    if (!rackLetters.length) {
      setError("Pick the current rack from the tile bag before analyzing.");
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
    const next = data?.recommendation ?? null;
    setFilteredRecommendation(undefined);
    setSelected(next);
    onMoveSelectedRef.current?.(next);
  }, [data]);

  const displayedRecommendation =
    filteredRecommendation === undefined
      ? (data?.recommendation ?? null)
      : filteredRecommendation;

  function clearAnalysis(): void {
    setData(null);
    setSelected(null);
    setError("");
    setDictionaryIssues([]);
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
            Uses the saved board and the rack selected from the tile bag. The
            rack is read-only while reviewing an ongoing game.
          </p>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-primary/15 bg-background/80 p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Rack source
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            Uses the single rack shown below.
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {selected
              ? "Tiles previewed on the board remain included in analysis."
              : "The rack below is the only rack used for this turn."}
          </p>
          {!currentRackLetters && (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Pick the rack from the turn controls below before analyzing.
            </p>
          )}
        </div>
        <div className="flex gap-2 sm:flex-col">
          <Button
            type="button"
            onClick={() => void runAnalysis()}
            disabled={analyzing || !currentRackLetters}
            className="h-10 flex-1 sm:min-w-32"
          >
            {analyzing ? "Analyzing…" : "Analyze"}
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

      {displayedRecommendation && (
        <div className="rounded-xl border border-primary/20 bg-background p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
              Best move
            </span>
            <strong className="text-lg">{displayedRecommendation.word}</strong>
            <span className="font-bold text-primary">
              {displayedRecommendation.score} points
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {displayedRecommendation.explanation}
          </p>
          {selected && selected.word !== displayedRecommendation.word && (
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
              const analysis = analyses.find(
                (item) => item.dictionary === dictionary,
              );
              return analysis
                ? loadWordPlacements(data, analysis, word)
                : Promise.resolve([]);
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
              }).then((result) => {
                setFilteredRecommendation(result.recommendation);
                setSelected(result.recommendation);
                onMoveSelectedRef.current?.(result.recommendation);
                return getAnalysisComparisons(result);
              })
            }
            onFilterCleared={() => {
              setFilteredRecommendation(undefined);
              const next = data.recommendation ?? null;
              setSelected(next);
              onMoveSelectedRef.current?.(next);
            }}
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
            void runAnalysis(true);
          }
        }}
      />
    </section>
  );
}
