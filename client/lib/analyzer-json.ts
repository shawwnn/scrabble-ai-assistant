import type { BoardTile } from "@/lib/game-data";
import {
  formatCoordinate,
  isValidCoordinate,
  parseCoordinate,
} from "@shared/coordinates";
import { tilePoints } from "@shared/tiles";

export type AnalyzerJsonTile = string | { letter: string; blank?: boolean };
export type AnalyzerJsonListTile = {
  coordinate?: string;
  coord?: string;
  position?: string;
  row?: number;
  col?: number;
  letter?: string;
  tile?: string;
  value?: string;
  blank?: boolean;
};
export type AnalyzerJsonRack =
  | string
  | Array<
      | string
      | { letter?: string; tile?: string; value?: string; blank?: boolean }
    >
  | {
      tiles: Array<
        | string
        | { letter?: string; tile?: string; value?: string; blank?: boolean }
      >;
    };

/**
 * User-facing input. `board` can be a coordinate map or a tile list. For
 * fixture-shaped data, use `occupied_tiles` instead of `board`.
 */
export type AnalyzerJsonInput = {
  board?: Record<string, AnalyzerJsonTile> | AnalyzerJsonListTile[];
  occupied_tiles?: Record<string, AnalyzerJsonTile>;
  rack: AnalyzerJsonRack;
  coordinateSystem?: "zero-based" | "one-based";
};

function formatExample(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export const ANALYZER_JSON_EXAMPLES = [
  {
    label: "Coordinate map",
    value: formatExample({
      board: { H8: "A", I8: "T" },
      rack: "ABCDEFG",
    }),
  },
  {
    label: "Fixture-style",
    value: formatExample({
      occupied_tiles: { H8: "A", I8: "T" },
      rack: ["A", "B", "C", "D", "E", "F", "G"],
    }),
  },
  {
    label: "Coordinate list",
    value: formatExample({
      board: [
        { coordinate: "H8", letter: "A" },
        { coord: "I8", letter: "T" },
      ],
      rack: [{ letter: "A" }, { letter: "B" }, "?"],
    }),
  },
  {
    label: "Engine rows/cols",
    value: formatExample({
      board: [
        { row: 7, col: 7, letter: "A" },
        { row: 7, col: 8, letter: "T" },
      ],
      rack: "ABCDEFG",
    }),
  },
  {
    label: "One-based rows/cols",
    value: formatExample({
      coordinateSystem: "one-based",
      board: [{ row: 8, col: 8, letter: "A" }],
      rack: "ABCDEFG",
    }),
  },
] as const;

export const ANALYZER_JSON_EXAMPLE = ANALYZER_JSON_EXAMPLES[0].value;

export type ParsedAnalyzerJson = {
  board: Record<string, BoardTile>;
  rack: string;
  coordinates: string[];
  sourceFormat: string;
};

type BoardEntry = {
  location: string | { row: number; col: number };
  rawTile: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readCoordinateSystem(value: Record<string, unknown>): 0 | 1 {
  const raw =
    value.coordinateSystem ??
    value.coordinate_system ??
    value.indexBase ??
    value.index_base;
  if (raw === undefined || raw === "zero-based" || raw === "0" || raw === 0)
    return 0;
  if (raw === "one-based" || raw === "1" || raw === 1) return 1;
  throw new Error('"coordinateSystem" must be "zero-based" or "one-based".');
}

function readBoardTile(
  value: unknown,
  coordinate: string,
): { letter: string; blank: boolean } {
  const tile = typeof value === "string" ? { letter: value } : value;
  const letterValue = isRecord(tile)
    ? (tile.letter ?? tile.tile ?? tile.value)
    : undefined;
  if (typeof letterValue !== "string") {
    throw new Error(`Board tile at ${coordinate} must contain a letter.`);
  }

  const letter = letterValue.trim().toUpperCase();
  if (!/^[A-Z]$/.test(letter)) {
    throw new Error(`Board tile at ${coordinate} must contain one letter A-Z.`);
  }
  if (
    isRecord(tile) &&
    tile.blank !== undefined &&
    typeof tile.blank !== "boolean"
  ) {
    throw new Error(`The blank flag at ${coordinate} must be true or false.`);
  }

  return { letter, blank: isRecord(tile) && tile.blank === true };
}

function readRack(value: unknown): string {
  const source =
    isRecord(value) && Array.isArray(value.tiles) ? value.tiles : value;
  const letters =
    typeof source === "string"
      ? [...source.replace(/[\s,]+/g, "")]
      : Array.isArray(source)
        ? source.map((item) => {
            if (typeof item === "string") return item.trim();
            if (isRecord(item)) {
              if (
                item.blank === true &&
                item.letter === undefined &&
                item.tile === undefined &&
                item.value === undefined
              )
                return "?";
              const letter = item.letter ?? item.tile ?? item.value;
              return typeof letter === "string" ? letter.trim() : letter;
            }
            return item;
          })
        : null;

  if (!letters)
    throw new Error(
      '"rack" must be a string, an array, or { "tiles": [...] }.',
    );
  if (letters.length < 1 || letters.length > 7)
    throw new Error("Rack must contain between 1 and 7 tiles.");

  return letters
    .map((letter, index) => {
      if (typeof letter !== "string" || !/^[A-Za-z?]$/.test(letter)) {
        throw new Error(`Rack tile ${index + 1} must be one letter A-Z or ?.`);
      }
      return letter.toUpperCase();
    })
    .join("");
}

function readLocation(
  value: string | { row: number; col: number },
  base: 0 | 1,
  label: string,
): { row: number; col: number } {
  if (typeof value === "string") {
    const human = parseCoordinate(value);
    if (human) return human;

    const numeric = value.trim().match(/^\(?\s*(\d+)\s*[,x]\s*(\d+)\s*\)?$/i);
    if (numeric) {
      return readNumericLocation(
        Number(numeric[1]),
        Number(numeric[2]),
        base,
        label,
      );
    }
  } else {
    return readNumericLocation(value.row, value.col, base, label);
  }

  throw new Error(
    `Invalid board coordinate "${label}". Use A1-O15 or numeric row/col values.`,
  );
}

function readNumericLocation(
  row: number,
  col: number,
  base: 0 | 1,
  label: string,
): { row: number; col: number } {
  if (!Number.isInteger(row) || !Number.isInteger(col)) {
    throw new Error(
      `Board coordinate at ${label} must use integer row and col values.`,
    );
  }
  const normalized = { row: row - base, col: col - base };
  if (!isValidCoordinate(normalized.row, normalized.col)) {
    const range = base === 0 ? "0-14" : "1-15";
    throw new Error(
      `Board coordinate at ${label} is outside the ${range} row/col range.`,
    );
  }
  return normalized;
}

function readBoardEntries(
  value: Record<string, unknown>,
  base: 0 | 1,
): { entries: BoardEntry[]; sourceFormat: string } {
  if (value.occupied_tiles !== undefined) {
    if (!isRecord(value.occupied_tiles))
      throw new Error('"occupied_tiles" must be a coordinate map.');
    return {
      entries: Object.entries(value.occupied_tiles).map(
        ([location, rawTile]) => ({ location, rawTile }),
      ),
      sourceFormat: "fixture occupied_tiles map",
    };
  }

  const source = value.board ?? value.tiles;
  if (source === undefined)
    throw new Error(
      'JSON must contain "board" (or fixture-style "occupied_tiles") and "rack".',
    );

  if (Array.isArray(source)) {
    const entries = source.map((item, index) => {
      if (!isRecord(item))
        throw new Error(`Board tile ${index + 1} must be an object.`);
      const location = item.coordinate ?? item.coord ?? item.position;
      if (typeof location === "string") return { location, rawTile: item };
      if (typeof item.row === "number" && typeof item.col === "number")
        return { location: { row: item.row, col: item.col }, rawTile: item };
      throw new Error(
        `Board tile ${index + 1} needs coordinate (or coord) or numeric row and col.`,
      );
    });
    const hasNumericLocations = entries.some(
      ({ location }) => typeof location !== "string",
    );
    return {
      entries,
      sourceFormat: hasNumericLocations
        ? "engine row/col tile list"
        : "coordinate tile list",
    };
  }

  if (!isRecord(source))
    throw new Error('"board" must be a coordinate map or tile list.');
  return {
    entries: Object.entries(source).map(([location, rawTile]) => ({
      location,
      rawTile,
    })),
    sourceFormat: "coordinate map",
  };
}

export function parseAnalyzerJson(text: string): ParsedAnalyzerJson {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("Paste valid JSON before loading it.");
  }

  if (!isRecord(value))
    throw new Error("JSON must contain a board and a rack.");
  const base = readCoordinateSystem(value);
  const { entries, sourceFormat } = readBoardEntries(value, base);
  const board: Record<string, BoardTile> = {};
  const coordinates: string[] = [];

  entries.forEach(({ location, rawTile }, index) => {
    const parsed = readLocation(
      location,
      base,
      typeof location === "string" ? location : `tile ${index + 1}`,
    );
    const coordinate = formatCoordinate(parsed.row, parsed.col);
    const key = `${parsed.row},${parsed.col}`;
    if (board[key])
      throw new Error(`Duplicate board coordinate "${coordinate}".`);
    const tile = readBoardTile(rawTile, coordinate);
    board[key] = {
      letter: tile.letter,
      points: tile.blank ? 0 : (tilePoints[tile.letter] ?? 0),
      ...(tile.blank ? { wildcard: true } : {}),
    };
    coordinates.push(coordinate);
  });

  return { board, rack: readRack(value.rack), coordinates, sourceFormat };
}
