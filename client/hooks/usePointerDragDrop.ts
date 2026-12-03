import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

type ActiveDrag<Source> = {
  source: Source;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
};

type BoardTarget = {
  row: number;
  col: number;
};

type Options<Source> = {
  onDrop: (source: Source, row: number, col: number) => void;
  onRackDrop?: (source: Source, index: number) => void;
};

const DRAG_THRESHOLD = 8;

/**
 * Adds touch/pen dragging to a board-and-rack interaction while leaving
 * desktop HTML5 drag-and-drop unchanged. Board cells identify themselves
 * with data-board-cell and data-board-key attributes.
 */
export function usePointerDragDrop<Source>({ onDrop, onRackDrop }: Options<Source>) {
  const activeDrag = useRef<ActiveDrag<Source> | null>(null);
  const latestDrop = useRef(onDrop);
  const latestRackDrop = useRef(onRackDrop);
  const suppressClickUntil = useRef(0);

  useEffect(() => {
    latestDrop.current = onDrop;
  }, [onDrop]);

  useEffect(() => {
    latestRackDrop.current = onRackDrop;
  }, [onRackDrop]);

  useEffect(() => {
    function getBoardTarget(clientX: number, clientY: number): BoardTarget | null {
      const element = document.elementFromPoint(clientX, clientY);
      const cell = element?.closest<HTMLElement>("[data-board-cell=\"true\"]");
      const key = cell?.dataset.boardKey;
      if (!key) return null;
      const [row, col] = key.split(",").map(Number);
      return Number.isInteger(row) && Number.isInteger(col) ? { row, col } : null;
    }

    function getRackTarget(clientX: number, clientY: number): number | null {
      const element = document.elementFromPoint(clientX, clientY);
      const tile = element?.closest<HTMLElement>("[data-rack-tile-index]");
      const index = Number(tile?.dataset.rackTileIndex);
      return Number.isInteger(index) ? index : null;
    }

    function handlePointerMove(event: PointerEvent): void {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_THRESHOLD) return;
      drag.moved = true;
      suppressClickUntil.current = Date.now() + 500;
      event.preventDefault();
    }

    function finishPointerDrag(event: PointerEvent): void {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      activeDrag.current = null;
      if (!drag.moved) return;
      const rackIndex = getRackTarget(event.clientX, event.clientY);
      if (rackIndex !== null) {
        latestRackDrop.current?.(drag.source, rackIndex);
        return;
      }
      const target = getBoardTarget(event.clientX, event.clientY);
      if (target) latestDrop.current(drag.source, target.row, target.col);
    }

    function cancelPointerDrag(event: PointerEvent): void {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (drag.moved) suppressClickUntil.current = Date.now() + 500;
      activeDrag.current = null;
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", finishPointerDrag);
    window.addEventListener("pointercancel", cancelPointerDrag);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishPointerDrag);
      window.removeEventListener("pointercancel", cancelPointerDrag);
    };
  }, []);

  const startPointerDrag = useCallback((source: Source, event: ReactPointerEvent<HTMLElement>): void => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.pointerType === "mouse") return;
    suppressClickUntil.current = 0;
    activeDrag.current = {
      source,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  }, []);

  const consumeSuppressedClick = useCallback((): boolean => {
    if (Date.now() >= suppressClickUntil.current) {
      suppressClickUntil.current = 0;
      return false;
    }
    return true;
  }, []);

  return { startPointerDrag, consumeSuppressedClick };
}
