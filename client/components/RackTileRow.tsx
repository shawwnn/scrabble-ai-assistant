import type { PointerEvent as ReactPointerEvent } from "react";
import { tilePoints } from "@shared/tiles";
import { normalizeRack } from "@/lib/rack";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  selectedIndex?: number | null;
  draggedIndex?: number | null;
  readOnly?: boolean;
  className?: string;
  ariaLabel?: string;
  onSelectIndex?: (index: number) => void;
  onPointerDown?: (index: number, event: ReactPointerEvent<HTMLElement>) => void;
  onDragStart?: (index: number) => void;
  onDragEnd?: () => void;
  onMoveIndex?: (fromIndex: number, toIndex: number) => void;
  onDropIndex?: (index: number) => void;
};

function tileLabel(letter: string, index: number): string {
  const points = letter === "?" ? 0 : (tilePoints[letter] ?? 0);
  const name = letter === "?" ? "Blank tile" : `${letter} tile`;
  return `${name}, ${points} point${points === 1 ? "" : "s"}, rack position ${index + 1}`;
}

export default function RackTileRow({
  value,
  selectedIndex = null,
  draggedIndex = null,
  readOnly = false,
  className,
  ariaLabel = "Current rack tiles",
  onSelectIndex,
  onPointerDown,
  onDragStart,
  onDragEnd,
  onMoveIndex,
  onDropIndex,
}: Props) {
  const letters = [...normalizeRack(value)];

  return (
    <div className={cn("rack-tile-row", className)} role="group" aria-label={ariaLabel}>
      {Array.from({ length: 7 }, (_, index) => {
        const letter = letters[index];
        if (!letter) {
          return (
            <span
              key={`empty-${index}`}
              aria-label={`Empty rack slot ${index + 1}`}
              data-rack-tile-index={index}
              className="rack-tile-slot"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                onDropIndex?.(index);
              }}
            />
          );
        }

        const points = letter === "?" ? 0 : (tilePoints[letter] ?? 0);
        const tileClassName = cn(
          "rack-tile",
          selectedIndex === index && "rack-tile-selected",
          draggedIndex === index && "rack-tile-dragging",
        );

        if (readOnly) {
          return (
            <span key={`${letter}-${index}`} role="img" aria-label={tileLabel(letter, index)} className={tileClassName}>
              <span className="rack-tile-letter">{letter}</span>
              <small className="rack-tile-points">{points}</small>
            </span>
          );
        }

        return (
          <button
            type="button"
            key={`${letter}-${index}`}
            draggable
            data-rack-tile-index={index}
            aria-label={tileLabel(letter, index)}
            aria-pressed={selectedIndex === index}
            onPointerDown={(event) => onPointerDown?.(index, event)}
            onClick={() => onSelectIndex?.(index)}
            onDragStart={() => onDragStart?.(index)}
            onDragEnd={() => onDragEnd?.()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              onDropIndex?.(index);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" && index > 0) {
                event.preventDefault();
                onMoveIndex?.(index, index - 1);
              }
              if (event.key === "ArrowRight" && index < letters.length - 1) {
                event.preventDefault();
                onMoveIndex?.(index, index + 1);
              }
            }}
            className={tileClassName}
          >
            <span className="rack-tile-letter">{letter}</span>
            <small className="rack-tile-points">{points}</small>
          </button>
        );
      })}
    </div>
  );
}
