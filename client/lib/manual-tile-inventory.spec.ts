import { describe, expect, it } from "vitest";
import { buildManualTileInventory } from "./manual-tile-inventory";

describe("buildManualTileInventory", () => {
  it("starts with the standard 100-tile bag", () => {
    const inventory = buildManualTileInventory({}, "");

    expect(inventory.remaining).toBe(100);
    expect(inventory.bag).toHaveLength(100);
    expect(inventory.rack).toEqual([]);
  });

  it("removes board and rack tiles, including blanks", () => {
    const inventory = buildManualTileInventory(
      {
        "7,7": { letter: "A", points: 1 },
        "7,8": { letter: "?", points: 0, wildcard: true },
      },
      "E?",
    );

    expect(inventory.remaining).toBe(96);
    expect(inventory.bag.filter((tile) => tile.letter === "A")).toHaveLength(8);
    expect(inventory.bag.filter((tile) => tile.letter === "?")).toHaveLength(0);
    expect(inventory.rack.map((tile) => tile.letter)).toEqual(["E", "?"]);
  });
});
