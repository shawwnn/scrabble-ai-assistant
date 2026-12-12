import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const offensiveFixtures = [
  "foresight-um-i8-board.json",
  "foresight-qi-k7-board.json",
  "foresight-gor-j8-board.json",
  "foresight-ava-i2-board.json",
  "foresight-rzo-h6-board.json",
  "foresight-hierodule-f8-board.json",
];

describe("offensive Foresight fixture contract", () => {
  it.each(offensiveFixtures)("preserves the training fields in %s", (file) => {
    const fixture = JSON.parse(
      readFileSync(new URL(`./${file}`, import.meta.url), "utf8"),
    );
    expect(fixture.is_foresight).toBe(true);
    expect(fixture.reviewed).toBe(false);
    expect(fixture.foresight.board_coordinates).toEqual(fixture.occupied_tiles);
    expect(fixture.foresight.rack_before).toEqual(fixture.rack);
    expect(fixture.foresight.rack_after).toEqual(expect.any(Array));
    expect(fixture.foresight.submitted_play.word).toEqual(expect.any(String));
    expect(fixture.foresight.reason).toEqual(expect.any(String));
    expect(fixture.foresight.favorable_tile_draws).toEqual(expect.any(Array));
  });
});
