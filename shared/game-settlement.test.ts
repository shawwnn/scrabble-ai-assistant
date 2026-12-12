import { describe, expect, it } from "vitest";
import { rackPoints, settleGameEnd } from "./game-settlement";

const user = {
  id: "user",
  score: 100,
  rack: [
    { letter: "Q", points: 10 },
    { letter: "?", wildcard: true },
  ],
};
const opponent = { id: "opponent", score: 90, rack: null };

describe("game settlement", () => {
  it("counts blanks as zero", () => {
    expect(rackPoints(user.rack)).toBe(10);
  });

  it("transfers the known user rack value when the opponent rack is unknown", () => {
    const settlement = settleGameEnd({ kind: "normal", user, opponent });
    expect(settlement.userScore).toBe(90);
    expect(settlement.opponentScore).toBe(100);
    expect(settlement.result.winnerPlayerId).toBe("opponent");
    expect(settlement.result.opponentUnplayedPoints).toBeNull();
  });

  it("settles both known racks when one player goes out", () => {
    const settlement = settleGameEnd({
      kind: "normal",
      user: { ...user, rack: [] },
      opponent: { id: "opponent", score: 90, rack: [{ letter: "Z" }] },
    });
    expect(settlement.userScore).toBe(110);
    expect(settlement.opponentScore).toBe(80);
    expect(settlement.result.winnerPlayerId).toBe("user");
  });

  it("makes the non-resigning player the winner without adjustment", () => {
    const settlement = settleGameEnd({
      kind: "resignation",
      user,
      opponent,
    });
    expect(settlement.userScore).toBe(100);
    expect(settlement.opponentScore).toBe(90);
    expect(settlement.result.winnerPlayerId).toBe("opponent");
    expect(settlement.result.userScoreAdjustment).toBe(0);
  });

  it("makes the user the winner when the opponent resigns", () => {
    const settlement = settleGameEnd({
      kind: "resignation",
      resigningPlayerId: opponent.id,
      user,
      opponent,
    });
    expect(settlement.result.winnerPlayerId).toBe("user");
    expect(settlement.result.opponentScoreAdjustment).toBe(0);
  });

  it("records a tie after normal settlement", () => {
    const settlement = settleGameEnd({
      kind: "normal",
      user: { ...user, score: 10, rack: [{ letter: "A" }] },
      opponent: { id: "opponent", score: 8, rack: null },
    });
    expect(settlement.result.isTie).toBe(true);
    expect(settlement.result.winnerPlayerId).toBeNull();
  });
});
