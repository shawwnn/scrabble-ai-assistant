import type { Move, PlacementAnalysisRequest } from "@shared/api";
import { requestWordPlacements } from "@/lib/analyze-api";

const MAX_CONCURRENT_REQUESTS = 2;
const MAX_CACHE_ENTRIES = 20;

type QueueItem = {
  id: number;
  request: PlacementAnalysisRequest;
  resolve: (placements: Move[]) => void;
  reject: (reason: unknown) => void;
  controller: AbortController;
};

const completed = new Map<string, Move[]>();
const pending = new Map<string, Promise<Move[]>>();
const queued = new Map<string, QueueItem>();
// The board may keep a shared request running after the results overlay closes.
const keptAlive = new Set<string>();
const activeControllers = new Map<
  string,
  { controller: AbortController; id: number }
>();
let activeRequestCount = 0;
let nextRequestId = 1;

function requestKey(request: PlacementAnalysisRequest): string {
  const board = [...request.board].sort(
    (left, right) =>
      left.row - right.row ||
      left.col - right.col ||
      left.letter.localeCompare(right.letter),
  );
  return JSON.stringify({
    board,
    rack: [...request.rack].sort(),
    dictionary: request.dictionary,
    word: request.word.toUpperCase(),
    allowInvalidBoardWords: Boolean(request.allowInvalidBoardWords),
  });
}

function touch(key: string, placements: Move[]): Move[] {
  completed.delete(key);
  completed.set(key, placements);
  return placements;
}

function remember(key: string, placements: Move[]): void {
  touch(key, placements);
  while (completed.size > MAX_CACHE_ENTRIES) {
    const oldestKey = completed.keys().next().value;
    if (oldestKey === undefined) return;
    completed.delete(oldestKey);
  }
}

function createAbortError(): Error {
  const error = new Error("Placement request cancelled.");
  error.name = "AbortError";
  return error;
}

function drainQueue(): void {
  while (activeRequestCount < MAX_CONCURRENT_REQUESTS && queued.size > 0) {
    const next = queued.entries().next().value as
      | [string, QueueItem]
      | undefined;
    if (!next) return;

    const [key, item] = next;
    queued.delete(key);
    activeRequestCount += 1;
    activeControllers.set(key, { controller: item.controller, id: item.id });
    const sharedPromise = pending.get(key);

    void requestWordPlacements(item.request, {
      signal: item.controller.signal,
    })
      .then(
        (result) => {
          const placements = result.placements;
          remember(key, placements);
          item.resolve(placements);
        },
        (reason) => item.reject(reason),
      )
      .finally(() => {
        activeRequestCount -= 1;
        if (activeControllers.get(key)?.id === item.id) {
          activeControllers.delete(key);
        }
        if (pending.get(key) === sharedPromise) {
          pending.delete(key);
          keptAlive.delete(key);
        }
        drainQueue();
      });
  }
}

export function loadCachedWordPlacements(
  request: PlacementAnalysisRequest,
  { keepAlive = false }: { keepAlive?: boolean } = {},
): Promise<Move[]> {
  const key = requestKey(request);
  const cached = completed.get(key);
  if (cached) return Promise.resolve(touch(key, cached));

  if (keepAlive) keptAlive.add(key);
  const existing = pending.get(key);
  if (existing) return existing;

  const promise = new Promise<Move[]>((resolve, reject) => {
    queued.set(key, {
      id: nextRequestId++,
      request,
      resolve,
      reject,
      controller: new AbortController(),
    });
  });
  pending.set(key, promise);
  drainQueue();
  return promise;
}

export function cancelPendingPlacementQueries(): void {
  for (const [key, item] of queued) {
    if (keptAlive.has(key)) continue;
    queued.delete(key);
    pending.delete(key);
    item.reject(createAbortError());
  }
  for (const [key, active] of activeControllers) {
    if (keptAlive.has(key)) continue;
    pending.delete(key);
    active.controller.abort();
  }
}

export function isPlacementQueryAbort(reason: unknown): boolean {
  return reason instanceof Error && reason.name === "AbortError";
}
