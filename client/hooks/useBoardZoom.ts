import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { BoardZoomPoint } from "@/lib/board-zoom";
import {
  BOARD_DOUBLE_TAP_DISTANCE_PX,
  cancelBoardZoomTap,
  createBoardZoomGestureState,
  type BoardZoomGestureState,
} from "@/lib/board-zoom-gesture";

type Candidate = { pointerId: number; x: number; y: number };

export function useBoardZoom() {
  const [gesture, setGesture] = useState<BoardZoomGestureState>(
    createBoardZoomGestureState,
  );
  const [focus, setFocus] = useState<BoardZoomPoint | null>(null);
  const candidate = useRef<Candidate | null>(null);
  const toggle = useCallback(() => {
    const mode = gesture.mode === "full" ? "focused" : "full";
    setGesture({ mode, lastTap: null });
    setFocus(mode === "focused" ? { x: 0.5, y: 0.5 } : null);
  }, [gesture.mode]);

  const cancelPointer = useCallback(() => {
    candidate.current = null;
    setGesture((current) => cancelBoardZoomTap(current));
  }, []);

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    candidate.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  }, []);

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const current = candidate.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > BOARD_DOUBLE_TAP_DISTANCE_PX) {
      cancelPointer();
    }
  }, [cancelPointer]);

  return { mode: gesture.mode, focus, toggle, handlePointerDown, handlePointerMove, cancelPointer };
}
