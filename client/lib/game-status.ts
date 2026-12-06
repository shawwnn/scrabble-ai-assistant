import type { GameParticipantRole } from "@shared/game";

export type GameStatusPlayer = {
  id: string;
  role: GameParticipantRole;
  name: string;
};

export type GameStatusTurn = {
  playerId: string;
  playerName: string;
  turnNumber: number;
  move: unknown;
  words: readonly string[];
  score: number;
  actionType: "play" | "exchange" | "pass";
  hook?: string | null;
};

export type GameStatusSnapshot =
  | { state: "loading" }
  | { state: "error"; message: string }
  | {
      state: "ready";
      currentPlayerId: string | null;
      players: readonly GameStatusPlayer[];
      turns: readonly GameStatusTurn[];
    };

export type GameStatusMessage =
  | { kind: "loading"; message: string }
  | { kind: "error"; message: string }
  | { kind: "unavailable"; message: string }
  | { kind: "current-turn"; message: string }
  | { kind: "last-move"; message: string; turnNumber: number };

export function getLatestCompletedTurn(
  turns: readonly GameStatusTurn[],
): GameStatusTurn | null {
  return turns.reduce<GameStatusTurn | null>(
    (latest, turn) =>
      !latest || turn.turnNumber > latest.turnNumber ? turn : latest,
    null,
  );
}

export function getInitialTurnMessage(
  currentPlayer: GameStatusPlayer | undefined,
): string {
  if (currentPlayer?.role === "user") return "My Turn";
  if (currentPlayer?.role === "opponent") return "Opponent’s Turn";
  return "Turn unavailable";
}

export function formatMoveMessage(
  turn: GameStatusTurn,
  actor: GameStatusPlayer | undefined,
): string {
  const actorLabel =
    actor?.role === "user"
      ? "You"
      : actor?.name.trim() || turn.playerName.trim() || "Opponent";

  if (turn.actionType === "pass") return `${actorLabel} passed`;

  if (turn.actionType === "exchange") {
    const count = getExchangeCount(turn.move);
    if (count === null) return `${actorLabel} exchanged tiles`;
    return `${actorLabel} exchanged ${count} tile${count === 1 ? "" : "s"}`;
  }

  const allWords = turn.words.filter((word) => word.trim());
  const hookWords = parseHookWords(turn.hook);
  const hookWordSet = new Set(hookWords.map((word) => word.toUpperCase()));
  // `words` contains every word formed for scoring/history, while `hook` is
  // persisted separately. Keep the status sentence focused on the played
  // line so a cross-word is not displayed twice.
  const playedWords = allWords.filter(
    (word) => !hookWordSet.has(word.toUpperCase()),
  );
  const words =
    (playedWords.length ? playedWords : allWords).join(", ") || "a move";
  const points = Number.isFinite(turn.score) ? turn.score : 0;
  const hookLabel = formatHookLabel(turn.hook);
  return `${actorLabel} played ${words} for ${points} point${points === 1 ? "" : "s"}${hookLabel}`;
}

export function getGameStatusMessage(
  snapshot: GameStatusSnapshot,
): GameStatusMessage {
  if (snapshot.state === "loading")
    return { kind: "loading", message: "Loading game status…" };
  if (snapshot.state === "error")
    return { kind: "error", message: snapshot.message };

  const latestTurn = getLatestCompletedTurn(snapshot.turns);
  if (latestTurn) {
    const actor = snapshot.players.find(
      (player) => player.id === latestTurn.playerId,
    );
    return {
      kind: "last-move",
      message: formatMoveMessage(latestTurn, actor),
      turnNumber: latestTurn.turnNumber,
    };
  }

  const currentPlayer = snapshot.players.find(
    (player) => player.id === snapshot.currentPlayerId,
  );
  const message = getInitialTurnMessage(currentPlayer);
  return message === "Turn unavailable"
    ? { kind: "unavailable", message }
    : { kind: "current-turn", message };
}

function getExchangeCount(move: unknown): number | null {
  if (!move || typeof move !== "object") return null;
  const data = move as Record<string, unknown>;
  for (const key of ["returned", "tileIds", "letters"]) {
    if (Array.isArray(data[key])) return data[key].length;
  }
  return null;
}

function formatHookLabel(hook: string | null | undefined): string {
  const hookWords = parseHookWords(hook);
  if (!hookWords.length) return "";
  return ` · Hook${hookWords.length === 1 ? "" : "s"}: ${hookWords.join(", ")}`;
}

function parseHookWords(hook: string | null | undefined): string[] {
  return (hook ?? "")
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);
}
