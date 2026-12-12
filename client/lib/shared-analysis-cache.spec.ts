import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AnalyzeRequest, AnalyzeResponse } from "@shared/api";

const { requestAnalysis } = vi.hoisted(() => ({ requestAnalysis: vi.fn() }));
vi.mock("@/lib/analyze-api", () => ({ requestAnalysis }));

import {
  clearSharedAnalysisCache,
  requestSharedAnalysis,
} from "./shared-analysis-cache";

const request: AnalyzeRequest = {
  board: [],
  rack: ["A"],
  dictionaries: ["CSW2024"],
};
const response = { board: [], rack: ["A"] } as AnalyzeResponse;

describe("shared Analyze cache", () => {
  beforeEach(() => {
    clearSharedAnalysisCache();
    requestAnalysis.mockReset();
    requestAnalysis.mockResolvedValue(response);
  });

  it("reuses a completed position result", async () => {
    await requestSharedAnalysis(request);
    await requestSharedAnalysis({ ...request, rack: ["A"] });
    expect(requestAnalysis).toHaveBeenCalledTimes(1);
  });

  it("invalidates when the board or rack changes", async () => {
    await requestSharedAnalysis(request);
    await requestSharedAnalysis({ ...request, rack: ["B"] });
    await requestSharedAnalysis({
      ...request,
      board: [{ row: 7, col: 7, letter: "A" }],
    });
    expect(requestAnalysis).toHaveBeenCalledTimes(3);
  });
});
