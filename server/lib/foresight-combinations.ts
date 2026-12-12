function countTiles(tiles: ReadonlyArray<string>): Map<string, number> {
  return tiles.reduce((counts, tile) => {
    const letter = tile.toUpperCase();
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
    return counts;
  }, new Map<string, number>());
}

/** Enumerate physical tile multisets without exceeding bag counts. */
export function enumerateTileDraws(
  bag: ReadonlyArray<string>,
  drawCount: number,
  maxResults = Number.POSITIVE_INFINITY,
): string[][] {
  if (drawCount < 0 || drawCount > bag.length || maxResults <= 0) return [];
  const entries = [...countTiles(bag).entries()].sort(([left], [right]) =>
    left.localeCompare(right),
  );
  const results: string[][] = [];

  function visit(index: number, remaining: number, selected: string[]): void {
    if (results.length >= maxResults) return;
    if (remaining === 0) {
      results.push([...selected]);
      return;
    }
    if (index >= entries.length) return;

    const [letter, available] = entries[index];
    const maximum = Math.min(available, remaining);
    for (let amount = 0; amount <= maximum; amount += 1) {
      selected.push(...Array.from({ length: amount }, () => letter));
      visit(index + 1, remaining - amount, selected);
      selected.length -= amount;
    }
  }

  visit(0, drawCount, []);
  return results;
}
