import type { RequestHandler } from "express";
import { getReferenceDocument, listReferenceDocuments, saveReferenceDocument } from "../lib/reference-store.js";

export const handleFixtures: RequestHandler = async (req, res) => {
  try {
    const status = String(req.query.status ?? "all");
    if (!["all", "reviewed", "not-reviewed"].includes(status)) {
      res.status(400).json({ error: "Invalid fixture status filter." });
      return;
    }
    const documents = await listReferenceDocuments("fixture");
    const filtered = documents.map(({ id, data }) => ({ name: id, reviewed: data.reviewed === true }))
      .filter(({ reviewed }) => status === "all" || (status === "reviewed" ? reviewed : !reviewed));
    const sorted = filtered.map(({ name, reviewed }) => ({ name, reviewed })).sort((a, b) => a.name.localeCompare(b.name));
    res.json({ fixtures: sorted.map(({ name }) => name), reviewed: Object.fromEntries(sorted.map(({ name, reviewed }) => [name, reviewed])) });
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
    const fixture = await getReferenceDocument("fixture", name);
    if (!fixture) {
      res.status(404).json({ error: "Fixture not found." });
      return;
    }
    res.json({ name, fixture });
  } catch {
    res.status(404).json({ error: "Fixture not found." });
  }
};

export const updateFixture: RequestHandler = async (req, res) => {
  const name = String(req.params.name ?? "");
  if (!/^[a-z0-9-]+$/.test(name)) {
    res.status(400).json({ error: "Invalid fixture name." });
    return;
  }

  const body = req.body as { occupied_tiles?: unknown; rack?: unknown; reviewed?: unknown };
  if (!body || typeof body.occupied_tiles !== "object" || Array.isArray(body.occupied_tiles) || !Array.isArray(body.rack)) {
    res.status(400).json({ error: "Fixture updates require occupied_tiles and rack." });
    return;
  }

  try {
    const fixture = await getReferenceDocument("fixture", name);
    if (!fixture) {
      res.status(404).json({ error: "Fixture not found or could not be saved." });
      return;
    }
    fixture.occupied_tiles = body.occupied_tiles;
    fixture.rack = body.rack;
    if (typeof body.reviewed === "boolean") fixture.reviewed = body.reviewed;
    await saveReferenceDocument("fixture", name, fixture);
    res.json({ name, fixture });
  } catch {
    res.status(404).json({ error: "Fixture not found or could not be saved." });
  }
};
