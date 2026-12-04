import { describe, expect, it } from "vitest";
import { buildAnalyzerResultsBoard } from "./analyzer-results";

describe("buildAnalyzerResultsBoard", () => {
  it("keeps original tiles fixed and marks selected play tiles editable", () => {
    const result = buildAnalyzerResultsBoard(
      [
        { row: 7, col: 7, letter: "A" },
        { row: 7, col: 8, letter: "T" },
      ],
      [
        { row: 7, col: 9, letter: "?", blank: true },
        { row: 7, col: 10, letter: "E" },
      ],
    );

    expect(result.board["7,7"]).toMatchObject({ letter: "A", points: 1 });
    expect(result.board["7,8"]).toMatchObject({ letter: "T", points: 1 });
    expect(result.board["7,9"]).toMatchObject({
      letter: "?",
      points: 0,
      wildcard: true,
    });
    expect(result.editableBoardKeys).toEqual(["7,9", "7,10"]);
    expect(result.editableBoardKeys).not.toContain("7,7");
  });

  it("deduplicates editable coordinates", () => {
    const result = buildAnalyzerResultsBoard(
      [],
      [
        { row: 4, col: 4, letter: "A" },
        { row: 4, col: 4, letter: "A" },
      ],
    );

    expect(result.editableBoardKeys).toEqual(["4,4"]);
  });
});
