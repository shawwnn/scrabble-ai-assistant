export type ForesightEligibility =
  | "analyze-required"
  | "analyzing"
  | "eligible";

type ForesightEligibilityInput = {
  hasAnalyzeResult: boolean;
  analyzing: boolean;
};

export function getForesightEligibility({
  hasAnalyzeResult,
  analyzing,
}: ForesightEligibilityInput): ForesightEligibility {
  if (analyzing) return "analyzing";
  return hasAnalyzeResult ? "eligible" : "analyze-required";
}

export function isForesightEligible(input: ForesightEligibilityInput): boolean {
  return getForesightEligibility(input) === "eligible";
}
