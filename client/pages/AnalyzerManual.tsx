import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import BlankTileDialog from "@/components/BlankTileDialog";
import DictionaryWarningDialog from "@/components/DictionaryWarningDialog";
import KeyboardTileStatus from "@/components/KeyboardTileStatus";
import MobileTilePicker from "@/components/MobileTilePicker";
import RackInputTiles from "@/components/RackInputTiles";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import { useBoardEditor } from "@/hooks/useBoardEditor";
import { AnalysisRequestError, requestAnalysis } from "@/lib/analyze-api";
import { fixtureToBoard, type AnalyzerFixture } from "@/lib/analyzer-fixture";
import { setAnalysisResult } from "@/lib/analyzer-upload-store";
import { tilePoints } from "@shared/tiles";
import JsonBoardLoader from "@/components/analyzer/JsonBoardLoader";
import AnalyzerActionButtons from "@/components/analyzer/AnalyzerActionButtons";

type FixtureListResponse = {
  fixtures: string[];
  reviewed?: Record<string, boolean>;
};
type FixtureResponse = { name: string; fixture: AnalyzerFixture };
type ManualRestoreState = {
  board?: Array<{ row: number; col: number; letter: string; blank?: boolean }>;
  rack?: string;
};

export default function AnalyzerManual() {
  const location = useLocation();
  const navigate = useNavigate();
  const editor = useBoardEditor();
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fixtureNames, setFixtureNames] = useState<string[]>([]);
  const [fixtureReviewStatus, setFixtureReviewStatus] = useState<
    Record<string, boolean>
  >({});
  const [selectedFixture, setSelectedFixture] = useState("");
  const [loadingFixture, setLoadingFixture] = useState(false);
  const [loadedFixture, setLoadedFixture] = useState("");
  const [dictionaryOverrideIssues, setDictionaryOverrideIssues] = useState<
    string[]
  >([]);
  const [fixtureExpanded, setFixtureExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/fixtures?status=reviewed")
      .then((response) => {
        if (!response.ok) throw new Error("Fixture list request failed");
        return response.json() as Promise<FixtureListResponse>;
      })
      .then(({ fixtures, reviewed }) => {
        if (cancelled) return;
        setFixtureNames(fixtures);
        setFixtureReviewStatus(reviewed ?? {});
      })
      .catch(() => {
        if (!cancelled) setError("Unable to load reviewed fixtures.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const restore = location.state as ManualRestoreState | null;
    if (
      !restore ||
      !Array.isArray(restore.board) ||
      typeof restore.rack !== "string"
    )
      return;
    const restoredBoard = Object.fromEntries(
      restore.board.map((tile) => [
        `${tile.row},${tile.col}`,
        {
          letter: tile.letter,
          points: tile.blank ? 0 : (tilePoints[tile.letter] ?? 0),
          ...(tile.blank ? { wildcard: true } : {}),
        },
      ]),
    );
    editor.load(restoredBoard, restore.rack);
    setAnalysisResult(null);
    setError("");
    setDictionaryOverrideIssues([]);
    setSelectedFixture("");
    setLoadedFixture("");
    navigate(location.pathname, { replace: true, state: null });
  }, [location.key]);

  async function loadFixture(): Promise<void> {
    if (!selectedFixture) return;
    setError("");
    setDictionaryOverrideIssues([]);
    setLoadingFixture(true);
    try {
      const response = await fetch(
        `/api/fixtures/${encodeURIComponent(selectedFixture)}`,
      );
      if (!response.ok) throw new Error("Fixture request failed");
      const { fixture } = (await response.json()) as FixtureResponse;
      if (fixture.reviewed !== true) {
        setError(
          "This fixture is not reviewed yet. Open Fixture Lab, verify its board coordinates and rack, then choose “Save & mark reviewed” before loading it here.",
        );
        setLoadedFixture("");
        return;
      }
      editor.load(
        fixtureToBoard(fixture.occupied_tiles),
        (fixture.rack ?? []).join(""),
      );
      setLoadedFixture(selectedFixture);
    } catch {
      setError("Unable to load the selected fixture.");
      setLoadedFixture("");
    } finally {
      setLoadingFixture(false);
    }
  }

  async function analyzeCurrentBoard(allowInvalidBoardWords = false) {
    const rack = editor.rack
      .toUpperCase()
      .replace(/[^A-Z?]/g, "")
      .split("");
    if (
      Object.values(editor.board).some(
        (tile) => tile.wildcard && tile.letter === "?",
      )
    ) {
      setError("Choose a letter for each blank tile before analyzing.");
      return;
    }
    const board = Object.entries(editor.board).map(([key, tile]) => {
      const [row, col] = key.split(",").map(Number);
      return {
        row,
        col,
        letter: tile.letter,
        ...(tile.wildcard ? { blank: true } : {}),
      };
    });
    if (!rack.length) {
      setError("Enter your rack before analyzing.");
      return;
    }
    setError("");
    if (!allowInvalidBoardWords) setDictionaryOverrideIssues([]);
    setAnalyzing(true);
    try {
      const result = await requestAnalysis({
        board,
        rack,
        dictionaries: ["CSW2024", "NWL2023"],
        limitPerWordLength: 5,
        allowInvalidBoardWords,
      });
      setDictionaryOverrideIssues([]);
      setAnalysisResult(result);
      navigate("/analyzer/results");
    } catch (reason) {
      const isDictionaryMismatch =
        reason instanceof AnalysisRequestError &&
        reason.issues.length > 0 &&
        reason.issues.every((issue) =>
          issue.includes("on the board is not in the word list."),
        );
      if (isDictionaryMismatch && !allowInvalidBoardWords) {
        setError(
          "Some existing board words are not recognized by the selected dictionary.",
        );
        setDictionaryOverrideIssues(reason.issues);
      } else {
        setDictionaryOverrideIssues([]);
        setError(reason instanceof Error ? reason.message : "Analysis failed.");
      }
    } finally {
      setAnalyzing(false);
    }
  }

  function clearBoard(): void {
    editor.clearBoard();
    setError("");
    setDictionaryOverrideIssues([]);
    setSelectedFixture("");
    setLoadedFixture("");
  }

  function refreshApp(): void {
    setRefreshing(true);
    window.setTimeout(() => window.location.reload(), 180);
  }

  return (
    <section className="manual-analyzer min-w-0 space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={refreshApp}
          disabled={refreshing}
          aria-busy={refreshing}
          aria-label="Refresh app"
          title="Refresh app"
          className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold shadow-sm disabled:cursor-wait ${refreshing ? "border border-primary bg-primary text-primary-foreground shadow-primary/20" : "border border-border bg-background text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary"}`}
        >
          {refreshing ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
            />
          ) : (
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{refreshing ? "Refreshing…" : "Refresh app"}</span>
        </button>
      </div>
      <div className="mx-auto w-full max-w-[720px]">
        <JsonBoardLoader
          onLoad={(board, rack) => {
            editor.load(board, rack);
            setSelectedFixture("");
            setLoadedFixture("");
            setError("");
          }}
        />
      </div>
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)] lg:items-start">
        <aside className="order-first h-fit space-y-4 rounded-2xl border-2 border-primary/20 bg-card p-4 shadow-sm shadow-primary/5 lg:sticky lg:top-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Start with your move
            </p>
            <h2 className="mt-1 text-lg font-extrabold tracking-tight">
              Current rack
            </h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Enter your letters first, then analyze this board position.
            </p>
          </div>
          <label className="block text-sm font-semibold">
            Rack letters
            <RackInputTiles
              value={editor.rack}
              onChange={editor.setRack}
              className="mt-2 h-11 text-base"
            />
          </label>
          <AnalyzerActionButtons
            primaryLabel="Analyze"
            primaryBusy={analyzing}
            onPrimary={() => {
              void analyzeCurrentBoard();
            }}
            onClear={clearBoard}
            clearDisabled={analyzing || Object.keys(editor.board).length === 0}
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Rack tiles
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[...editor.rack].map((letter, index) => (
                <button
                  type="button"
                  key={`${letter}-${index}`}
                  draggable
                  onPointerDown={(event) =>
                    editor.startPointerDrag({ kind: "rack", index }, event)
                  }
                  onClick={() => {
                    if (editor.consumeSuppressedClick()) return;
                    editor.setSelectedRackIndex(index);
                  }}
                  onDragStart={() => editor.setDraggedRackIndex(index)}
                  onDragEnd={() => editor.setDraggedRackIndex(null)}
                  className={`relative grid h-11 w-9 touch-none place-items-center rounded-lg border text-lg font-extrabold text-slate-800 shadow-sm ${editor.selectedRackIndex === index ? "-translate-y-1 border-primary bg-primary/10 ring-2 ring-primary/20" : "border-amber-200 bg-tile"}`}
                >
                  {letter}
                  <small className="absolute bottom-1 right-1 text-[9px]">
                    {letter === "?" ? 0 : (tilePoints[letter] ?? 0)}
                  </small>
                </button>
              ))}
            </div>
          </div>
          <div className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Letter palette
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "?"].map((letter) => (
                <button
                  type="button"
                  key={letter}
                  onClick={() => {
                    editor.setSelectedLetter(letter);
                    editor.setSelectedRackIndex(null);
                  }}
                  className={`grid h-8 w-8 place-items-center rounded-md border text-xs font-bold ${editor.selectedLetter === letter && editor.selectedRackIndex === null ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>
        </aside>
        <div className="order-last flex min-w-0 justify-center">
          <div className="w-full min-w-0 max-w-[720px] space-y-2">
            <KeyboardTileStatus
              enabled={editor.keyboardHotkeysEnabled}
              armed={editor.keyboardBoardArmed}
              selectedLetter={editor.selectedLetter}
              onToggle={editor.toggleKeyboardHotkeys}
            />
            <MobileTilePicker
              selectedLetter={editor.selectedLetter}
              canUndo={editor.canUndo}
              onSelect={(letter) => {
                editor.setSelectedLetter(letter);
                editor.setSelectedRackIndex(null);
              }}
              onClear={() => editor.setSelectedLetter("")}
              onUndo={editor.undoLastPlacement}
            />
            <section
              className="space-y-1.5 rounded-xl border border-primary/20 bg-primary/5 p-2"
              aria-label="Load fixture controls"
            >
              <button
                type="button"
                onClick={() => setFixtureExpanded((current) => !current)}
                aria-expanded={fixtureExpanded}
                className="flex w-full min-w-0 items-center gap-1.5 text-left"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Load fixture
                </span>
                <span className="truncate text-xs font-semibold text-muted-foreground">
                  {selectedFixture
                    ? fixtureReviewStatus[selectedFixture]
                      ? "Reviewed fixture"
                      : "Needs Fixture Lab review"
                    : "Choose a fixture"}
                </span>
                <span
                  aria-hidden="true"
                  className="ml-auto text-xs text-muted-foreground"
                >
                  {fixtureExpanded ? "▴" : "▾"}
                </span>
              </button>
              {fixtureExpanded && (
                <div className="border-t border-primary/20 pt-1.5">
                  <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <select
                      value={selectedFixture}
                      onChange={(event) => {
                        setSelectedFixture(event.target.value);
                        setLoadedFixture("");
                        setError("");
                      }}
                      className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm"
                      disabled={!fixtureNames.length || loadingFixture}
                    >
                      <option value="">Choose a fixture…</option>
                      {fixtureNames.map((name) => (
                        <option key={name} value={name}>
                          {name}{" "}
                          {fixtureReviewStatus[name]
                            ? "· reviewed"
                            : "· needs review"}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={loadFixture}
                      disabled={!selectedFixture || loadingFixture}
                      className="h-10 rounded-md border border-primary/30 bg-background px-3 text-xs font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loadingFixture ? "Loading…" : "Load fixture"}
                    </button>
                  </div>
                  {loadedFixture && (
                    <p
                      role="status"
                      className="text-xs font-semibold text-emerald-700"
                    >
                      Loaded reviewed fixture: {loadedFixture}
                    </p>
                  )}
                  {selectedFixture && !fixtureReviewStatus[selectedFixture] && (
                    <>
                      <p className="text-xs font-semibold text-amber-700">
                        Review this fixture in Fixture Lab before loading.
                      </p>
                      <Link
                        to="/analyzer/fixtures"
                        className="inline-block text-xs font-semibold text-primary underline underline-offset-2"
                      >
                        Open Fixture Lab
                      </Link>
                    </>
                  )}
                  {error && (
                    <p
                      role="alert"
                      className="break-words rounded-lg bg-rose-50 p-3 text-xs font-semibold leading-5 text-rose-700"
                    >
                      {error}
                    </p>
                  )}
                </div>
              )}
            </section>
            <div className="w-full min-w-0">
              <ScrabbleBoard
                board={editor.board}
                onCellClick={editor.clickCell}
                onCellDrop={editor.dropTile}
                onBoardTileDragStart={editor.setDraggedBoardKey}
                onBoardTilePointerDown={(key, event) =>
                  editor.startPointerDrag({ kind: "board", key }, event)
                }
                shouldSuppressClick={editor.consumeSuppressedClick}
              />
            </div>
          </div>
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="mx-auto w-full max-w-[720px] break-words rounded-lg bg-rose-50 p-3 text-sm font-semibold leading-5 text-rose-700"
        >
          {error}
        </p>
      )}
      <DictionaryWarningDialog
        open={dictionaryOverrideIssues.length > 0}
        issues={dictionaryOverrideIssues}
        title="Continue with dictionary warning?"
        description="The board contains words missing from one or more selected word lists. Analysis may miss dictionary-specific words."
        continueLabel={analyzing ? "Analyzing…" : "Analyze anyway"}
        onOpenChange={(open) => {
          if (!open && !analyzing) setDictionaryOverrideIssues([]);
        }}
        onContinue={() => {
          if (analyzing) return;
          setDictionaryOverrideIssues([]);
          void analyzeCurrentBoard(true);
        }}
      />
      <BlankTileDialog
        open={Boolean(editor.wildcardKey)}
        onOpenChange={(open) => {
          if (!open) editor.setWildcardKey(null);
        }}
        onSelect={editor.chooseWildcardLetter}
      />
    </section>
  );
}
