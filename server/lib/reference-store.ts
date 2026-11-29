import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSupabase, hasSupabaseConfig } from "../db/supabase.js";

export type ReferenceKind = "fixture" | "gameplay";
export type ReferenceDocument = Record<string, unknown>;

const tableName = "reference_documents";

function localDirectory(kind: ReferenceKind): string {
  return path.resolve(process.cwd(), kind === "fixture" ? "server/fixtures" : "server/gameplay-reference");
}

function localFilePath(kind: ReferenceKind, id: string): string {
  return kind === "fixture"
    ? path.join(localDirectory(kind), `${id}-board.json`)
    : path.join(localDirectory(kind), id, "game-data.json");
}

export async function listReferenceDocuments(kind: ReferenceKind): Promise<Array<{ id: string; data: ReferenceDocument }>> {
  if (hasSupabaseConfig()) {
    const { data, error } = await getSupabase()
      .from(tableName)
      .select("document_id,data")
      .eq("kind", kind)
      .order("document_id");
    if (error) throw error;
    return (data ?? []).map((row) => ({ id: String(row.document_id), data: row.data as ReferenceDocument }));
  }

  if (kind === "fixture") {
    const names = (await readdir(localDirectory(kind)))
      .filter((name) => name.endsWith("-board.json"))
      .map((name) => name.replace(/-board\.json$/, ""))
      .sort((a, b) => a.localeCompare(b));
    return Promise.all(names.map(async (id) => ({ id, data: await readLocalDocument(kind, id) })));
  }

  const entries = await readdir(localDirectory(kind), { withFileTypes: true });
  const ids = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort((a, b) => a.localeCompare(b));
  return Promise.all(ids.map(async (id) => ({ id, data: await readLocalDocument(kind, id) })));
}

export async function getReferenceDocument(kind: ReferenceKind, id: string): Promise<ReferenceDocument | null> {
  if (hasSupabaseConfig()) {
    const { data, error } = await getSupabase()
      .from(tableName)
      .select("data")
      .eq("kind", kind)
      .eq("document_id", id)
      .maybeSingle();
    if (error) throw error;
    return data?.data ? data.data as ReferenceDocument : null;
  }

  try {
    return await readLocalDocument(kind, id);
  } catch {
    return null;
  }
}

export async function saveReferenceDocument(kind: ReferenceKind, id: string, document: ReferenceDocument): Promise<void> {
  if (hasSupabaseConfig()) {
    const { error } = await getSupabase().from(tableName).upsert({
      kind,
      document_id: id,
      data: document,
      updated_at: new Date().toISOString(),
    }, { onConflict: "kind,document_id" });
    if (error) throw error;
    return;
  }

  await writeFile(localFilePath(kind, id), `${JSON.stringify(document, null, 2)}\n`, "utf8");
}

async function readLocalDocument(kind: ReferenceKind, id: string): Promise<ReferenceDocument> {
  return JSON.parse(await readFile(localFilePath(kind, id), "utf8")) as ReferenceDocument;
}
