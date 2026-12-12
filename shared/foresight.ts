import type { BoardTileInput, DictionaryName, Move } from "./api";

export type ForesightScenarioStatus =
  | "ready"
  | "partial"
  | "unavailable"
  | "error";

export type ForesightScenario = {
  currentMove: Move;
  futureMove: Move | null;
  favorableTiles: string[];
  drawProbability: number | null;
  probabilityStatus: "calculated" | "impossible" | "unavailable";
  expectedFutureScore: number | null;
  rankingScore: number | null;
  reason: string;
};

export type ForesightRequest = {
  board: BoardTileInput[];
  rack: string[];
  dictionary: DictionaryName;
  candidates: Move[];
  bag: string[];
  maxDrawTiles?: number;
};

export type ForesightResponse = {
  status: ForesightScenarioStatus;
  scenarios: ForesightScenario[];
  message?: string;
};
