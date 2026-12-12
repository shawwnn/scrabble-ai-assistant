import { useCallback, useState } from "react";
import type { BoardZoomPoint } from "@/lib/board-zoom";
import {
  createBoardZoomGestureState,
  type BoardZoomGestureState,
} from "@/lib/board-zoom-gesture";

export function useBoardZoom() {
  const [gesture, setGesture] = useState<BoardZoomGestureState>(
    createBoardZoomGestureState,
  );
  const [focus, setFocus] = useState<BoardZoomPoint | null>(null);
  const toggle = useCallback(() => {
    const mode = gesture.mode === "full" ? "focused" : "full";
    setGesture({ mode, lastTap: null });
    setFocus(mode === "focused" ? { x: 0.5, y: 0.5 } : null);
  }, [gesture.mode]);

  return { mode: gesture.mode, focus, gesture, setFocus, setGesture, toggle };
}
