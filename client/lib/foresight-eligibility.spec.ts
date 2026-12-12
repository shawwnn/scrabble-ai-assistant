import { describe, expect, it } from "vitest";
import {
  getForesightEligibility,
  isForesightEligible,
} from "./foresight-eligibility";

describe("foresight eligibility", () => {
  it("requires Analyze before Foresight", () => {
    expect(
      getForesightEligibility({ hasAnalyzeResult: false, analyzing: false }),
    ).toBe("analyze-required");
    expect(
      isForesightEligible({ hasAnalyzeResult: false, analyzing: false }),
    ).toBe(false);
  });

  it("does not enable Foresight while Analyze is running", () => {
    expect(
      getForesightEligibility({ hasAnalyzeResult: true, analyzing: true }),
    ).toBe("analyzing");
  });

  it("enables Foresight only with a completed Analyze result", () => {
    expect(
      getForesightEligibility({ hasAnalyzeResult: true, analyzing: false }),
    ).toBe("eligible");
    expect(
      isForesightEligible({ hasAnalyzeResult: true, analyzing: false }),
    ).toBe(true);
  });
});
