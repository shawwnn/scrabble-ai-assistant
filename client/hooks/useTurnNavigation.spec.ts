import { describe, expect, it } from "vitest";
import { getTurnNavigationState } from "./useTurnNavigation";

describe("turn navigation state", () => {
  it("treats the extra position after completed turns as the ongoing current state", () => {
    expect(
      getTurnNavigationState({ itemCount: 3, position: 3, mode: "ongoing" }),
    ).toMatchObject({
      totalPositions: 4,
      isCurrent: true,
      isLatest: true,
      isHistorical: false,
      canPrevious: true,
      canNext: false,
    });
  });

  it("allows returning from an ongoing historical turn", () => {
    expect(
      getTurnNavigationState({ itemCount: 3, position: 1, mode: "ongoing" }),
    ).toMatchObject({
      canReturnToCurrent: true,
      isHistorical: true,
      canPrevious: true,
      canNext: true,
    });
  });

  it("keeps reference navigation within the recorded turns", () => {
    expect(
      getTurnNavigationState({ itemCount: 3, position: 2, mode: "reference" }),
    ).toMatchObject({
      totalPositions: 3,
      isLatest: true,
      canNext: false,
      canReturnToCurrent: false,
    });
  });

  it("does not create navigation positions for an empty list", () => {
    expect(
      getTurnNavigationState({ itemCount: 0, position: 0, mode: "completed" }),
    ).toMatchObject({
      totalPositions: 0,
      canPrevious: false,
      canNext: false,
    });
  });

  it("blocks previous and next while the live turn has a selected preview", () => {
    expect(
      getTurnNavigationState({
        itemCount: 3,
        position: 3,
        mode: "ongoing",
        canNavigate: false,
      }),
    ).toMatchObject({
      isCurrent: true,
      canPrevious: false,
      canNext: false,
    });
  });

  it("keeps historical ongoing turns navigable", () => {
    expect(
      getTurnNavigationState({
        itemCount: 3,
        position: 1,
        mode: "ongoing",
        canNavigate: true,
      }),
    ).toMatchObject({
      isHistorical: true,
      canPrevious: true,
      canNext: true,
    });
  });
});
