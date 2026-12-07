import { describe, expect, it } from "vitest";
import { buildInventoryGroup } from "./tile-bag-inventory";

const tile = (id: string, letter: string) => ({
  id,
  letter,
  points: 3,
});

describe("buildInventoryGroup", () => {
  it("shows a board P and rack P as two muted P copies", () => {
    const group = buildInventoryGroup(
      "Consonants",
      ["P"],
      [],
      { "7,7": tile("board-p", "P") },
      [tile("rack-p", "P")],
    );

    expect(group.tiles).toMatchObject([
      { letter: "P", status: "seen-board" },
      { letter: "P", status: "seen-rack" },
    ]);
  });

  it("keeps an unseen copy full color beside seen copies", () => {
    const group = buildInventoryGroup(
      "Consonants",
      ["P"],
      [tile("bag-p", "P")],
      { "7,7": tile("board-p", "P") },
      [],
    );

    expect(group.tiles).toMatchObject([
      { id: "bag-p", letter: "P", status: "unseen" },
      { letter: "P", status: "seen-board" },
    ]);
  });

  it("keeps rack tiles known without making them selectable bag tiles", () => {
    const group = buildInventoryGroup(
      "Consonants",
      ["B"],
      [tile("bag-b", "B")],
      {},
      [tile("rack-b", "B")],
    );

    expect(group.tiles.map((item) => item.status)).toEqual([
      "unseen",
      "seen-rack",
    ]);
    expect(group.tiles.find((item) => item.status === "seen-rack")?.id).toBe(
      undefined,
    );
  });

  it("treats wildcard tiles as known blank copies", () => {
    const group = buildInventoryGroup(
      "Blanks",
      ["?"],
      [],
      {},
      [{ id: "rack-blank", letter: "?", wildcard: true, points: 0 }],
    );

    expect(group.tiles).toMatchObject([
      { letter: "?", points: 0, status: "seen-rack" },
    ]);
  });
});
