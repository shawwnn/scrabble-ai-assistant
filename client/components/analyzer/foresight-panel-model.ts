export type ForesightPanelStage =
  | "idle"
  | "preparing"
  | "thinking"
  | "ready"
  | "unavailable"
  | "error";

export const foresightStageCopy: Record<ForesightPanelStage, string> = {
  idle: "Plan the current turn around a stronger next opportunity.",
  preparing: "Preparing the shared Analyze result…",
  thinking: "Thinking through future opportunities…",
  ready: "Foresight result ready.",
  unavailable: "The position has no probability snapshot yet.",
  error: "Foresight could not complete. Try again.",
};

export function isForesightBusy(stage: ForesightPanelStage): boolean {
  return stage === "preparing" || stage === "thinking";
}
