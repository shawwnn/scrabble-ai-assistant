import { useEffect, useRef } from "react";

export type TileHotkey =
  | "Enter"
  | "Backspace"
  | "?"
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L"
  | "M"
  | "N"
  | "O"
  | "P"
  | "Q"
  | "R"
  | "S"
  | "T"
  | "U"
  | "V"
  | "W"
  | "X"
  | "Y"
  | "Z";

type Props = {
  enabled: boolean;
  onKey: (key: TileHotkey) => void;
};

function isTextEntryTarget(target: HTMLElement | null): boolean {
  return Boolean(
    target?.matches('input, textarea, select, [contenteditable="true"]'),
  );
}

function isTileHotkeyTarget(target: HTMLElement | null): boolean {
  return Boolean(target?.closest("[data-tile-hotkeys=\"true\"]"));
}

function isTileLetter(key: string): key is Exclude<TileHotkey, "Enter" | "Backspace" | "?"> {
  return /^[A-Z]$/.test(key);
}

/**
 * Shared keyboard binding for rack, bag, and quick-place tile controls.
 * Physical tile identity remains the responsibility of the caller; this hook
 * only normalizes the desktop keys and keeps text inputs safe.
 */
export function useTileHotkeys({ enabled, onKey }: Props): void {
  const latestOnKey = useRef(onKey);

  useEffect(() => {
    latestOnKey.current = onKey;
  }, [onKey]);

  useEffect(() => {
    if (!enabled) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing ||
        event.repeat
      )
        return;

      const target = event.target as HTMLElement | null;
      if (isTextEntryTarget(target)) return;

      const key = event.key === " " ? "?" : event.key.toUpperCase();
      const isEnter = event.key === "Enter";
      const isBackspace = event.key === "Backspace";
      const isBlank = key === "?";
      const isLetter = isTileLetter(key);
      if (!isEnter && !isBackspace && !isBlank && !isLetter) return;

      // Let focused buttons keep their native activation behavior. Tile
      // buttons are allowed to keep the letter shortcuts when focused.
      if (
        isEnter &&
        target?.closest("button")
      )
        return;
      if (
        !isEnter &&
        target?.closest("button") &&
        !isTileHotkeyTarget(target)
      )
        return;

      const normalized: TileHotkey = isEnter
        ? "Enter"
        : isBackspace
          ? "Backspace"
          : isBlank
            ? "?"
            : key as Exclude<TileHotkey, "Enter" | "Backspace" | "?">;
      event.preventDefault();
      latestOnKey.current(normalized);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
