import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export type DragPreview = {
  letter: string;
  points: number;
  wildcard?: boolean;
};

export type DragTarget =
  | { kind: "board"; row: number; col: number; valid: boolean }
  | { kind: "rack"; index: number; valid: boolean };

export type DragState = {
  phase: "dragging" | "returning";
  x: number;
  y: number;
  startX: number;
  startY: number;
  preview: DragPreview;
  target: DragTarget | null;
};

type ActiveDrag<Source> = {
  source: Source;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  preview: DragPreview;
  target: DragTarget | null;
};

type BoardTarget = {
  row: number;
  col: number;
};

type Options<Source> = {
  onDrop: (source: Source, row: number, col: number) => void;
  onRackDrop?: (source: Source, index: number) => void;
  canDropOnBoard?: (source: Source, row: number, col: number) => boolean;
  canDropOnRack?: (source: Source, index: number) => boolean;
  onInvalidDrop?: (source: Source) => void;
};

const DRAG_THRESHOLD = 8;
const RETURN_ANIMATION_MS = 190;

export function canStartPointerDrag(pointerType: string): boolean {
  return pointerType !== "touch";
}

/**
 * Adds direct-manipulation dragging to the board-and-rack interaction while
 * preserving the existing HTML5 draggable/drop handlers as a fallback.
 * Board cells identify themselves with data-board-cell/data-board-key and
 * editable rack slots use data-rack-tile-index.
 */
export function usePointerDragDrop<Source>({
  onDrop,
  onRackDrop,
  canDropOnBoard,
  canDropOnRack,
  onInvalidDrop,
}: Options<Source>) {
  const activeDrag = useRef<ActiveDrag<Source> | null>(null);
  const latestDrop = useRef(onDrop);
  const latestRackDrop = useRef(onRackDrop);
  const latestCanDropOnBoard = useRef(canDropOnBoard);
  const latestCanDropOnRack = useRef(canDropOnRack);
  const latestInvalidDrop = useRef(onInvalidDrop);
  const suppressClickUntil = useRef(0);
  const returnTimer = useRef<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  useEffect(() => {
    latestDrop.current = onDrop;
  }, [onDrop]);

  useEffect(() => {
    latestRackDrop.current = onRackDrop;
  }, [onRackDrop]);

  useEffect(() => {
    latestCanDropOnBoard.current = canDropOnBoard;
  }, [canDropOnBoard]);

  useEffect(() => {
    latestCanDropOnRack.current = canDropOnRack;
  }, [canDropOnRack]);

  useEffect(() => {
    latestInvalidDrop.current = onInvalidDrop;
  }, [onInvalidDrop]);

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

    function resolveTarget(clientX: number, clientY: number, source: Source): DragTarget | null {
      const rackIndex = getRackTarget(clientX, clientY);
      if (rackIndex !== null) {
        return {
          kind: "rack",
          index: rackIndex,
          valid: latestCanDropOnRack.current?.(source, rackIndex) ?? true,
        };
      }
      const boardTarget = getBoardTarget(clientX, clientY);
      if (!boardTarget) return null;
      return {
        kind: "board",
        ...boardTarget,
        valid: latestCanDropOnBoard.current?.(source, boardTarget.row, boardTarget.col) ?? true,
      };
    }

    function clearReturnTimer(): void {
      if (returnTimer.current !== null) {
        window.clearTimeout(returnTimer.current);
        returnTimer.current = null;
      }
    }

    function beginReturn(drag: ActiveDrag<Source>, clientX: number, clientY: number): void {
      if (!drag.moved) return;
      suppressClickUntil.current = Date.now() + 500;
      latestInvalidDrop.current?.(drag.source);
      drag.target = null;
      setDragState({
        phase: "returning",
        x: clientX,
        y: clientY,
        startX: drag.startX,
        startY: drag.startY,
        preview: drag.preview,
        target: null,
      });
      clearReturnTimer();
      returnTimer.current = window.setTimeout(() => {
        setDragState(null);
        returnTimer.current = null;
      }, RETURN_ANIMATION_MS);
    }

    function handlePointerMove(event: PointerEvent): void {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_THRESHOLD) return;
      drag.moved = true;
      suppressClickUntil.current = Date.now() + 500;
      drag.target = resolveTarget(event.clientX, event.clientY, drag.source);
      setDragState({
        phase: "dragging",
        x: event.clientX,
        y: event.clientY,
        startX: drag.startX,
        startY: drag.startY,
        preview: drag.preview,
        target: drag.target,
      });
      event.preventDefault();
    }

    function finishPointerDrag(event: PointerEvent): void {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      activeDrag.current = null;
      if (!drag.moved) return;
      const target = resolveTarget(event.clientX, event.clientY, drag.source);
      if (target?.valid && target.kind === "rack") {
        clearReturnTimer();
        setDragState(null);
        latestRackDrop.current?.(drag.source, target.index);
        return;
      }
      if (target?.valid && target.kind === "board") {
        clearReturnTimer();
        setDragState(null);
        latestDrop.current(drag.source, target.row, target.col);
        return;
      }
      beginReturn(drag, event.clientX, event.clientY);
    }

    function cancelPointerDrag(event: PointerEvent): void {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      activeDrag.current = null;
      if (drag.moved) beginReturn(drag, event.clientX, event.clientY);
    }

    function handleNativeDragStart(event: DragEvent): void {
      // Once the pointer path has crossed the threshold, the custom overlay
      // owns the gesture. Cancel the browser ghost to avoid two drag visuals.
      if (activeDrag.current?.moved) event.preventDefault();
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", finishPointerDrag);
    window.addEventListener("pointercancel", cancelPointerDrag);
    window.addEventListener("dragstart", handleNativeDragStart);
    return () => {
      if (returnTimer.current !== null) window.clearTimeout(returnTimer.current);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishPointerDrag);
      window.removeEventListener("pointercancel", cancelPointerDrag);
      window.removeEventListener("dragstart", handleNativeDragStart);
    };
  }, []);

  const startPointerDrag = useCallback((source: Source, event: ReactPointerEvent<HTMLElement>): void => {
    if (!canStartPointerDrag(event.pointerType)) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (returnTimer.current !== null) {
      window.clearTimeout(returnTimer.current);
      returnTimer.current = null;
    }
    suppressClickUntil.current = 0;
    const currentTarget = event.currentTarget as HTMLElement;
    const points = Number(currentTarget.dataset.dragPoints ?? 0);
    activeDrag.current = {
      source,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      preview: {
        letter: currentTarget.dataset.dragLetter ?? "",
        points: Number.isFinite(points) ? points : 0,
        ...(currentTarget.dataset.dragWildcard === "true" ? { wildcard: true } : {}),
      },
      target: null,
    };
  }, []);

  const consumeSuppressedClick = useCallback((): boolean => {
    if (Date.now() >= suppressClickUntil.current) {
      suppressClickUntil.current = 0;
      return false;
    }
    return true;
  }, []);

  return { startPointerDrag, consumeSuppressedClick, dragState };
}
