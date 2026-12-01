import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  primaryLabel: string;
  primaryBusy?: boolean;
  primaryBusyLabel?: string;
  primaryType?: "button" | "submit";
  onPrimary?: () => void;
  onClear: () => void;
  clearDisabled?: boolean;
  clearLabel?: string;
  className?: string;
};

export default function AnalyzerActionButtons({
  primaryLabel,
  primaryBusy = false,
  primaryBusyLabel = "Analyzing…",
  primaryType = "button",
  onPrimary,
  onClear,
  clearDisabled = false,
  clearLabel = "Clear board",
  className,
}: Props) {
  return (
    <div className={cn("flex min-w-0 gap-2", className)}>
      <button
        type={primaryType}
        onClick={onPrimary}
        disabled={primaryBusy}
        aria-busy={primaryBusy}
        className="inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:cursor-wait disabled:opacity-60"
      >
        {primaryBusy && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />}
        <span>{primaryBusy ? primaryBusyLabel : primaryLabel}</span>
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={clearDisabled}
        aria-label={clearLabel}
        title={clearLabel}
        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-muted-foreground transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <X className="h-4 w-4" aria-hidden="true" />
        <span>{clearLabel}</span>
      </button>
    </div>
  );
}
