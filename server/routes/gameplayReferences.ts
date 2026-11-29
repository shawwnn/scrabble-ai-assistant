import type { RequestHandler } from "express";
import { getReferenceDocument, listReferenceDocuments, saveReferenceDocument } from "../lib/reference-store.js";

export const handleGameplayReferences: RequestHandler = async (_req, res) => {
  try {
    const documents = await listReferenceDocuments("gameplay");
    const games = documents.map(({ id, data }) => ({
      gameId: typeof data.gameId === "string" ? data.gameId : id,
      title: typeof data.title === "string" ? data.title : id,
      status: typeof data.status === "string" ? data.status : "draft",
      turnCount: Array.isArray(data.turns) ? data.turns.length : 0,
    }));
    res.json({ games });
  } catch {
    res.status(500).json({ error: "Gameplay references are unavailable." });
  }
};

export const handleGameplayReference: RequestHandler = async (req, res) => {
  const gameId = String(req.params.gameId ?? "");
  if (!/^full-game-[0-9]{3}$/.test(gameId)) {
    res.status(400).json({ error: "Invalid gameplay reference." });
    return;
  }

  try {
    const data = await getReferenceDocument("gameplay", gameId);
    if (!data) {
      res.status(404).json({ error: "Gameplay reference not found." });
      return;
    }
    res.json(data);
  } catch {
    res.status(404).json({ error: "Gameplay reference not found." });
  }
};

export const updateGameplayTurn: RequestHandler = async (req, res) => {
  const gameId = String(req.params.gameId ?? "");
  const turnNumber = Number(req.params.turnNumber);
  const body = req.body as { boardAfter?: unknown };
  if (!/^full-game-[0-9]{3}$/.test(gameId) || !Number.isInteger(turnNumber) || turnNumber < 1) {
    res.status(400).json({ error: "Invalid gameplay turn." });
    return;
  }
  if (!body || typeof body.boardAfter !== "object" || Array.isArray(body.boardAfter)) {
    res.status(400).json({ error: "Turn corrections require boardAfter coordinates." });
    return;
  }

  try {
    const data = await getReferenceDocument("gameplay", gameId) as { turns?: Array<Record<string, unknown>> } | null;
    if (!data) {
      res.status(404).json({ error: "Gameplay reference not found or could not be saved." });
      return;
    }
    const turn = data.turns?.find((item) => item.turn === turnNumber);
    if (!turn) {
      res.status(404).json({ error: "Gameplay turn not found." });
      return;
    }
    turn.boardAfter = body.boardAfter;
    turn.reviewStatus = "verified";
    await saveReferenceDocument("gameplay", gameId, data);
    res.json(data);
  } catch {
    res.status(404).json({ error: "Gameplay reference not found or could not be saved." });
  }
};
