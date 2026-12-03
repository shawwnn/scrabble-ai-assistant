import { CalendarDays, ChevronRight, Search, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { listPersistedGames } from "@/lib/game-api";
import type { UserGameSummary } from "@shared/game";

export default function History() {
  const [games, setGames] = useState<UserGameSummary[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listPersistedGames("completed")
      .then((nextGames) => {
        if (active) setGames(nextGames);
      })
      .catch((requestError) => {
        if (active)
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load game history.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () =>
      games.filter((game) =>
        game.opponentName.toLowerCase().includes(query.toLowerCase()),
      ),
    [games, query],
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <p className="text-sm font-semibold text-primary">Your record</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Game history
        </h1>
        <p className="mt-2 text-muted-foreground">
          Replay completed private annotation games turn by turn.
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-4 sm:p-5">
          <div>
            <h2 className="font-bold">Completed games</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {games.length} owner-only game{games.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search opponents"
              className="h-10 rounded-lg pl-9"
            />
          </div>
        </div>
        {loading && (
          <div className="p-10 text-center text-sm text-muted-foreground">
            Loading your game history…
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="m-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            {error}
          </div>
        )}
        {!loading && !error && (
          <div className="divide-y divide-border">
            {filtered.map((game) => (
              <Link
                to={`/history/${game.id}`}
                key={game.id}
                className="flex items-center gap-3 p-4 transition hover:bg-muted/40 sm:gap-4 sm:p-5"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
                  <Trophy className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{game.opponentName}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />{" "}
                    {formatCompletedAt(game.endedAt ?? game.updatedAt)} · You{" "}
                    {game.userScore} – {game.opponentScore} {game.opponentName}
                  </p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
                  {endReasonLabel(game.endedReason)}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
            {!filtered.length && (
              <div className="p-10 text-center text-sm text-muted-foreground">
                {games.length ? "No matches found." : "No completed games yet."}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function formatCompletedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Recently completed"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function endReasonLabel(reason: UserGameSummary["endedReason"]) {
  if (reason === "resigned") return "Resigned";
  if (reason === "pass_deadlock") return "Four passes";
  if (reason === "empty_bag_and_rack") return "Rack emptied";
  return "Completed";
}
