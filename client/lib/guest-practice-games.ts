import type { CreateGameInput } from "@shared/game";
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
