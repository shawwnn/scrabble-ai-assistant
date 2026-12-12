import type { DefensiveForesightResponse } from "@shared/foresight-defensive-contract";
import type { ForesightPanelStage } from "./foresight-panel-model";
import DefensiveForesightTrigger from "./DefensiveForesightTrigger";
import DefensiveWarningList from "./DefensiveWarningList";
import DefensiveForesightResultMeta from "./DefensiveForesightResultMeta";

type Props = {
  open: boolean;
  result: DefensiveForesightResponse | null;
  stage: ForesightPanelStage;
  onRun: () => void;
  onToggle: () => void;
  disabled?: boolean;
  blockedMessage?: string;
  showTrigger?: boolean;
};

export default function DefensiveForesightPanel({
  open,
  result,
  stage,
  onRun,
  onToggle,
  disabled = false,
  blockedMessage,
  showTrigger = true,
}: Props) {
  return (
    <section
      className="mt-3 rounded-xl border border-amber-300/60 bg-amber-50/50 p-3"
      aria-live="polite"
    >
      <DefensiveForesightTrigger
        open={open}
        stage={stage}
        onRun={onRun}
        onToggle={onToggle}
        disabled={disabled}
        blockedMessage={blockedMessage}
        showTrigger={showTrigger}
      />
      {open && result ? <DefensiveForesightResultMeta result={result} /> : null}
      {open && result?.warnings.length ? (
        <DefensiveWarningList warnings={result.warnings} />
      ) : open ? (
        <p className="text-sm text-muted-foreground">
          {result?.message ?? "No defensive result yet."}
        </p>
      ) : null}
    </section>
  );
}
