import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { tilePoints } from "@shared/tiles";
import type { DragTarget } from "@/hooks/usePointerDragDrop";
import { useHasCoarsePointer } from "@/hooks/use-mobile";
import { normalizeRack } from "@/lib/rack";
import { cn } from "@/lib/utils";

type Props = {
  value?: string;
  tiles?: ReadonlyArray<RackTile>;
  selectedIndex?: number | null;
  selectedIndices?: ReadonlyArray<number>;
  draggedIndex?: number | null;
  readOnly?: boolean;
  showEmptySlots?: boolean;
  variant?: "default" | "compact";
  className?: string;
  ariaLabel?: string;
  getTileClassName?: (tile: RackTile, index: number) => string | undefined;
  getTileStyle?: (tile: RackTile, index: number) => CSSProperties | undefined;
  dragTarget?: DragTarget | null;
  onSelectIndex?: (index: number) => void;
  onPointerDown?: (
    index: number,
    event: ReactPointerEvent<HTMLElement>,
  ) => void;
  onDragStart?: (index: number) => void;
  onDragEnd?: () => void;
  onMoveIndex?: (fromIndex: number, toIndex: number) => void;
  onDropIndex?: (index: number) => void;
};

export type RackTile = {
  letter: string;
  points?: number;
  id?: string;
  wildcard?: boolean;
};

function tileLabel(tile: RackTile, index: number): string {
  const { letter } = tile;
  const points =
    tile.points ?? (letter === "?" ? 0 : (tilePoints[letter] ?? 0));
  const name = letter === "?" ? "Blank tile" : `${letter} tile`;
  return `${name}, ${points} point${points === 1 ? "" : "s"}, rack position ${index + 1}`;
}

export default function RackTileRow({
  value,
  tiles,
  selectedIndex = null,
  selectedIndices = [],
  draggedIndex = null,
  readOnly = false,
  showEmptySlots = true,
  variant = "default",
  className,
  ariaLabel = "Current rack tiles",
  getTileClassName,
  getTileStyle,
  dragTarget = null,
  onSelectIndex,
  onPointerDown,
  onDragStart,
  onDragEnd,
  onMoveIndex,
  onDropIndex,
}: Props) {
  const hasCoarsePointer = useHasCoarsePointer();
  const directManipulationEnabled = !hasCoarsePointer;
  const rackTiles: RackTile[] = tiles
    ? [...tiles]
    : [...normalizeRack(value ?? "")].map((letter) => ({
        letter,
        points: letter === "?" ? 0 : (tilePoints[letter] ?? 0),
      }));

  return (
    <div
      className={cn(
        "rack-tile-row",
        variant === "compact" && "rack-tile-row-compact",
        className,
      )}
      data-tile-hotkeys="true"
      role="group"
      aria-label={ariaLabel}
    >
      {Array.from(
        { length: showEmptySlots ? 7 : rackTiles.length },
        (_, index) => {
          const tile = rackTiles[index];
          if (!tile) {
            return (
              <span
                key={`empty-${index}`}
                aria-label={`Empty rack slot ${index + 1}`}
                data-rack-tile-index={index}
                className={cn(
                  "rack-tile-slot",
                  dragTarget?.kind === "rack" && dragTarget.index === index && dragTarget.valid && "rack-tile-drop-target-valid",
                  dragTarget?.kind === "rack" && dragTarget.index === index && !dragTarget.valid && "rack-tile-drop-target-invalid",
                )}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  onDropIndex?.(index);
                }}
              />
            );
          }

          const points =
            tile.points ??
            (tile.letter === "?" ? 0 : (tilePoints[tile.letter] ?? 0));
          const tileClassName = cn(
            "rack-tile",
            variant === "compact" && "rack-tile-compact",
            (selectedIndex === index || selectedIndices.includes(index)) &&
              "rack-tile-selected",
            draggedIndex === index && "rack-tile-dragging",
            dragTarget?.kind === "rack" && dragTarget.index === index && dragTarget.valid && "rack-tile-drop-target-valid",
            dragTarget?.kind === "rack" && dragTarget.index === index && !dragTarget.valid && "rack-tile-drop-target-invalid",
            getTileClassName?.(tile, index),
          );
          const isSelected =
            selectedIndex === index || selectedIndices.includes(index);

          if (readOnly) {
            return (
              <span
                key={`${tile.id ?? tile.letter}-${index}`}
                role="img"
                aria-label={tileLabel(tile, index)}
                className={tileClassName}
                style={getTileStyle?.(tile, index)}
              >
                <span className="rack-tile-letter">{tile.letter}</span>
                <small className="rack-tile-points">{points}</small>
              </span>
            );
          }

          return (
            <button
              type="button"
              key={`${tile.id ?? tile.letter}-${index}`}
              draggable={directManipulationEnabled}
              data-rack-tile-index={index}
              data-drag-letter={tile.letter}
              data-drag-points={points}
              data-drag-wildcard={tile.wildcard ? "true" : undefined}
              aria-label={tileLabel(tile, index)}
              aria-pressed={isSelected}
              onPointerDown={(event) => {
                if (directManipulationEnabled) onPointerDown?.(index, event);
              }}
              onClick={() => onSelectIndex?.(index)}
              onDragStart={() => {
                if (directManipulationEnabled) onDragStart?.(index);
              }}
              onDragEnd={() => {
                if (directManipulationEnabled) onDragEnd?.();
              }}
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
                if (
                  event.key === "ArrowRight" &&
                  index < rackTiles.length - 1
                ) {
                  event.preventDefault();
                  onMoveIndex?.(index, index + 1);
                }
              }}
              className={tileClassName}
              style={getTileStyle?.(tile, index)}
            >
              <span className="rack-tile-letter">{tile.letter}</span>
              <small className="rack-tile-points">{points}</small>
            </button>
          );
        },
      )}
    </div>
  );
}
