import type { PlacementAnalysisResponse } from "@shared/api";
import { describe, expect, it, vi } from "vitest";
import { requestWordPlacements } from "@/lib/analyze-api";
import {
  cancelPendingPlacementQueries,
  loadCachedWordPlacements,
} from "./placement-query-cache";

vi.mock("@/lib/analyze-api", () => ({ requestWordPlacements: vi.fn() }));

describe("placement query cache", () => {
  it("keeps a request shared with the board when the results close", async () => {
    const request = {
      board: [],
      rack: ["P", "O", "I"],
      dictionary: "CSW2024" as const,
      word: "POI",
    };
    let finishBoardRequest!: (result: PlacementAnalysisResponse) => void;
    const requestPlacements = vi.mocked(requestWordPlacements);
    requestPlacements
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finishBoardRequest = resolve;
          }),
      )
      .mockImplementationOnce(
        (_request, options) =>
          new Promise((_resolve, reject) => {
            options?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          }),
      );

    const expanded = loadCachedWordPlacements(request);
    const boardPreview = loadCachedWordPlacements(request, { keepAlive: true });
    const other = loadCachedWordPlacements({ ...request, word: "OP" });
    const cancellation = expect(other).rejects.toMatchObject({
      name: "AbortError",
    });

    cancelPendingPlacementQueries();
    await cancellation;
    expect(boardPreview).toBe(expanded);
    expect(requestPlacements.mock.calls[0][1]?.signal?.aborted).toBe(false);

    finishBoardRequest({
      ...request,
      mode: "placements",
      placements: [],
      totalPlacements: 0,
    });
    await expect(boardPreview).resolves.toEqual([]);
    await expect(loadCachedWordPlacements(request)).resolves.toEqual([]);
    expect(requestPlacements).toHaveBeenCalledTimes(2);
  });
});
