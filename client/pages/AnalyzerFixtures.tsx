import { useEffect, useMemo, useState } from "react";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import type { BoardTile } from "@/lib/game-data";
import { tilePoints } from "@shared/tiles";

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
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/fixtures")
      .then((response) => response.json() as Promise<FixtureListResponse>)
      .then(({ fixtures }) => { setNames(fixtures); setSelected(fixtures[0] ?? ""); })
      .catch(() => setError("Unable to load fixtures."));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setFixture(null);
    fetch(`/api/fixtures/${selected}`)
      .then((response) => response.json() as Promise<FixtureResponse>)
      .then(({ fixture: nextFixture }) => setFixture(nextFixture))
      .catch(() => setError("Unable to load the selected fixture."));
  }, [selected]);

  const board = useMemo(() => toBoard(fixture?.occupied_tiles), [fixture]);
  const suggestion = fixture?.user_suggested_best_word;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Internal tool</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Fixture Lab</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Inspect captured board states before we use them to refine recommendation rules.</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,720px)_320px] xl:items-start">
        <ScrabbleBoard board={board} />
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <label className="block text-sm font-semibold">Fixture<select value={selected} onChange={(event) => setSelected(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm" disabled={!names.length}>
            {!names.length && <option>Loading fixtures…</option>}
            {names.map((name) => <option key={name} value={name}>{name}</option>)}
          </select></label>
          {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {fixture && <>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rack</p><p className="mt-2 text-2xl font-black tracking-[.25em]">{fixture.rack?.join(" ") || "—"}</p></div>
            <div className="rounded-xl bg-muted p-4"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recorded suggestion</p><p className="mt-2 text-lg font-bold">{suggestion?.word || "Not recorded"}</p>{suggestion?.score !== undefined && <p className="text-sm text-muted-foreground">{suggestion.score} points</p>}{suggestion?.reason && <p className="mt-2 text-xs leading-5 text-muted-foreground">{suggestion.reason}</p>}</div>
            <p className="text-xs leading-5 text-muted-foreground">This view displays fixture evidence only. It does not treat the recorded suggestion as proven optimal.</p>
          </>}
        </section>
      </div>
    </div>
  );
}
