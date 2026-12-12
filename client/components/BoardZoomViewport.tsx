import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  BOARD_ZOOM_SCALE,
  clampBoardZoomOffset,
  getBoardZoomOffset,
} from "@/lib/board-zoom";
import BoardZoomControl from "@/components/BoardZoomControl";
import { useBoardZoom } from "@/hooks/useBoardZoom";

type Props = { children: ReactNode; className?: string };
type PanCandidate = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  moved: boolean;
};

const BOARD_PAN_THRESHOLD_PX = 8;

function isZoomControlTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement &&
    Boolean(target.closest("[data-board-zoom-control]"));
}

export default function BoardZoomViewport({ children, className = "" }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoom = useBoardZoom(viewportRef);
  const { mode, focus } = zoom;
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const panCandidate = useRef<PanCandidate | null>(null);
  const suppressPanClick = useRef(false);

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    zoom.handlePointerDown(event);
    suppressPanClick.current = false;
    if (mode !== "focused" || !event.isPrimary || isZoomControlTarget(event.target)) {
      panCandidate.current = null;
      return;
    }
    panCandidate.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      moved: false,
    };
  }, [mode, zoom.handlePointerDown]);

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    zoom.handlePointerMove(event);
    const candidate = panCandidate.current;
    if (mode !== "focused" || !candidate || candidate.pointerId !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - candidate.startX, event.clientY - candidate.startY);
    if (!candidate.moved && distance < BOARD_PAN_THRESHOLD_PX) return;
    if (!candidate.moved) {
      candidate.moved = true;
      zoom.cancelPointer();
    }
    const deltaX = event.clientX - candidate.lastX;
    const deltaY = event.clientY - candidate.lastY;
    candidate.lastX = event.clientX;
    candidate.lastY = event.clientY;
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    if (!viewport || !stage) return;
    suppressPanClick.current = true;
    setOffset((current) => clampBoardZoomOffset(
      viewport.clientWidth,
      viewport.clientHeight,
      stage.offsetWidth,
      stage.offsetHeight,
      { x: current.x + deltaX, y: current.y + deltaY },
    ));
  }, [mode, zoom.cancelPointer, zoom.handlePointerMove]);

  const handlePointerUp = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const candidate = panCandidate.current;
    panCandidate.current = null;
    if (candidate?.pointerId === event.pointerId && candidate.moved) {
      suppressPanClick.current = true;
    }
    zoom.handlePointerUp(event);
  }, [zoom.handlePointerUp]);

  const handlePointerCancel = useCallback(() => {
    panCandidate.current = null;
    zoom.cancelPointer();
  }, [zoom.cancelPointer]);

  const handleClickCapture = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressPanClick.current) {
      suppressPanClick.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    zoom.handleClickCapture(event);
  }, [zoom.handleClickCapture]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    const updateOffset = () => {
      if (mode !== "focused" || !focus) return setOffset({ x: 0, y: 0 });
      if (!viewport || !stage) return;
      setOffset(
        getBoardZoomOffset(viewport.clientWidth, viewport.clientHeight, stage.offsetWidth, stage.offsetHeight, focus),
      );
    };
    updateOffset();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateOffset);
    if (viewport) observer.observe(viewport);
    if (stage) observer.observe(stage);
    return () => observer.disconnect();
  }, [focus, mode]);

  const transform =
    mode === "focused"
      ? `translate(${offset.x}px, ${offset.y}px) scale(${BOARD_ZOOM_SCALE})`
      : "none";

  return (
    <div
      ref={viewportRef}
      className={[
        "relative min-w-0 overflow-hidden",
        mode === "focused" ? "touch-none" : "touch-manipulation",
        className,
      ].join(" ")}
      data-board-zoom-mode={mode}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onClickCapture={handleClickCapture}
    >
      <BoardZoomControl focused={mode === "focused"} onToggle={zoom.toggle} />
      <div
        ref={stageRef}
        className="board-zoom-stage origin-top-left"
        style={{ transform, transformOrigin: "top left" }}
      >
        {children}
      </div>
    </div>
  );
}
