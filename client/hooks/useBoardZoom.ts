import {
  useCallback,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { getBoardZoomFocus, type BoardZoomPoint } from "@/lib/board-zoom";
import {
  BOARD_DOUBLE_TAP_DISTANCE_PX,
  cancelBoardZoomTap,
  createBoardZoomGestureState,
  registerBoardZoomTap,
  type BoardZoomGestureState,
} from "@/lib/board-zoom-gesture";

type Candidate = { pointerId: number; x: number; y: number };

function isZoomControl(event: ReactPointerEvent<HTMLDivElement>): boolean {
  return event.target instanceof HTMLElement &&
    Boolean(event.target.closest("[data-board-zoom-control]"));
}

export function useBoardZoom(viewportRef: RefObject<HTMLDivElement>) {
  const [gesture, setGesture] = useState<BoardZoomGestureState>(
    createBoardZoomGestureState,
  );
  const [focus, setFocus] = useState<BoardZoomPoint | null>(null);
  const candidate = useRef<Candidate | null>(null);
  const suppressClick = useRef(false);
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
    if (isZoomControl(event)) {
      candidate.current = null;
      return;
    }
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

  const handlePointerUp = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (isZoomControl(event)) {
      candidate.current = null;
      return;
    }
    const current = candidate.current;
    candidate.current = null;
    if (!current || current.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > BOARD_DOUBLE_TAP_DISTANCE_PX) {
      return cancelPointer();
    }
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const result = registerBoardZoomTap(gesture, {
      time: Date.now(),
      x: event.clientX,
      y: event.clientY,
      focus: getBoardZoomFocus(event.clientX, event.clientY, rect),
    });
    setGesture(result.state);
    if (result.suppressClick) {
      suppressClick.current = true;
      setFocus(result.focus);
    }
  }, [cancelPointer, gesture, viewportRef]);

  const handleClickCapture = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-board-zoom-control]")) {
      suppressClick.current = false;
      return;
    }
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  return {
    mode: gesture.mode,
    focus,
    toggle,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    cancelPointer,
    handleClickCapture,
  };
}
