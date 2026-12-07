import { useEffect, useState } from "react";
import {
  Clipboard,
  FolderOpen,
  Hand,
  Keyboard,
  Palette,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import BlankTileDialog from "@/components/BlankTileDialog";
import DictionaryWarningDialog from "@/components/DictionaryWarningDialog";
import KeyboardTileStatus from "@/components/KeyboardTileStatus";
import MobileBoardActionBar, {
  type MobileBoardActionGroup,
} from "@/components/MobileBoardActionBar";
import MobileTilePicker from "@/components/MobileTilePicker";
import RackInputTiles from "@/components/RackInputTiles";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import { useBoardEditor } from "@/hooks/useBoardEditor";
import { useAnalyzerWarmup } from "@/hooks/useAnalyzerWarmup";
import { AnalysisRequestError, requestAnalysis } from "@/lib/analyze-api";
import { waitForAnalyzerWarmup } from "@/lib/analyzer-warmup";
import { fixtureToBoard, type AnalyzerFixture } from "@/lib/analyzer-fixture";
import { setAnalysisResult } from "@/lib/analyzer-upload-store";
import { normalizeRack } from "@/lib/rack";
import { tilePoints } from "@shared/tiles";
import JsonBoardLoader from "@/components/analyzer/JsonBoardLoader";
import AnalyzerActionButtons from "@/components/analyzer/AnalyzerActionButtons";
import RackTileRow from "@/components/RackTileRow";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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
  useAnalyzerWarmup(Boolean(normalizeRack(editor.rack)));
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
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
  const [tilePickerOpen, setTilePickerOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [fixtureOpen, setFixtureOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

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
      setFixtureOpen(false);
    } catch {
      setError("Unable to load the selected fixture.");
      setLoadedFixture("");
    } finally {
      setLoadingFixture(false);
    }
  }

  async function analyzeCurrentBoard(allowInvalidBoardWords = false) {
    const rack = normalizeRack(editor.rack).split("");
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
      await waitForAnalyzerWarmup().catch(() => undefined);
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

  const mobileActionGroups: MobileBoardActionGroup[] = [
    {
      id: "move",
      label: "Build this position",
      description: "Choose tiles, clear the board, or run analysis.",
      icon: Hand,
      actions: [
        {
          id: "quick-place",
          label: "Pick a tile",
          description: editor.selectedLetter
            ? `Selected ${editor.selectedLetter}. Return to the board to place it.`
            : "Choose a letter once, then tap board squares to place it.",
          icon: Hand,
          onSelect: () => setTilePickerOpen(true),
        },
        {
          id: "clear-board",
          label: "Clear board",
          description: "Remove placed tiles and reset the current position.",
          icon: RotateCcw,
          disabled: Object.keys(editor.board).length === 0 || analyzing,
          onSelect: clearBoard,
        },
        {
          id: "analyze",
          label: "Analyze board",
          description: "Find the best moves for the current rack and board.",
          icon: Sparkles,
          disabled: analyzing,
          onSelect: () => void analyzeCurrentBoard(),
        },
      ],
    },
    {
      id: "setup",
      label: "Load position",
      description: "Bring in a board, rack, or reviewed fixture.",
      icon: FolderOpen,
      actions: [
        {
          id: "fixture",
          label: "Load reviewed fixture",
          description: "Choose a saved position from Fixture Lab.",
          icon: FolderOpen,
          onSelect: () => setFixtureOpen(true),
        },
      ],
    },
    {
      id: "tools",
      label: "Board tools",
      description: "Adjust input and tile-selection helpers.",
      icon: Keyboard,
      actions: [
        {
          id: "keyboard",
          label: "Keyboard controls",
          description: editor.keyboardHotkeysEnabled
            ? "Hotkeys are on."
            : "Hotkeys are off.",
          icon: Keyboard,
          onSelect: () => setKeyboardOpen(true),
        },
        {
          id: "palette",
          label: "Letter palette",
          description: "Choose a letter from the full A–Z palette.",
          icon: Palette,
          onSelect: () => setPaletteOpen(true),
        },
      ],
    },
  ];

  return (
    <section className="manual-analyzer min-w-0 space-y-6 lg:pb-0">
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(360px,420px)_minmax(0,1fr)] lg:items-start">
        <aside className="order-first hidden h-fit space-y-4 rounded-2xl border-2 border-primary/20 bg-card p-4 shadow-sm shadow-primary/5 lg:sticky lg:top-24 lg:block">
          <JsonBoardLoader
            onLoad={(board, rack) => {
              editor.load(board, rack);
              setSelectedFixture("");
              setLoadedFixture("");
              setError("");
            }}
          />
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
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void analyzeCurrentBoard();
            }}
            className="space-y-3"
          >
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
              primaryType="submit"
              primaryBusy={analyzing}
              onClear={clearBoard}
              clearDisabled={
                analyzing || Object.keys(editor.board).length === 0
              }
            />
          </form>
          <RackTileRow
            value={editor.rack}
            selectedIndex={editor.selectedRackIndex}
            draggedIndex={editor.draggedRackIndex}
            dragTarget={editor.dragState?.target}
            className="mt-1"
            onPointerDown={(index, event) =>
              editor.startPointerDrag({ kind: "rack", index }, event)
            }
            onSelectIndex={(index) => {
              if (editor.consumeSuppressedClick()) return;
              editor.setSelectedRackIndex(index);
            }}
            onDragStart={editor.setDraggedRackIndex}
            onDragEnd={() => editor.setDraggedRackIndex(null)}
            onMoveIndex={editor.moveRackTile}
            onDropIndex={(index) => {
              if (editor.draggedRackIndex !== null) {
                editor.moveRackTile(editor.draggedRackIndex, index);
              }
            }}
          />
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
          <div className="scrabble-board-width flex min-w-0 flex-col gap-[8px]">
            <div className="hidden lg:block">
              <KeyboardTileStatus
                enabled={editor.keyboardHotkeysEnabled}
                armed={editor.keyboardBoardArmed}
                selectedLetter={editor.selectedLetter}
                onToggle={editor.toggleKeyboardHotkeys}
              />
            </div>
            <div className="hidden lg:block">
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
            </div>
            <div className="hidden lg:block">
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
                    {selectedFixture &&
                      !fixtureReviewStatus[selectedFixture] && (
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
            </div>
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
                dragState={editor.dragState}
              />
            </div>
            <section className="rounded-2xl border border-primary/20 bg-card p-3 shadow-sm lg:hidden">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Current rack
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your rack below the board, then choose tiles from Menu.
              </p>
              <RackInputTiles
                value={editor.rack}
                onChange={editor.setRack}
                className="mt-3 h-11 text-base"
              />
            </section>
          </div>
        </div>
      </div>
      <MobileBoardActionBar
        mobileBreakpoint="lg"
        primary={{
          label: "Analyze board",
          busy: analyzing,
          busyLabel: "Analyzing…",
          disabled: analyzing,
          icon: Sparkles,
          onClick: () => void analyzeCurrentBoard(),
        }}
        secondary={{
          label: "Load JSON",
          icon: Clipboard,
          onClick: () => setJsonOpen(true),
        }}
        groups={mobileActionGroups}
        status={
          error ||
          (editor.selectedLetter
            ? `Selected ${editor.selectedLetter} · tap a board square`
            : "Board ready · use Menu for setup and tools")
        }
      />
      <Sheet open={tilePickerOpen} onOpenChange={setTilePickerOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[82dvh] overflow-y-auto rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:hidden"
        >
          <SheetHeader className="pr-10 text-left">
            <SheetTitle>Pick a tile</SheetTitle>
            <SheetDescription>
              Choose a letter, then return to the board and tap the square where
              it belongs.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-5">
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
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={keyboardOpen} onOpenChange={setKeyboardOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:hidden"
        >
          <SheetHeader className="pr-10 text-left">
            <SheetTitle>Keyboard controls</SheetTitle>
            <SheetDescription>
              Use letter keys to choose tiles while the board is active.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-5">
            <KeyboardTileStatus
              enabled={editor.keyboardHotkeysEnabled}
              armed={editor.keyboardBoardArmed}
              selectedLetter={editor.selectedLetter}
              onToggle={editor.toggleKeyboardHotkeys}
            />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={paletteOpen} onOpenChange={setPaletteOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:hidden"
        >
          <SheetHeader className="pr-10 text-left">
            <SheetTitle>Letter palette</SheetTitle>
            <SheetDescription>
              Pick a letter once, then tap one or more board squares.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-5 grid grid-cols-7 gap-2 sm:grid-cols-9">
            {[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "?"].map((letter) => (
              <button
                type="button"
                key={letter}
                onClick={() => {
                  editor.setSelectedLetter(letter);
                  editor.setSelectedRackIndex(null);
                  setPaletteOpen(false);
                }}
                aria-pressed={
                  editor.selectedLetter === letter &&
                  editor.selectedRackIndex === null
                }
                className={`grid aspect-square min-w-0 place-items-center rounded-xl border text-base font-bold ${editor.selectedLetter === letter && editor.selectedRackIndex === null ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
              >
                {letter}
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={jsonOpen} onOpenChange={setJsonOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[90dvh] overflow-y-auto rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6 lg:hidden"
        >
          <SheetHeader className="pr-10 text-left">
            <SheetTitle>Paste board & rack JSON</SheetTitle>
            <SheetDescription>
              Load a saved position while keeping the board page underneath.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-5">
            <JsonBoardLoader
              autoFocus
              alwaysExpanded
              onLoad={(board, rack) => {
                editor.load(board, rack);
                setSelectedFixture("");
                setLoadedFixture("");
                setError("");
                setJsonOpen(false);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet
        open={fixtureOpen}
        onOpenChange={(open) => {
          setFixtureOpen(open);
          if (open) setFixtureExpanded(true);
        }}
      >
        <SheetContent
          side="bottom"
          className="max-h-[88dvh] overflow-y-auto rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6 lg:hidden"
        >
          <SheetHeader className="pr-10 text-left">
            <SheetTitle>Load reviewed fixture</SheetTitle>
            <SheetDescription>
              Choose a reviewed board position from Fixture Lab.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-5 space-y-3">
            <select
              value={selectedFixture}
              onChange={(event) => {
                setSelectedFixture(event.target.value);
                setLoadedFixture("");
                setError("");
              }}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
              disabled={!fixtureNames.length || loadingFixture}
            >
              <option value="">Choose a fixture…</option>
              {fixtureNames.map((name) => (
                <option key={name} value={name}>
                  {name}{" "}
                  {fixtureReviewStatus[name] ? "· reviewed" : "· needs review"}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadFixture}
              disabled={!selectedFixture || loadingFixture}
              className="h-11 w-full rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loadingFixture ? "Loading…" : "Load fixture"}
            </button>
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
          </div>
        </SheetContent>
      </Sheet>
      {error && (
        <p
          role="alert"
          className="scrabble-board-width mx-auto break-words rounded-lg bg-rose-50 p-3 text-sm font-semibold leading-5 text-rose-700"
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
