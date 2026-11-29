import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { RequestHandler } from "express";

const referencesDirectory = path.resolve(process.cwd(), "server/gameplay-reference");

export const handleGameplayReferences: RequestHandler = async (_req, res) => {
  try {
    const entries = await readdir(referencesDirectory, { withFileTypes: true });
    const games = await Promise.all(entries.filter((entry) => entry.isDirectory()).map(async (entry) => {
      try {
        const data = JSON.parse(await readFile(path.join(referencesDirectory, entry.name, "game-data.json"), "utf8")) as { gameId?: string; title?: string; status?: string; turns?: unknown[] };
        return { gameId: data.gameId ?? entry.name, title: data.title ?? entry.name, status: data.status ?? "draft", turnCount: data.turns?.length ?? 0 };
      } catch {
        return null;
      }
    }));
    res.json({ games: games.filter(Boolean) });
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
    const data = JSON.parse(await readFile(path.join(referencesDirectory, gameId, "game-data.json"), "utf8"));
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
    const filePath = path.join(referencesDirectory, gameId, "game-data.json");
    const data = JSON.parse(await readFile(filePath, "utf8")) as { turns?: Array<Record<string, unknown>> };
    const turn = data.turns?.find((item) => item.turn === turnNumber);
    if (!turn) {
      res.status(404).json({ error: "Gameplay turn not found." });
      return;
    }
    turn.boardAfter = body.boardAfter;
    turn.reviewStatus = "verified";
    await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    res.json(data);
  } catch {
    res.status(404).json({ error: "Gameplay reference not found or could not be saved." });
  }
};
