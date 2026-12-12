import { ChevronDown } from "lucide-react";
import {
  isForesightBusy,
  type ForesightPanelStage,
} from "./foresight-panel-model";
import DefensiveForesightButton from "./DefensiveForesightButton";

type Props = {
  open: boolean;
  stage: ForesightPanelStage;
  onRun: () => void;
  onToggle: () => void;
  disabled?: boolean;
  blockedMessage?: string;
  showTrigger?: boolean;
};

export default function DefensiveForesightTrigger({
  open,
  stage,
  onRun,
  onToggle,
  disabled = false,
  blockedMessage,
  showTrigger = true,
}: Props) {
  const busy = isForesightBusy(stage);
  return (
    <>
      <div className="flex items-center gap-2">
        {showTrigger ? (
          <DefensiveForesightButton
            busy={busy}
            disabled={disabled}
            onRun={onRun}
          />
        ) : (
          <p className="min-w-0 flex-1 text-sm font-bold">
            Defensive Foresight
          </p>
        )}
        {open && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse Defensive Foresight"
            className="rounded-lg border border-border bg-background p-2 text-muted-foreground"
          >
            <ChevronDown className="h-4 w-4 rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
      {disabled && !busy && blockedMessage && (
        <p className="mt-2 text-xs text-muted-foreground">{blockedMessage}</p>
      )}
    </>
  );
}
