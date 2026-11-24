import { readFile } from "node:fs/promises";
import { readdir } from "node:fs/promises";
import path from "node:path";
import type { RequestHandler } from "express";

const fixturesDirectory = path.resolve(process.cwd(), "server/fixtures");

export const handleFixtures: RequestHandler = async (_req, res) => {
  try {
    const names = (await readdir(fixturesDirectory))
      .filter((name) => name.endsWith("-board.json"))
      .map((name) => name.replace(/-board\.json$/, ""))
      .sort();
    res.json({ fixtures: names });
  } catch {
    res.status(500).json({ error: "Fixtures are unavailable." });
  }
};

export const handleFixture: RequestHandler = async (req, res) => {
  const name = String(req.params.name ?? "");
  if (!/^[a-z0-9-]+$/.test(name)) {
    res.status(400).json({ error: "Invalid fixture name." });
    return;
  }

  try {
    const fixture = JSON.parse(await readFile(path.join(fixturesDirectory, `${name}-board.json`), "utf8"));
    res.json({ name, fixture });
  } catch {
    res.status(404).json({ error: "Fixture not found." });
  }
};
