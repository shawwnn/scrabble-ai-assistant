import type { AnalyzeErrorResponse, AnalyzeResponse, ImageAnalyzeErrorCode } from "@shared/api";
import { TOTAL_PROCESSING_TIMEOUT_MS } from "@/lib/analyzer-processing";
import { startAnalyzerMeasurement } from "@/lib/analyzer-performance";

export class ImageAnalyzeError extends Error {
  constructor(message: string, readonly code: ImageAnalyzeErrorCode) { super(message); }
}

export async function requestImageAnalysis(file: File): Promise<AnalyzeResponse> {
  const measurement = startAnalyzerMeasurement("image-request");
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    const response = await fetch("/api/analyze-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: { mimeType: file.type, data: btoa(binary) } }),
      signal: AbortSignal.timeout(TOTAL_PROCESSING_TIMEOUT_MS),
    });
    let body: AnalyzeResponse | AnalyzeErrorResponse;
    try {
      body = (await response.json()) as AnalyzeResponse | AnalyzeErrorResponse;
    } catch {
      throw new ImageAnalyzeError(
        response.ok ? "Image analysis returned an invalid response." : "Image analysis service returned an invalid response.",
        response.status >= 500 ? "ANALYSIS_FAILED" : "OCR_EXTRACTION_FAILED",
      );
    }
    if (!response.ok) {
      const code = "code" in body && body.code
        ? body.code
        : response.status >= 500
          ? "ANALYSIS_FAILED"
          : "OCR_EXTRACTION_FAILED";
      throw new ImageAnalyzeError("error" in body ? body.error : "Image analysis failed.", code);
    }
    return body as AnalyzeResponse;
  } finally {
    measurement.end();
  }
}
