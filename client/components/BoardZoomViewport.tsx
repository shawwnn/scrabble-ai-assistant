import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  BOARD_ZOOM_SCALE,
  getBoardZoomOffset,
} from "@/lib/board-zoom";
import BoardZoomControl from "@/components/BoardZoomControl";
import { useBoardZoom } from "@/hooks/useBoardZoom";

type Props = { children: ReactNode; className?: string };

export default function BoardZoomViewport({ children, className = "" }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoom = useBoardZoom(viewportRef);
  const { mode, focus } = zoom;
  const [offset, setOffset] = useState({ x: 0, y: 0 });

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
      className={`relative min-w-0 overflow-hidden touch-manipulation ${className}`}
      data-board-zoom-mode={mode}
      onPointerDown={zoom.handlePointerDown}
      onPointerMove={zoom.handlePointerMove}
      onPointerUp={zoom.handlePointerUp}
      onPointerCancel={zoom.cancelPointer}
      onPointerLeave={zoom.cancelPointer}
      onClickCapture={zoom.handleClickCapture}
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
