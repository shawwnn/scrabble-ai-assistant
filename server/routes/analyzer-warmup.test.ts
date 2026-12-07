import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { AnalyzeErrorResponse, AnalyzerWarmupResponse } from "@shared/api";
import { createServer } from "../index";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "analyzer-warmup-"));
  writeFileSync(path.join(directory, "CSW2024.txt"), "('RE', 2, 1.0)\n");
  writeFileSync(path.join(directory, "NWL2023.txt"), "RE\n");
  vi.stubEnv("DICTIONARY_DIR", directory);
  server = createServer().listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
  vi.unstubAllEnvs();
});

describe("GET /api/analyzer/warm", () => {
  it("loads the requested dictionaries and reports readiness", async () => {
    const response = await fetch(
      `${baseUrl}/api/analyzer/warm?dictionaries=CSW2024`,
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("server-timing")).toContain("dictionary-warm;");
    expect(await response.json()).toEqual({
      ready: true,
      dictionaries: ["CSW2024"],
    } satisfies AnalyzerWarmupResponse);
  });

  it("loads both configured dictionaries by default", async () => {
    const response = await fetch(`${baseUrl}/api/analyzer/warm`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ready: true,
      dictionaries: ["CSW2024", "NWL2023"],
    } satisfies AnalyzerWarmupResponse);
  });

  it("rejects unknown dictionaries", async () => {
    const response = await fetch(
      `${baseUrl}/api/analyzer/warm?dictionaries=UNKNOWN`,
    );

    expect(response.status).toBe(400);
    const body = (await response.json()) as AnalyzeErrorResponse;
    expect(body.error).toBe("Invalid dictionary warm-up request");
  });

  it("reports unavailable dictionary files", async () => {
    vi.stubEnv("DICTIONARY_DIR", mkdtempSync(path.join(tmpdir(), "missing-dictionary-")));
    const response = await fetch(
      `${baseUrl}/api/analyzer/warm?dictionaries=CSW2024`,
    );

    expect(response.status).toBe(503);
    const body = (await response.json()) as AnalyzeErrorResponse;
    expect(body.error).toContain("Word list CSW2024 was not found");
  });
});
