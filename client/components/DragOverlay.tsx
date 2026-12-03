import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { DragState } from "@/hooks/usePointerDragDrop";

type Props = { dragState?: DragState | null };

export default function DragOverlay({ dragState }: Props) {
  if (!dragState || typeof document === "undefined") return null;
  const { preview, phase } = dragState;
  const invalid = !dragState.target || !dragState.target.valid;
  const style = {
    "--drag-x": `${dragState.x}px`,
    "--drag-y": `${dragState.y}px`,
    "--return-x": `${dragState.startX}px`,
    "--return-y": `${dragState.startY}px`,
  } as CSSProperties;

  return createPortal(
    <div
      aria-hidden="true"
      className={`drag-overlay ${phase === "returning" ? "drag-overlay-returning" : ""} ${invalid ? "drag-overlay-invalid" : "drag-overlay-valid"}`}
      style={style}
    >
      <span className="drag-overlay-letter">{preview.letter}</span>
      <small>{preview.points}</small>
    </div>,
    document.body,
  );
}
