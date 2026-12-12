import type { GameFinalResult, GameSettlementKind } from "./game.js";
import { tilePoints } from "./tiles.js";

export type SettlementTile = {
  letter: string;
  points?: number;
  wildcard?: boolean;
};

export type SettlementPlayer = {
  id: string;
  score: number;
  rack: readonly SettlementTile[] | null;
};

export type GameSettlementInput = {
  kind: GameSettlementKind;
  user: SettlementPlayer;
  opponent: SettlementPlayer;
  resigningPlayerId?: string;
};

export type GameSettlement = {
  result: GameFinalResult;
  userScore: number;
  opponentScore: number;
};

export function rackPoints(rack: readonly SettlementTile[] | null): number {
  return (rack ?? []).reduce(
    (total, tile) =>
      total +
      (tile.wildcard
        ? 0
        : (tile.points ?? tilePoints[tile.letter.toUpperCase()] ?? 0)),
    0,
  );
}

export function settleGameEnd(input: GameSettlementInput): GameSettlement {
  const userUnplayedPoints = rackPoints(input.user.rack);

  if (input.kind === "resignation") {
    const resigningPlayerId =
      input.resigningPlayerId === input.opponent.id
        ? input.opponent.id
        : input.user.id;
    return buildSettlement(input, {
      userScoreAdjustment: 0,
      opponentScoreAdjustment: 0,
      winnerPlayerId:
        resigningPlayerId === input.user.id ? input.opponent.id : input.user.id,
      isTie: false,
      userUnplayedPoints,
      opponentUnplayedPoints: null,
    });
  }

  const opponentUnplayedPoints =
    input.opponent.rack === null ? null : rackPoints(input.opponent.rack);
  const adjustments = getNormalAdjustments(
    userUnplayedPoints,
    opponentUnplayedPoints,
  );

  return buildSettlement(input, {
    ...adjustments,
    userUnplayedPoints,
    opponentUnplayedPoints,
  });
}

function getNormalAdjustments(
  userUnplayedPoints: number,
  opponentUnplayedPoints: number | null,
) {
  if (opponentUnplayedPoints === null)
    return {
      userScoreAdjustment: -userUnplayedPoints,
      opponentScoreAdjustment: userUnplayedPoints,
    };

  if (userUnplayedPoints === 0 && opponentUnplayedPoints > 0)
    return {
      userScoreAdjustment: opponentUnplayedPoints,
      opponentScoreAdjustment: -opponentUnplayedPoints,
    };

  if (opponentUnplayedPoints === 0 && userUnplayedPoints > 0)
    return {
      userScoreAdjustment: -userUnplayedPoints,
      opponentScoreAdjustment: userUnplayedPoints,
    };

  return {
    userScoreAdjustment: -userUnplayedPoints,
    opponentScoreAdjustment: -opponentUnplayedPoints,
  };
}

function buildSettlement(
  input: GameSettlementInput,
  details: Pick<
    GameFinalResult,
    | "userUnplayedPoints"
    | "opponentUnplayedPoints"
    | "userScoreAdjustment"
    | "opponentScoreAdjustment"
  > &
    Partial<Pick<GameFinalResult, "winnerPlayerId" | "isTie">>,
): GameSettlement {
  const userScore = input.user.score + details.userScoreAdjustment;
  const opponentScore = input.opponent.score + details.opponentScoreAdjustment;
  const winnerPlayerId =
    details.winnerPlayerId ??
    (userScore === opponentScore
      ? null
      : userScore > opponentScore
        ? input.user.id
        : input.opponent.id);

  return {
    result: {
      kind: input.kind,
      userPlayerId: input.user.id,
      opponentPlayerId: input.opponent.id,
      userScore,
      opponentScore,
      ...details,
      winnerPlayerId,
      isTie: details.isTie || winnerPlayerId === null,
    },
    userScore,
    opponentScore,
  };
}
