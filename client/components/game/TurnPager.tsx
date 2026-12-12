import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TurnPagerProps = {
  position: number;
  total: number;
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  currentLabel?: string;
  compact?: boolean;
  className?: string;
};

export default function TurnPager({
  position,
  total,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  currentLabel,
  compact = false,
  className,
}: TurnPagerProps) {
  return (
    <nav
      className={cn("flex items-center justify-between gap-3", className)}
      aria-label="Turn pagination"
    >
      <Button
        type="button"
        data-action-id="previous-turn"
        aria-label="Previous turn"
        aria-keyshortcuts="ArrowLeft"
        variant="outline"
        className={cn(
          "min-h-11",
          compact ? "w-11 flex-none px-2" : "flex-1 sm:flex-none",
        )}
        onClick={onPrevious}
        disabled={!canPrevious}
      >
        {compact ? "←" : "← Previous"}
      </Button>
      <span
        className={cn(
          "shrink-0 text-center text-sm font-semibold text-muted-foreground",
          compact && "max-w-16 truncate text-xs",
        )}
      >
        {currentLabel ?? `${position + 1} of ${total}`}
      </span>
      <Button
        type="button"
        data-action-id="next-turn"
        aria-label="Next turn"
        aria-keyshortcuts="ArrowRight"
        className={cn(
          "min-h-11",
          compact ? "w-11 flex-none px-2" : "flex-1 sm:flex-none",
        )}
        onClick={onNext}
        disabled={!canNext}
      >
        {compact ? "→" : "Next →"}
      </Button>
    </nav>
  );
}
