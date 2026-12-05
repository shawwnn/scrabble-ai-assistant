import { useCallback, useEffect, useRef, useState } from "react";

export type SelectionPreviewTile = {
  id?: string;
  letter: string;
  points: number;
  wildcard?: boolean;
};

export type TileSelectionPreview = SelectionPreviewTile & {
  x: number;
  y: number;
};

function fallbackPointerPosition(): { x: number; y: number } {
  return {
    x: typeof window === "undefined" ? 0 : window.innerWidth / 2,
    y: typeof window === "undefined" ? 0 : window.innerHeight / 2,
  };
}

function isTouchInput(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)")?.matches === true
  );
}

/**
 * Keeps a selected tile attached to a mouse or pen position. Touch uses the
 * tap-to-select interaction and must never create a floating tile preview.
 */
export function useTileSelectionPreview() {
  const pointerPosition = useRef(fallbackPointerPosition());
  const lastPointerType = useRef<string | null>(null);
  const [preview, setPreview] = useState<TileSelectionPreview | null>(null);

  useEffect(() => {
    function rememberPointer(event: PointerEvent): void {
      pointerPosition.current = { x: event.clientX, y: event.clientY };
      lastPointerType.current = event.pointerType;
      if (event.pointerType === "touch") {
        setPreview(null);
        return;
      }
      setPreview((current) =>
        current
          ? { ...current, x: event.clientX, y: event.clientY }
          : current,
      );
    }

    window.addEventListener("pointermove", rememberPointer);
    window.addEventListener("pointerdown", rememberPointer);
    return () => {
      window.removeEventListener("pointermove", rememberPointer);
      window.removeEventListener("pointerdown", rememberPointer);
    };
  }, []);

  const select = useCallback((tile: SelectionPreviewTile): void => {
    if (lastPointerType.current === "touch" || isTouchInput()) return;
    setPreview({ ...tile, ...pointerPosition.current });
  }, []);

  const clear = useCallback((): void => setPreview(null), []);

  const clearIf = useCallback((id: string): void => {
    setPreview((current) => (current?.id === id ? null : current));
  }, []);

  return { preview, select, clear, clearIf };
}
