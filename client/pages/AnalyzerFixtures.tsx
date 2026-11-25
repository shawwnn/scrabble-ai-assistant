import { useEffect, useMemo, useState } from "react";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import type { BoardTile } from "@/lib/game-data";
import { tilePoints } from "@shared/tiles";
import { useSearchParams } from "react-router-dom";

type Fixture = {
  rack?: string[];
  occupied_tiles?: Record<string, string>;
  user_suggested_best_word?: { word?: string; score?: number; reason?: string };
};

type FixtureListResponse = { fixtures: string[] };
type FixtureResponse = { name: string; fixture: Fixture };

function toBoard(occupied: Record<string, string> = {}): Record<string, BoardTile> {
  return Object.fromEntries(Object.entries(occupied).map(([coord, letter]) => [
    coordinateToKey(coord),
    { letter, points: tilePoints[letter] ?? 0 },
  ]));
}

function coordinateToKey(coordinate: string): string {
  const match = coordinate.toUpperCase().match(/^([A-O])(1[0-5]|[1-9])$/);
  if (!match) return coordinate;
  return `${Number(match[2]) - 1},${match[1].charCodeAt(0) - 65}`;
}

export default function AnalyzerFixtures() {
  const [names, setNames] = useState<string[]>([]);
  const [selected, setSelected] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [editedBoard, setEditedBoard] = useState<Record<string, BoardTile>>({});
  const [editedRack, setEditedRack] = useState("");
  const [selectedLetter, setSelectedLetter] = useState("S");
  const [selectedRackIndex, setSelectedRackIndex] = useState<number | null>(null);
  const [draggedRackIndex, setDraggedRackIndex] = useState<number | null>(null);
  const [draggedBoardKey, setDraggedBoardKey] = useState<string | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/fixtures")
      .then((response) => response.json() as Promise<FixtureListResponse>)
      .then(({ fixtures }) => {
        setNames(fixtures);
        const requested = searchParams.get("fixture");
        const initial = requested && fixtures.includes(requested) ? requested : fixtures[0] ?? "";
        setSelected(initial);
        if (initial && initial !== requested) setSearchParams({ fixture: initial }, { replace: true });
      })
      .catch(() => setError("Unable to load fixtures."));
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!selected) return;
    setFixture(null);
    fetch(`/api/fixtures/${selected}`)
      .then((response) => response.json() as Promise<FixtureResponse>)
      .then(({ fixture: nextFixture }) => {
        setFixture(nextFixture);
        setEditedBoard(toBoard(nextFixture.occupied_tiles));
        setEditedRack((nextFixture.rack ?? []).join(""));
        setCaptured(null);
        setSaveState("idle");
      })
      .catch(() => setError("Unable to load the selected fixture."));
  }, [selected]);

  const board = useMemo(() => Object.keys(editedBoard).length ? editedBoard : toBoard(fixture?.occupied_tiles), [editedBoard, fixture]);
  const suggestion = fixture?.user_suggested_best_word;

  function dropRackTile(row: number, col: number) {
    if (draggedBoardKey) {
      const letter = editedBoard[draggedBoardKey]?.letter;
      if (!letter) return;
      setEditedBoard((current) => { const next = { ...current }; delete next[draggedBoardKey]; next[`${row},${col}`] = current[draggedBoardKey]; return next; });
      setDraggedBoardKey(null);
      setCaptured(null);
      return;
    }
    const rackIndex = draggedRackIndex ?? selectedRackIndex;
    if (rackIndex === null) return;
    const letter = editedRack[rackIndex];
    if (!letter) return;
    setEditedBoard((current) => ({ ...current, [`${row},${col}`]: { letter, points: tilePoints[letter] ?? 0, ...(letter === "?" ? { wildcard: true } : {}) } }));
    setEditedRack((current) => [...current.slice(0, rackIndex), ...current.slice(rackIndex + 1)].join(""));
    setDraggedRackIndex(null);
    setSelectedRackIndex(null);
    setCaptured(null);
  }

  function clickCell(row: number, col: number) {
    const key = `${row},${col}`;
    if (editedBoard[key]) {
      setEditedBoard((current) => { const next = { ...current }; delete next[key]; return next; });
      setEditedRack((current) => `${current}${editedBoard[key].letter}`.slice(0, 7));
      setCaptured(null);
      return;
    }
    if (selectedRackIndex !== null) {
      dropRackTile(row, col);
      return;
    }
    setEditedBoard((current) => ({ ...current, [key]: { letter: selectedLetter, points: tilePoints[selectedLetter] ?? 0, ...(selectedLetter === "?" ? { wildcard: true } : {}) } }));
    setCaptured(null);
  }

  async function captureCorrection() {
    const occupied_tiles = Object.fromEntries(Object.entries(editedBoard).map(([key, tile]) => {
      const [row, col] = key.split(",").map(Number);
      return [`${String.fromCharCode(65 + col)}${row + 1}`, tile.letter];
    }));
    const rack = editedRack.toUpperCase().replace(/[^A-Z?]/g, "").split("");
    setSaveState("saving");
    try {
      const response = await fetch(`/api/fixtures/${selected}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupied_tiles, rack }),
      });
      if (!response.ok) throw new Error("Fixture save failed");
      const result = await response.json() as FixtureResponse;
      setFixture(result.fixture);
      setEditedBoard(toBoard(result.fixture.occupied_tiles));
      setEditedRack((result.fixture.rack ?? []).join(""));
      setCaptured(JSON.stringify(result.fixture, null, 2));
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function reloadFixture() {
    if (!selected) return;
    setSaveState("idle");
    fetch(`/api/fixtures/${selected}`)
      .then((response) => response.json() as Promise<FixtureResponse>)
      .then(({ fixture: nextFixture }) => {
        setFixture(nextFixture);
        setEditedBoard(toBoard(nextFixture.occupied_tiles));
        setEditedRack((nextFixture.rack ?? []).join(""));
        setCaptured(null);
      })
      .catch(() => setSaveState("error"));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="hidden text-xs font-semibold uppercase tracking-wider text-primary min-[900px]:block">Internal tool</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Fixture Lab</h1>
        <p className="mt-2 hidden max-w-2xl text-sm leading-6 text-muted-foreground min-[900px]:block">Inspect captured board states before we use them to refine recommendation rules.</p>
      </div>
      <div className="grid min-h-[calc(100vh-12rem)] gap-4 md:grid-cols-[minmax(0,1fr)_280px] md:items-start xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-h-[min(62vh,560px)] items-center justify-center md:min-h-[min(72vh,560px)]">
          <div className="w-[min(62vh,560px)] max-w-full md:w-[min(72vh,680px)]"><ScrabbleBoard board={board} onCellClick={clickCell} onCellDrop={dropRackTile} onBoardTileDragStart={setDraggedBoardKey} /></div>
        </div>
        <section className="min-w-0 space-y-4 overflow-x-hidden rounded-2xl border border-border bg-card p-4 shadow-sm md:sticky md:top-24 md:max-h-[calc(100vh-7rem)] md:overflow-y-auto">
          <label className="block text-sm font-semibold">Fixture<select value={selected} onChange={(event) => { const next = event.target.value; setSelected(next); setSearchParams({ fixture: next }); }} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm" disabled={!names.length}>
            {!names.length && <option>Loading fixtures…</option>}
            {names.map((name) => <option key={name} value={name}>{name}</option>)}
          </select></label>
          {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {fixture && <>
            <div className="rounded-xl bg-muted p-4"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recorded suggestion</p><p className="mt-2 text-lg font-bold">{suggestion?.word || "Not recorded"}</p>{suggestion?.score !== undefined && <p className="text-sm text-muted-foreground">{suggestion.score} points</p>}{suggestion?.reason && <p className="mt-2 text-xs leading-5 text-muted-foreground">{suggestion.reason}</p>}</div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rack tiles</p><div className="mt-2 flex flex-wrap gap-2">{[...editedRack].map((letter, index) => <button type="button" key={`${letter}-${index}`} draggable onClick={() => setSelectedRackIndex(index)} onDragStart={() => setDraggedRackIndex(index)} onDragEnd={() => setDraggedRackIndex(null)} className={`relative grid h-11 w-9 place-items-center rounded-lg border text-lg font-extrabold text-slate-800 shadow-sm ${selectedRackIndex === index ? "-translate-y-1 border-primary bg-primary/10 ring-2 ring-primary/20" : "border-amber-200 bg-tile"}`}>{letter}<small className="absolute bottom-1 right-1 text-[9px]">{letter === "?" ? 0 : tilePoints[letter] ?? 0}</small></button>)}</div></div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Letter palette</p><div className="mt-2 flex flex-wrap gap-1">{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "?"].map((letter) => <button type="button" key={letter} onClick={() => { setSelectedLetter(letter); setSelectedRackIndex(null); }} className={`grid h-8 w-8 place-items-center rounded-md border text-xs font-bold ${selectedLetter === letter && selectedRackIndex === null ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>{letter}</button>)}</div></div>
            <button type="button" onClick={captureCorrection} disabled={saveState === "saving" || !selected} className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-wait disabled:opacity-60">{saveState === "saving" ? "Saving…" : "Save correction"}</button>
            {saveState === "saved" && <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700"><span>Saved.</span><button type="button" onClick={reloadFixture} className="rounded-md border border-emerald-200 px-2 py-1 text-xs hover:bg-emerald-100">Reload</button></div>}
            {saveState === "error" && <p className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">Could not save this fixture.</p>}
          </>}
        </section>
      </div>
    </div>
  );
}
