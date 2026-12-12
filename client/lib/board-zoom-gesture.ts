import type { BoardZoomMode, BoardZoomPoint } from "@/lib/board-zoom";

export const BOARD_DOUBLE_TAP_WINDOW_MS = 300;
export const BOARD_DOUBLE_TAP_DISTANCE_PX = 24;

export type BoardZoomTap = { time: number; x: number; y: number; focus: BoardZoomPoint };
export type BoardZoomGestureState = { mode: BoardZoomMode; lastTap: BoardZoomTap | null };
export type BoardZoomGestureResult = {
  state: BoardZoomGestureState;
  suppressClick: boolean;
  focus: BoardZoomPoint | null;
};

export function createBoardZoomGestureState(
  mode: BoardZoomMode = "full",
): BoardZoomGestureState {
  return { mode, lastTap: null };
}

function isDoubleTap(previous: BoardZoomTap, current: BoardZoomTap): boolean {
  const elapsed = current.time - previous.time;
  const distance = Math.hypot(current.x - previous.x, current.y - previous.y);
  return elapsed >= 0 && elapsed <= BOARD_DOUBLE_TAP_WINDOW_MS &&
    distance <= BOARD_DOUBLE_TAP_DISTANCE_PX;
}

export function cancelBoardZoomTap(
  state: BoardZoomGestureState,
): BoardZoomGestureState {
  return { ...state, lastTap: null };
}

export function registerBoardZoomTap(
  state: BoardZoomGestureState,
  tap: BoardZoomTap,
): BoardZoomGestureResult {
  if (!state.lastTap || !isDoubleTap(state.lastTap, tap)) {
    return {
      state: { ...state, lastTap: tap },
      suppressClick: false,
      focus: null,
    };
  }

  const mode = state.mode === "full" ? "focused" : "full";
  return {
    state: { mode, lastTap: null },
    suppressClick: true,
    focus: mode === "focused" ? tap.focus : null,
  };
}
