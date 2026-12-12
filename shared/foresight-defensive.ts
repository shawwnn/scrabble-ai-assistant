export type DefensiveForesightStatus =
  | "ready"
  | "no-warning"
  | "unavailable"
  | "error";

export type DefensiveForesightCoverage =
  | "known-opponent-rack"
  | "pending-play-only"
  | "unavailable";

export type DefensiveForesightTriggerCode =
  | "LOW_SCORE_SMALL_PLAY"
  | "MULTIPLE_S_SIGNAL"
  | "BLANK_NON_BINGO"
  | "ENDGAME_SMALL_PLAY"
  | "HOOK_EXPOSURE"
  | "BINGO_LANE_OPEN"
  | "PREMIUM_ACCESS"
  | "RESTRICTED_HOOK"
  | "THREAT_REDUCED"
  | "NO_ACTIONABLE_THREAT"
  | "DATA_UNAVAILABLE";

export type DefensiveForesightConfidence =
  | "possible"
  | "likely"
  | "high-risk"
  | "unavailable";

export type DefensiveForesightSeverity = "info" | "warning" | "high";

export type DefensiveForesightEvidenceSource =
  | "known-tile"
  | "tile-count"
  | "dictionary"
  | "board-geometry"
  | "turn-state";
