import { describe, expect, it } from "vitest";
import * as store from "./guest-practice-store";

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => values.set(key, value),
  removeItem: (key: string) => values.delete(key),
};

describe("guest practice store", () => it("persists, touches, expires, and clears", () => {
  store.clearGuestPracticeSession(storage);
  const started = store.startGuestPracticeSession(100, storage);
  expect(store.loadGuestPracticeSession(100, storage)).toEqual(started);
  expect(store.touchGuestPracticeSession(200, storage)?.lastActivityAt).toBe(200);
  expect(store.loadGuestPracticeSession(200 + store.GUEST_IDLE_MS, storage)).toBeNull();
  expect(values.size).toBe(0);
}));
