export const TWO_PLAYER_PASS_THRESHOLD = 4;

export function nextPassStreak(currentPassStreak: number): number {
  return (
    Math.max(0, Number.isFinite(currentPassStreak) ? currentPassStreak : 0) + 1
  );
}

export function passWouldEndGame(currentPassStreak: number): boolean {
  return nextPassStreak(currentPassStreak) >= TWO_PLAYER_PASS_THRESHOLD;
}

export function playEndsWithEmptyRack(
  bagCount: number,
  rackCount: number | null,
  observedRackEmpty = false,
): boolean {
  return (
    bagCount === 0 &&
    (rackCount === 0 || (rackCount === null && observedRackEmpty))
  );
}
