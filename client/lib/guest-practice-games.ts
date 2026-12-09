import type { CreateGameInput, UserGameSummary } from "@shared/game";
import { standardTileDistribution, tilePoints } from "@shared/tiles";
import type { PersistedGame } from "./game-api";
import { GUEST_GAMES_KEY, loadGuestPracticeSession, startGuestPracticeSession } from "./guest-practice-store";

const browserStorage = () =>
  typeof window === "undefined" ? null : window.localStorage;
const randomId = () =>
  globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
const readGames = () => {
  const raw = browserStorage()?.getItem(GUEST_GAMES_KEY);
  return raw ? (JSON.parse(raw) as PersistedGame[]) : [];
};
function createBag() {
  return Object.entries(standardTileDistribution).flatMap(([letter, count]) =>
    Array.from({ length: count }, () => ({
      id: `tile-${randomId()}`,
      letter,
      points: tilePoints[letter] ?? 0,
      ...(letter === "?" ? { wildcard: true } : {}),
    })),
  ).sort(() => Math.random() - 0.5);
}
const createPlayer = (id, role, name, turnOrder) => ({
  id, role, name, score: 0, rack: role === "user" ? [] : null, turnOrder,
});
export function createGuestPracticeGame(input: CreateGameInput): PersistedGame {
  loadGuestPracticeSession() ?? startGuestPracticeSession();
  const userId = randomId();
  const opponentId = randomId();
  const first = input.firstPlayer === "opponent" ? opponentId : userId;
  const opponentName = input.opponentName?.trim() || "Opponent";
  const bag = createBag();
  const game = {
    id: `practice_${randomId()}`, status: "ongoing" as const,
    dictionary: input.dictionary ?? "CSW", opponentName, currentPlayerId: first,
    passStreak: 0, endedReason: null, endedBy: null, endedAt: null, board: {},
    bag, bagCount: bag.length,
    players: [
      createPlayer(userId, "user", "You", input.firstPlayer === "opponent" ? 2 : 1),
      createPlayer(opponentId, "opponent", opponentName, input.firstPlayer === "opponent" ? 1 : 2),
    ],
    turns: [],
  } satisfies PersistedGame;
  browserStorage()?.setItem(GUEST_GAMES_KEY, JSON.stringify([...readGames(), game]));
  return game;
}
export function loadGuestPracticeGame(id: string) {
  return loadGuestPracticeSession()
    ? readGames().find((game) => game.id === id) ?? null
    : null;
}

export function listGuestPracticeGames(
  status: "ongoing" | "completed",
): UserGameSummary[] {
  if (!loadGuestPracticeSession()) return [];
  return readGames()
    .filter((game) => game.status === status)
    .map((game) => {
      const user = game.players.find((player) => player.role === "user");
      const opponent = game.players.find((player) => player.role === "opponent");
      const current = game.players.find(
        (player) => player.id === game.currentPlayerId,
      );
      return {
        id: game.id,
        status: game.status,
        isPinned: false,
        opponentName: game.opponentName,
        currentPlayerId: game.currentPlayerId,
        currentPlayerRole: current?.role ?? null,
        userScore: user?.score ?? 0,
        opponentScore: opponent?.score ?? 0,
        turnCount: game.turns.length,
        endedReason: null,
        endedAt: game.endedAt,
        updatedAt:
          game.turns[game.turns.length - 1]?.createdAt ?? new Date().toISOString(),
      };
    });
}

export function deleteGuestPracticeGame(id: string) {
  if (!loadGuestPracticeSession()) return;
  browserStorage()?.setItem(
    GUEST_GAMES_KEY,
    JSON.stringify(readGames().filter((game) => game.id !== id)),
  );
}

export function setGuestPracticeGameRack(
  id: string,
  playerId: string,
  tileIds: string[],
): PersistedGame {
  const game = loadGuestPracticeGame(id);
  const player = game?.players.find((candidate) => candidate.id === playerId);
  if (!game || !player) throw new Error("Practice game not found or expired.");
  if (game.currentPlayerId !== playerId || player.role !== "user")
    throw new Error("It is not this player's turn.");
  const selected = tileIds.map((tileId) =>
    game.bag.find((tile) => tile.id === tileId),
  );
  if (selected.some((tile) => !tile))
    throw new Error("Every selected tile must come from the tile bag.");
  const tiles = selected.filter((tile): tile is NonNullable<typeof tile> => Boolean(tile));
  const selectedIds = new Set(tileIds);
  const nextGame = {
    ...game,
    bag: game.bag.filter((tile) => !selectedIds.has(tile.id)),
    bagCount: game.bag.length - tiles.length,
    players: game.players.map((candidate) =>
      candidate.id === playerId
        ? { ...candidate, rack: [...(candidate.rack ?? []), ...tiles] }
        : candidate,
    ),
  };
  browserStorage()?.setItem(
    GUEST_GAMES_KEY,
    JSON.stringify(readGames().map((candidate) => candidate.id === id ? nextGame : candidate)),
  );
  return nextGame;
}
