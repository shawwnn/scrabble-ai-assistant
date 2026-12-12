import type { AnalyzeErrorResponse } from "@shared/api";
import type { ForesightRequest, ForesightResponse } from "@shared/foresight";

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
