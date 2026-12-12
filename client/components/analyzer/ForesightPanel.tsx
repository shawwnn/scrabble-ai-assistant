import { ChevronDown, Sparkles } from "lucide-react";
import type { ForesightResponse } from "@shared/foresight";
import ForesightScenarioSummary from "./ForesightScenarioSummary";
import {
  foresightStageCopy,
  isForesightBusy,
  type ForesightPanelStage,
} from "./foresight-panel-model";

type Props = {
  open: boolean;
  stage: ForesightPanelStage;
  onRun: () => void;
  onToggle: () => void;
  className?: string;
  result?: ForesightResponse | null;
  disabled?: boolean;
  blockedMessage?: string;
};
export default function ForesightPanel({
  open,
  stage,
  onRun,
  onToggle,
  className = "",
  result = null,
  disabled = false,
  blockedMessage,
}: Props) {
  const busy = isForesightBusy(stage);
  return (
    <section
      className={[
        "rounded-xl border border-premium-tl/40 bg-premium-tl/5 p-3",
        className,
      ].join(" ")}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-action-id="foresight"
          onClick={onRun}
          disabled={busy || disabled}
          className="inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-premium-tl px-3 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{busy ? foresightStageCopy[stage] : "Foresight"}</span>
        </button>
        {open && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse Foresight"
            className="rounded-lg border border-border bg-background p-2 text-muted-foreground"
          >
            <ChevronDown className="h-4 w-4 rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
      {open && (
        <div className="mt-3 space-y-1 text-sm" aria-live="polite">
          <p className="font-semibold text-foreground">
            {foresightStageCopy[stage]}
          </p>
          {disabled && !busy && blockedMessage && (
            <p className="text-muted-foreground">{blockedMessage}</p>
          )}
          {result?.scenarios.length ? (
            <div className="space-y-2">
              {result.durationMs !== undefined && (
                <p className="text-xs text-muted-foreground">
                  Calculated in {(result.durationMs / 1000).toFixed(1)}s.
                </p>
              )}
              {result.scenarios.slice(0, 3).map((scenario, index) => (
                <div
                  key={`${scenario.currentMove.word}-${scenario.favorableTiles.join("")}-${index}`}
                >
                  {index > 0 && (
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Alternative {index}
                    </p>
                  )}
                  <ForesightScenarioSummary scenario={scenario} />
                </div>
              ))}
              {result.message && (
                <p className="text-xs text-muted-foreground">
                  {result.message}
                </p>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground">
              {result?.message ??
                "Current move, leave, draw, and future-play evidence will appear here."}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
