function choose(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  const reduced = Math.min(k, n - k);
  let result = 1n;
  for (let index = 1; index <= reduced; index += 1)
    result = (result * BigInt(n - reduced + index)) / BigInt(index);
  return result;
}

export function exactDrawProbability(
  bag: ReadonlyArray<string>,
  draw: ReadonlyArray<string>,
): number | null {
  if (draw.length === 0) return 1;
  const available = count(bag);
  const required = count(draw);
  if (draw.length > bag.length) return null;
  for (const [letter, amount] of required)
    if ((available.get(letter) ?? 0) < amount) return null;

  let numerator = 1n;
  for (const [letter, amount] of required)
    numerator *= choose(available.get(letter) ?? 0, amount);
  const denominator = choose(bag.length, draw.length);
  return Number(numerator) / Number(denominator);
}

function count(tiles: ReadonlyArray<string>): Map<string, number> {
  return tiles.reduce((result, tile) => {
    const letter = tile.toUpperCase();
    result.set(letter, (result.get(letter) ?? 0) + 1);
    return result;
  }, new Map<string, number>());
}
