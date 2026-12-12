import { describe, expect, it } from "vitest";
import {
  cancelBoardZoomTap,
  createBoardZoomGestureState,
  registerBoardZoomTap,
} from "@/lib/board-zoom-gesture";

function tap(time: number, x = 50, y = 50) {
  return { time, x, y, focus: { x: x / 100, y: y / 100 } };
}

describe("board zoom gesture state", () => {
  it("enters focused mode and suppresses the second click", () => {
    const first = registerBoardZoomTap(createBoardZoomGestureState(), tap(0));
    const second = registerBoardZoomTap(first.state, tap(200));

    expect(second.state.mode).toBe("focused");
    expect(second.suppressClick).toBe(true);
    expect(second.focus).toEqual({ x: 0.5, y: 0.5 });
  });

  it("exits focused mode on the next double tap", () => {
    const full = createBoardZoomGestureState("focused");
    const first = registerBoardZoomTap(full, tap(0));
    const second = registerBoardZoomTap(first.state, tap(200));

    expect(second.state.mode).toBe("full");
    expect(second.focus).toBeNull();
  });

  it("rejects late and distant second taps", () => {
    const first = registerBoardZoomTap(createBoardZoomGestureState(), tap(0));
    const late = registerBoardZoomTap(first.state, tap(301));
    const distant = registerBoardZoomTap(late.state, tap(400, 80, 50));

    expect(late.suppressClick).toBe(false);
    expect(distant.suppressClick).toBe(false);
  });

  it("cancels a tap candidate after movement", () => {
    const first = registerBoardZoomTap(createBoardZoomGestureState(), tap(0));
    const cancelled = cancelBoardZoomTap(first.state);
    const next = registerBoardZoomTap(cancelled, tap(100));

    expect(next.suppressClick).toBe(false);
    expect(next.state.mode).toBe("full");
  });
});
