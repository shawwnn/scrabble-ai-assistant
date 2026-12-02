import { Button } from "@/components/ui/button";

type TurnPagerProps = {
  position: number;
  total: number;
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  currentLabel?: string;
};

export default function TurnPager({
  position,
  total,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  currentLabel,
}: TurnPagerProps) {
  return (
    <nav
      className="flex items-center justify-between gap-3"
      aria-label="Turn pagination"
    >
      <Button
        type="button"
        variant="outline"
        className="min-h-11 flex-1 sm:flex-none"
        onClick={onPrevious}
        disabled={!canPrevious}
      >
        ← Previous
      </Button>
      <span className="shrink-0 text-center text-sm font-semibold text-muted-foreground">
        {currentLabel ?? `${position + 1} of ${total}`}
      </span>
      <Button
        type="button"
        className="min-h-11 flex-1 sm:flex-none"
        onClick={onNext}
        disabled={!canNext}
      >
        Next →
      </Button>
    </nav>
  );
}
