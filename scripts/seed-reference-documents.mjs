import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");

const client = createClient(url, key);
const root = process.cwd();
const rows = [];

for (const name of (await readdir(path.join(root, "server/fixtures"))).filter((file) => file.endsWith("-board.json"))) {
  rows.push({
    kind: "fixture",
    document_id: name.replace(/-board\.json$/, ""),
    data: JSON.parse(await readFile(path.join(root, "server/fixtures", name), "utf8")),
  });
}

for (const name of (await readdir(path.join(root, "server/gameplay-reference"), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name)) {
  rows.push({
    kind: "gameplay",
    document_id: name,
    data: JSON.parse(await readFile(path.join(root, "server/gameplay-reference", name, "game-data.json"), "utf8")),
  });
}

const { error } = await client.from("reference_documents").upsert(rows, { onConflict: "kind,document_id" });
if (error) throw error;
console.log(`Seeded ${rows.length} reference documents.`);
