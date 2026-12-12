import { describe, expect, it } from "vitest";
import {
  BOARD_ZOOM_SCALE,
  clampBoardZoomOffset,
  getBoardZoomFocus,
  getBoardZoomOffset,
} from "@/lib/board-zoom";

const square = { left: 10, top: 20, width: 80, height: 80 };

describe("board zoom geometry", () => {
  it("uses the confirmed fixed scale", () => {
    expect(BOARD_ZOOM_SCALE).toBe(1.7);
  });

  it("normalizes a pointer position inside the board", () => {
    expect(getBoardZoomFocus(50, 60, square)).toEqual({ x: 0.5, y: 0.5 });
  });

  it("centers the tapped point in the scaled board", () => {
    expect(getBoardZoomOffset(100, 100, 100, 100, { x: 0.5, y: 0.5 })).toEqual({
      x: -35,
      y: -35,
    });
  });

  it("clamps focus at the board corners", () => {
    expect(getBoardZoomOffset(100, 100, 100, 100, { x: 0, y: 0 })).toEqual({
      x: 0,
      y: 0,
    });
    expect(getBoardZoomOffset(100, 100, 100, 100, { x: 1, y: 1 })).toEqual({
      x: -70,
      y: -70,
    });
  });

  it("clamps swipe offsets to the scaled board edges", () => {
    expect(clampBoardZoomOffset(100, 100, 100, 100, { x: 10, y: -100 })).toEqual({
      x: 0,
      y: -70,
    });
    expect(clampBoardZoomOffset(100, 100, 100, 100, { x: -100, y: 10 })).toEqual({
      x: -70,
      y: 0,
    });
  });
});
