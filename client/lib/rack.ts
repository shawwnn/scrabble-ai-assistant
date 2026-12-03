export function normalizeRack(value: string): string {
  return value.toUpperCase().replace(/[^A-Z?]/g, "").slice(0, 7);
}

export function reorderRack(value: string, fromIndex: number, toIndex: number): string {
  const letters = [...normalizeRack(value)];
  if (
    fromIndex < 0 ||
    fromIndex >= letters.length ||
    toIndex < 0 ||
    toIndex >= 7 ||
    fromIndex === toIndex
  ) {
    return letters.join("");
  }

  const [letter] = letters.splice(fromIndex, 1);
  letters.splice(Math.min(toIndex, letters.length), 0, letter);
  return letters.join("");
}
