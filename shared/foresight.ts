import type { BoardTileInput, DictionaryName, Move } from "./api";

export type ForesightScenarioStatus =
  | "ready"
  | "partial"
  | "unavailable"
  | "error";

export type ForesightBingoRoute = Pick<
  Move,
  "word" | "row" | "col" | "direction" | "score"
>;

export type ForesightBingoMonitoring = {
  horizontal: number;
  vertical: number;
  routes: ForesightBingoRoute[];
  coverage: "analyzed-suggestions";
};

export type ForesightScenario = {
  currentMove: Move;
  futureMove: Move | null;
  favorableTiles: string[];
  drawProbability: number | null;
  probabilityStatus: "calculated" | "impossible" | "unavailable";
  expectedFutureScore: number | null;
  rankingScore: number | null;
  bingoMonitoring: ForesightBingoMonitoring;
  interveningResponse: Move | null;
  responseStatus: "not-modeled" | "provided";
  reason: string;
};

export type ForesightRequest = {
  board: BoardTileInput[];
  rack: string[];
  dictionary: DictionaryName;
  candidates: Move[];
  bag: string[];
  maxDrawTiles?: number;
  interveningResponse?: Move;
};

export type ForesightResponse = {
  status: ForesightScenarioStatus;
  scenarios: ForesightScenario[];
  message?: string;
  durationMs?: number;
};
