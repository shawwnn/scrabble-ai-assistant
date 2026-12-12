import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  BOARD_ZOOM_SCALE,
  getBoardZoomOffset,
  type BoardZoomMode,
  type BoardZoomPoint,
} from "@/lib/board-zoom";
import BoardZoomControl from "@/components/BoardZoomControl";

type Props = { children: ReactNode; className?: string; mode?: BoardZoomMode; focus?: BoardZoomPoint | null };
type BoardZoomProps = Props & { onToggle?: () => void };

export default function BoardZoomViewport(props: BoardZoomProps) {
  const { children, className = "", mode = "full", focus = null, onToggle } = props;
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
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
    <div ref={viewportRef} className={`relative min-w-0 overflow-hidden ${className}`} data-board-zoom-mode={mode}>
      <BoardZoomControl focused={mode === "focused"} onToggle={onToggle} />
      <div
        ref={stageRef}
        className="origin-top-left"
        style={{ transform, transformOrigin: "top left", transition: "transform 160ms ease" }}
      >
        {children}
      </div>
    </div>
  );
}
