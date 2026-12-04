import ProcessingSpinner from "@/components/analyzer/ProcessingSpinner";
import RackInputTiles from "@/components/RackInputTiles";
import RackTileRow from "@/components/RackTileRow";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import AnalysisSuggestions, {
  getAnalysisComparisons,
  getAnalysisWarnings,
} from "@/components/analyzer/AnalysisSuggestions";
import AnalyzerActionButtons from "@/components/analyzer/AnalyzerActionButtons";
import { useAnalyzerSuggestions } from "@/hooks/useAnalyzerSuggestions";
import { requestAnalysis } from "@/lib/analyze-api";
import { loadWordPlacements } from "@/lib/analyzer-analysis";
import type { TargetedMoveFilter } from "@/lib/suggestion-filtering";
import { setAnalysisResult } from "@/lib/analyzer-upload-store";
import { useBoardEditor } from "@/hooks/useBoardEditor";
import { tilePoints } from "@shared/tiles";
import type { Move } from "@shared/api";
import { Maximize2, Minimize2, Pencil } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function AnalyzerResults() {
  const navigate = useNavigate();
  const { data, error, isLoading } = useAnalyzerSuggestions();
  const editor = useBoardEditor();
  const [selected, setSelected] = useState<Move | null>(null);
  const [boardFocused, setBoardFocused] = useState(false);
  const [boardVisible, setBoardVisible] = useState(true);
  const [rackInput, setRackInput] = useState("");
  const [reanalyzing, setReanalyzing] = useState(false);
  const [rackError, setRackError] = useState("");
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => setSelected(data?.recommendation ?? null), [data]);
  useEffect(() => setRackInput(data?.rack.join("") ?? ""), [data]);

  useEffect(() => {
    if (!data) return;
    const loadedBoard = Object.fromEntries([
      ...(data.board ?? []).map((tile) => [
        `${tile.row},${tile.col}`,
        {
          letter: tile.letter,
          points: tile.blank ? 0 : tilePoints[tile.letter] ?? 0,
          ...(tile.blank ? { wildcard: true } : {}),
        },
      ]),
      ...(selected?.tiles ?? []).map((tile) => [
        `${tile.row},${tile.col}`,
        {
          letter: tile.letter,
          points: tile.blank ? 0 : tilePoints[tile.letter] ?? 0,
          ...(tile.blank ? { wildcard: true } : {}),
        },
      ]),
    ]);
    editor.load(loadedBoard, (selected?.leftoverRack ?? data.rack).join(""));
  }, [data, selected]);

  useEffect(() => {
    if (!data) navigate("/analyzer/manual", { replace: true });
  }, [data, navigate]);

  useEffect(() => {
    if (!boardFocused) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setBoardFocused(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [boardFocused]);

  useEffect(() => {
    const boardElement = boardRef.current;
    if (!boardElement || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setBoardVisible(entry.isIntersecting && entry.intersectionRatio >= 0.15);
    }, { threshold: [0, 0.15] });
    observer.observe(boardElement);
    return () => observer.disconnect();
  }, [data]);

  const currentRack = editor.rack.split("");
  const analyses = useMemo(
    () => (data ? getAnalysisComparisons(data) : []),
    [data],
  );
  const dictionaryWarnings = useMemo(
    () => getAnalysisWarnings(analyses),
    [analyses],
  );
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
      const board = Object.entries(editor.board).map(([key, tile]) => {
        const [row, col] = key.split(",").map(Number);
        return {
          row,
          col,
          letter: tile.letter,
          ...(tile.wildcard ? { blank: true } : {}),
        };
      });
      const result = await requestAnalysis({ board, rack, dictionaries: analyses.map((analysis) => analysis.dictionary), limitPerWordLength: 5, allowInvalidBoardWords: dictionaryWarnings.length > 0 });
      setAnalysisResult(result);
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

  function editPosition(): void {
    if (!data) return;
    navigate("/analyzer/manual", {
      state: {
        board: Object.entries(editor.board).map(([key, tile]) => {
          const [row, col] = key.split(",").map(Number);
          return { row, col, letter: tile.letter, ...(tile.wildcard ? { blank: true } : {}) };
        }),
        rack: editor.rack,
      },
    });
  }

  function focusBoard(): void {
    setBoardFocused(true);
  }

  function selectMove(move: Move): void {
    setSelected(move);
    if (!boardVisible) focusBoard();
  }

  return (
    <section className="min-w-0 space-y-6 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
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

      {data && <>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={editPosition}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-muted-foreground shadow-sm hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit position</span>
          </button>
        </div>
        {boardFocused && <button type="button" aria-label="Minimize focused board" onClick={() => setBoardFocused(false)} className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden" />}
        {!boardVisible && !boardFocused && <button type="button" onClick={focusBoard} className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-11 items-center gap-2 rounded-full border border-primary/20 bg-card px-4 text-sm font-bold text-primary shadow-lg shadow-slate-900/15 lg:hidden" aria-label="Bring board to front">
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
          Board
        </button>}
        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] xl:items-start">
        <div className="min-w-0 space-y-3">
          <div
            ref={boardRef}
            id="analyzer-board"
            role={boardFocused ? "dialog" : undefined}
            aria-modal={boardFocused ? "true" : undefined}
            aria-labelledby={boardFocused ? "analyzer-board-focus-title" : undefined}
            className={boardFocused
              ? "fixed inset-x-3 top-3 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl border border-primary/30 bg-background p-3 shadow-2xl ring-2 ring-primary/15 lg:static lg:inset-auto lg:z-auto lg:max-h-none lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0"
              : "relative"}
          >
            {boardFocused && <div className="mb-2 flex items-center justify-between gap-2 lg:hidden">
              <p id="analyzer-board-focus-title" className="text-xs font-bold uppercase tracking-wider text-primary">Board in focus</p>
              <button type="button" onClick={() => setBoardFocused(false)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-2 text-xs font-semibold text-primary-foreground" aria-label="Minimize board">
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Minimize
              </button>
            </div>}
            <ScrabbleBoard
              board={editor.board}
              validationStatus={selected ? "valid" : "unchanged"}
              moveScore={selected?.score ?? 0}
              onCellClick={boardFocused ? undefined : editor.clickCell}
              onCellDrop={boardFocused ? undefined : editor.dropTile}
              onBoardTileDragStart={boardFocused ? undefined : editor.setDraggedBoardKey}
              onBoardTilePointerDown={boardFocused ? undefined : (key, event) => editor.startPointerDrag({ kind: "board", key }, event)}
              shouldSuppressClick={boardFocused ? undefined : editor.consumeSuppressedClick}
              dragState={boardFocused ? null : editor.dragState}
            />
          </div>
          <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
            <div className="flex min-w-0 flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current rack</p>
                <RackTileRow
                  value={currentRack.join("")}
                  readOnly={boardFocused}
                  selectedIndex={editor.selectedRackIndex}
                  draggedIndex={editor.draggedRackIndex}
                  dragTarget={boardFocused ? null : editor.dragState?.target}
                  ariaLabel={`Current rack: ${currentRack.join(" ")}`}
                  className="mt-2"
                  onPointerDown={(index, event) => editor.startPointerDrag({ kind: "rack", index }, event)}
                  onSelectIndex={(index) => {
                    if (editor.consumeSuppressedClick()) return;
                    editor.setSelectedRackIndex(index);
                  }}
                  onDragStart={editor.setDraggedRackIndex}
                  onDragEnd={() => editor.setDraggedRackIndex(null)}
                  onMoveIndex={editor.moveRackTile}
                  onDropIndex={(index) => {
                    if (editor.draggedBoardKey) editor.returnBoardTileToRack(editor.draggedBoardKey, index);
                    else if (editor.draggedRackIndex !== null) editor.moveRackTile(editor.draggedRackIndex, index);
                  }}
                />
              </div>
              <form onSubmit={reanalyzeRack} className="flex w-full min-w-0 items-end gap-2 sm:w-auto sm:flex-1 xl:basis-full xl:flex-none xl:w-full">
                <label className="min-w-0 flex-1 text-xs font-semibold text-muted-foreground sm:max-w-48">New rack<RackInputTiles value={rackInput} onChange={(value) => { setRackInput(value); setRackError(""); }} className="mt-1 h-9 text-sm" /></label>
                <AnalyzerActionButtons primaryLabel="Reanalyze" primaryType="submit" primaryBusy={reanalyzing} onClear={clearBoard} clearDisabled={reanalyzing} clearLabel="Clear" className="shrink-0" />
              </form>
            </div>
            {rackError && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{rackError}</p>}
          </div>
        </div>
        <div className="w-full min-w-0 rounded-2xl border border-border bg-card p-3 shadow-sm">
          {data && <AnalysisSuggestions
            data={data}
            onSelect={selectMove}
            onLoadPlacements={(dictionary, word) => {
              const analysis = analyses.find((item) => item.dictionary === dictionary);
              return analysis ? loadWordPlacements(data, analysis, word) : Promise.resolve([]);
            }}
            onFilterGroups={(filter: TargetedMoveFilter) =>
              requestAnalysis({
                board: data.board,
                rack: data.rack,
                dictionaries: analyses.map((analysis) => analysis.dictionary),
                limitPerWordLength: 5,
                allowInvalidBoardWords: dictionaryWarnings.length > 0,
                filter,
              }).then((result) => getAnalysisComparisons(result))
            }
          />}
        </div>
      </div></>}
    </section>
  );
}
