import type { GameFinalResult } from "@shared/game";

type ResultPlayer = { id: string; name: string };

export default function GameResultCard({
  result,
  user,
  opponent,
}: {
  result: GameFinalResult;
  user: ResultPlayer;
  opponent: ResultPlayer;
}) {
  const userWon = result.winnerPlayerId === user.id;
  const opponentWon = result.winnerPlayerId === opponent.id;
  const winnerName = userWon ? user.name : opponent.name;
  const loserName = userWon ? opponent.name : user.name;
  const headline = result.isTie ? "Game tied" : `${winnerName} wins!`;
  const detail =
    result.kind === "resignation"
      ? `${loserName} resigned the game.`
      : "The game ended after the final consecutive passes.";

  return (
    <section
      aria-live="assertive"
      aria-label="Final game result"
      className="overflow-hidden rounded-2xl border border-primary/20 bg-card shadow-sm"
    >
      <div className="bg-primary/10 px-4 py-4 text-center sm:px-6">
        <p className="text-xl font-extrabold uppercase tracking-[0.12em] text-primary">
          {headline}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
      </div>
      <div className="grid grid-cols-2 divide-x divide-border px-4 py-4 sm:px-6">
        <ResultScore
          name={user.name}
          score={result.userScore}
          winner={userWon}
          side="start"
        />
        <ResultScore
          name={opponent.name}
          score={result.opponentScore}
          winner={opponentWon}
          side="end"
        />
      </div>
      <div className="grid gap-2 border-t border-border bg-muted/40 px-4 py-3 text-sm sm:grid-cols-2 sm:px-6">
        <ResultAdjustment
          label={`${user.name}'s unused tiles`}
          points={result.userUnplayedPoints}
          adjustment={result.userScoreAdjustment}
        />
        <ResultAdjustment
          label={`${opponent.name}'s unused tiles`}
          points={result.opponentUnplayedPoints}
          adjustment={result.opponentScoreAdjustment}
        />
      </div>
    </section>
  );
}

function ResultScore({
  name,
  score,
  winner,
  side,
}: {
  name: string;
  score: number;
  winner: boolean;
  side: "start" | "end";
}) {
  return (
    <div className={`px-2 ${side === "end" ? "text-right" : "text-left"}`}>
      <p className="truncate text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {winner ? "Winner" : name}
      </p>
      <p className="mt-1 truncate text-sm font-semibold">{name}</p>
      <p
        className={`game-result-score mt-1 text-3xl font-extrabold ${winner ? "text-primary" : "text-foreground"}`}
      >
        {score}
      </p>
    </div>
  );
}

function ResultAdjustment({
  label,
  points,
  adjustment,
}: {
  label: string;
  points: number | null;
  adjustment: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-background/70 px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="shrink-0 font-semibold">
        {points === null ? "Unknown" : `${points} pts`}
        {adjustment !== 0 && (
          <span className="ml-1 text-xs text-muted-foreground">
            ({adjustment > 0 ? "+" : ""}
            {adjustment})
          </span>
        )}
      </span>
    </div>
  );
}
