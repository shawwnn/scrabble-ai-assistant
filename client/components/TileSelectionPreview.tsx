import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { TileSelectionPreview as TileSelectionPreviewState } from "@/hooks/useTileSelectionPreview";

type Props = { preview: TileSelectionPreviewState | null };

export default function TileSelectionPreview({ preview }: Props) {
  if (!preview || typeof document === "undefined") return null;

  const style = {
    "--selection-x": `${preview.x}px`,
    "--selection-y": `${preview.y}px`,
  } as CSSProperties;

  return createPortal(
    <div
      aria-hidden="true"
      className="tile-selection-preview"
      style={style}
    >
      <span>{preview.letter}</span>
      <small>{preview.points}</small>
    </div>,
    document.body,
  );
}
