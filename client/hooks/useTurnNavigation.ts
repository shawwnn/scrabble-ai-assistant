import { useCallback, useEffect, useMemo } from "react";
import type { ReplayMode } from "@shared/game";

type NavigationInput = {
  itemCount: number;
  position: number;
  mode: ReplayMode;
  canNavigate?: boolean;
};

export type TurnNavigationState = {
  position: number;
  totalPositions: number;
  canPrevious: boolean;
  canNext: boolean;
  isCurrent: boolean;
  isLatest: boolean;
  isHistorical: boolean;
  canReturnToCurrent: boolean;
};

export type UseTurnNavigationOptions = NavigationInput & {
  onPositionChange: (position: number) => void;
};

export function getTurnNavigationState({
  itemCount,
  position,
  mode,
  canNavigate = true,
}: NavigationInput): TurnNavigationState {
  const count = Math.max(0, itemCount);
  const lastPosition = mode === "ongoing" ? count : Math.max(0, count - 1);
  const safePosition = Math.min(Math.max(0, position), lastPosition);

  return {
    position: safePosition,
    totalPositions: mode === "ongoing" ? count + 1 : count,
    canPrevious: canNavigate && safePosition > 0,
    canNext: canNavigate && safePosition < lastPosition,
    isCurrent: mode === "ongoing" && safePosition === count,
    isLatest: safePosition === lastPosition,
    isHistorical: safePosition < lastPosition,
    canReturnToCurrent: mode === "ongoing" && safePosition < count,
  };
}

export function useTurnNavigation({
  itemCount,
  position,
  mode,
  canNavigate,
  onPositionChange,
}: UseTurnNavigationOptions): TurnNavigationState & {
  goPrevious: () => void;
  goNext: () => void;
  goToCurrent: () => void;
} {
  const state = useMemo(
    () => getTurnNavigationState({ itemCount, position, mode, canNavigate }),
    [canNavigate, itemCount, mode, position],
  );

  const goTo = useCallback(
    (nextPosition: number) => {
      const nextState = getTurnNavigationState({
        itemCount,
        position: nextPosition,
        mode,
        canNavigate,
      });
      if (
        nextState.position === state.position &&
        nextPosition !== state.position
      )
        return;
      if (nextState.position !== state.position)
        onPositionChange(nextState.position);
    },
    [canNavigate, itemCount, mode, onPositionChange, state.position],
  );

  const goPrevious = useCallback(() => {
    if (state.canPrevious) goTo(state.position - 1);
  }, [goTo, state.canPrevious, state.position]);

  const goNext = useCallback(() => {
    if (state.canNext) goTo(state.position + 1);
  }, [goTo, state.canNext, state.position]);

  const goToCurrent = useCallback(() => {
    if (mode === "ongoing" && state.canReturnToCurrent) goTo(itemCount);
  }, [goTo, itemCount, mode, state.canReturnToCurrent]);

  useEffect(() => {
    function handleNavigationKey(event: KeyboardEvent): void {
      const target = event.target as HTMLElement | null;
      if (target?.matches('input, textarea, select, [contenteditable="true"]'))
        return;

      if (event.key === "ArrowLeft" && state.canPrevious) {
        event.preventDefault();
        goPrevious();
      }
      if (event.key === "ArrowRight" && state.canNext) {
        event.preventDefault();
        goNext();
      }
    }

    window.addEventListener("keydown", handleNavigationKey);
    return () => window.removeEventListener("keydown", handleNavigationKey);
  }, [goNext, goPrevious, state.canNext, state.canPrevious]);

  return { ...state, goPrevious, goNext, goToCurrent };
}
