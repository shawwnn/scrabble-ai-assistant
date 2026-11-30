import type { AnalyzeErrorResponse, AnalyzeRequest, AnalyzeResponse } from "@shared/api";
import { startAnalyzerMeasurement } from "@/lib/analyzer-performance";

export class AnalysisRequestError extends Error {
  constructor(message: string, readonly issues: string[] = []) {
    super(message);
    this.name = "AnalysisRequestError";
  }
}

export async function requestAnalysis(request: AnalyzeRequest): Promise<AnalyzeResponse> {
  const measurement = startAnalyzerMeasurement("request");
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    const body = (await response.json()) as AnalyzeResponse | AnalyzeErrorResponse;
    if (!response.ok) {
      const message = "error" in body ? body.error : "Analysis failed.";
      throw new AnalysisRequestError(message, "issues" in body ? body.issues ?? [] : []);
    }
    return body as AnalyzeResponse;
  } finally {
    measurement.end();
  }
}
