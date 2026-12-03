import { Clock3, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { listPersistedGames } from "@/lib/game-api";
import type { UserGameSummary } from "@shared/game";

export default function OngoingGames() {
  const [games, setGames] = useState<UserGameSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listPersistedGames("ongoing")
      .then((nextGames) => {
        if (active) setGames(nextGames);
      })
      .catch((requestError) => {
        if (active)
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load ongoing games.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Your games</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Ongoing games
          </h1>
          <p className="mt-2 text-muted-foreground">
            Resume an annotated game or start a new board.
          </p>
        </div>
        <Button asChild className="h-11 rounded-xl">
          <Link to="/new-game">
            <Plus className="mr-2 h-4 w-4" /> New game
          </Link>
        </Button>
      </div>
      {loading && <LoadingState label="Loading your ongoing games…" />}
      {error && <ErrorState message={error} />}
      {!loading && !error && !games.length && <EmptyState />}
      {!loading && !error && games.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          {games.map((game) => (
            <Link
              to={`/games/${game.id}`}
              key={game.id}
              className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md sm:p-6"
            >
              <div className="flex items-center gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary/10 font-bold text-primary">
                  {game.opponentName[0]?.toUpperCase() ?? "O"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-bold">{game.opponentName}</h2>
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">
                      {game.currentPlayerRole === "user"
                        ? "Your turn"
                        : game.currentPlayerRole === "opponent"
                          ? "Opponent turn"
                          : "Saved"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    You {game.userScore} – {game.opponentScore}{" "}
                    {game.opponentName} · {game.turnCount} turn
                    {game.turnCount === 1 ? "" : "s"} saved
                  </p>
                </div>
                <span className="text-primary opacity-0 transition group-hover:opacity-100">
                  →
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />{" "}
                  {formatUpdatedAt(game.updatedAt)}
                </span>
                <span>Open board</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function formatUpdatedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Recently"
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
function LoadingState({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}
function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
    >
      {message}
    </div>
  );
}
function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border p-10 text-center">
      <Users className="mx-auto h-8 w-8 text-muted-foreground/50" />
      <h2 className="mt-3 font-bold">No ongoing games yet</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Start a board-first annotation when you are ready.
      </p>
      <Button asChild variant="outline" className="mt-5 rounded-xl">
        <Link to="/new-game">Create a game</Link>
      </Button>
    </div>
  );
}
