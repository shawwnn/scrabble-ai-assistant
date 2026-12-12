import type { BoardTileInput, DictionaryName, Move } from "./api";
import type {
  DefensiveForesightConfidence,
  DefensiveForesightEvidence,
  DefensiveForesightSeverity,
  DefensiveForesightStatus,
  DefensiveForesightTriggerCode,
} from "./foresight-defensive";

export type DefensiveForesightWarning = {
  code: DefensiveForesightTriggerCode;
  severity: DefensiveForesightSeverity;
  confidence: DefensiveForesightConfidence;
  evidence: DefensiveForesightEvidence[];
  reason: string;
  affectedCoordinates?: string[];
  possibleReplies?: string[];
  probability?: number | null;
  immediateScore?: number;
  threatReduction?: number | null;
};

export type DefensiveForesightRequest = {
  board: BoardTileInput[];
  rack: string[];
  dictionary: DictionaryName;
  bag: string[];
  candidates: Move[];
  opponentRack?: string[];
  opponentMove?: Move;
  pendingMove?: Move;
  endgameThreshold?: number;
};

export type DefensiveForesightResponse = {
  status: DefensiveForesightStatus;
  warnings: DefensiveForesightWarning[];
  message?: string;
  durationMs?: number;
};
