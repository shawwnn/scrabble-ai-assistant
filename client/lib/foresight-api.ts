import type { AnalyzeErrorResponse } from "@shared/api";
import type { ForesightRequest, ForesightResponse } from "@shared/foresight";
import type {
  DefensiveForesightRequest,
  DefensiveForesightResponse,
} from "@shared/foresight-defensive-contract";

export async function requestForesight(
  request: ForesightRequest,
): Promise<ForesightResponse> {
  const response = await fetch("/api/foresight", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const body = (await response.json()) as
    | ForesightResponse
    | AnalyzeErrorResponse;
  if (!response.ok) {
    throw new Error("error" in body ? body.error : "Foresight failed.");
  }
  return body as ForesightResponse;
}

export async function requestDefensiveForesight(
  request: DefensiveForesightRequest,
): Promise<DefensiveForesightResponse> {
  const response = await fetch("/api/foresight/defensive", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const body = (await response.json()) as DefensiveForesightResponse & {
    error?: string;
  };
  if (!response.ok)
    throw new Error(body.error ?? "Defensive Foresight failed.");
  return body;
}
