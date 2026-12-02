import { useState } from "react";
import { ArrowLeft, Check, Play, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ScrabbleBoard from "@/components/ScrabbleBoard";
import { createPersistedGame } from "@/lib/game-api";
import type { FirstPlayerRole } from "@shared/game";

export default function GameSetup() {
  const navigate = useNavigate();
  const [opponentName, setOpponentName] = useState("Opponent");
  const [firstPlayer, setFirstPlayer] = useState<FirstPlayerRole>("user");
  const [dictionary, setDictionary] = useState<"TWL" | "CSW">("TWL");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startGame = async () => {
    setCreating(true);
    setError(null);
    try {
      const game = await createPersistedGame({
        opponentName,
        firstPlayer,
        dictionary,
      });
      navigate(`/games/${game.id}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to start this game.",
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-3 pb-4 sm:space-y-5">
      <header className="flex items-center justify-between gap-3 px-3 pt-2 sm:px-0 sm:pt-0">
        <Link
          to="/games"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Games
        </Link>
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          New annotated game
        </span>
      </header>

      <section className="space-y-3 px-3 sm:px-0">
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <PlayerPreview
            label="You"
            name="Your game"
            active={firstPlayer === "user"}
          />
          <PlayerPreview
            label="Opponent"
            name={opponentName.trim() || "Opponent"}
            active={firstPlayer === "opponent"}
          />
        </div>
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <p className="text-sm font-bold">Set up on the board</p>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Your name stays on the left. Add the opponent before the first turn;
            you can annotate both sides as the game unfolds.
          </p>
          <label className="mt-4 block text-sm font-semibold">
            Opponent name
            <Input
              value={opponentName}
              onChange={(event) => setOpponentName(event.target.value)}
              maxLength={80}
              className="mt-2 h-11 rounded-xl"
            />
          </label>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <fieldset>
              <legend className="text-sm font-semibold">First turn</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <ChoiceButton
                  selected={firstPlayer === "user"}
                  onClick={() => setFirstPlayer("user")}
                >
                  You
                </ChoiceButton>
                <ChoiceButton
                  selected={firstPlayer === "opponent"}
                  onClick={() => setFirstPlayer("opponent")}
                >
                  Opponent
                </ChoiceButton>
              </div>
            </fieldset>
            <label className="text-sm font-semibold">
              Dictionary
              <select
                value={dictionary}
                onChange={(event) =>
                  setDictionary(event.target.value as "TWL" | "CSW")
                }
                className="mt-2 flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="TWL">TWL — North American English</option>
                <option value="CSW">CSW — International English</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-2 shadow-sm sm:p-4">
        <div className="mb-2 flex items-center justify-between px-1">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Current board
            </p>
            <p className="text-sm font-bold">The game starts here</p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold text-muted-foreground">
            Setup
          </span>
        </div>
        <ScrabbleBoard board={{}} />
      </section>

      <div className="sticky bottom-2 z-20 px-3 sm:static sm:px-0">
        {error && (
          <p
            role="alert"
            className="mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
          >
            {error}
          </p>
        )}
        <Button
          onClick={startGame}
          disabled={creating}
          className="h-12 w-full rounded-xl text-base font-extrabold shadow-lg sm:w-auto sm:px-7"
        >
          <Play className="h-4 w-4" /> {creating ? "Starting…" : "Start game"}
        </Button>
      </div>
    </div>
  );
}

function PlayerPreview({
  label,
  name,
  active,
}: {
  label: string;
  name: string;
  active: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-3 sm:p-4 ${active ? "border-primary/30 bg-primary/5" : "border-border bg-card"}`}
    >
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {name[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] text-muted-foreground">{label}</p>
          <p className="truncate text-sm font-semibold">{name}</p>
        </div>
        <strong className="text-xl text-muted-foreground">—</strong>
      </div>
    </div>
  );
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-11 rounded-lg border px-3 text-sm font-semibold transition ${selected ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground hover:bg-muted"}`}
    >
      {selected && <Check className="mr-1 inline h-3.5 w-3.5" />}
      {children}
    </button>
  );
}
