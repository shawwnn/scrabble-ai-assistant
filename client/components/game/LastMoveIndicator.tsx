import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import type { GameStatusMessage } from "@/lib/game-status";
import { cn } from "@/lib/utils";

type PlacementPreview = {
  word: string;
  score: number;
  position: number;
  total?: number;
  failed?: boolean;
  disabled: boolean;
  onCycle: (step: -1 | 1) => void;
};

type LastMoveIndicatorProps = {
  status: GameStatusMessage;
  className?: string;
  preview?: PlacementPreview;
};

export default function LastMoveIndicator({
  status,
  className,
  preview,
}: LastMoveIndicatorProps) {
  const label =
    status.kind === "last-move"
      ? "Last completed move"
      : status.kind === "current-turn"
        ? "Current turn"
        : "Game status";

  return (
    <section
      aria-label={preview ? "Placement preview" : label}
      aria-live={preview ? undefined : "polite"}
      className={cn(
        "flex min-h-10 w-full max-w-full items-center gap-2 overflow-x-auto rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs leading-5 text-foreground shadow-sm sm:min-h-11 sm:gap-3 sm:px-4 sm:py-2.5 sm:text-sm",
        preview && "justify-between overflow-hidden py-0 sm:py-0",
        className,
      )}
    >
      {preview ? (
        <PlacementControls preview={preview} />
      ) : (
        <>
          <Clock3
            className="h-4 w-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="min-w-max whitespace-nowrap font-semibold">
            {status.message}
          </p>
        </>
      )}
    </section>
  );
}

function PlacementControls({ preview }: { preview: PlacementPreview }) {
  const buttonClass =
    "grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50";

  return (
    <>
      <p className="min-w-0 truncate font-semibold">
        <span className="mr-2 hidden text-muted-foreground xl:inline">
          Preview
        </span>
        {preview.word} · {preview.score} pts
      </p>
      {preview.total ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            className={buttonClass}
            id="previous-placement"
            aria-label="Previous placement"
            disabled={preview.disabled}
            onClick={() => preview.onCycle(-1)}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <span
            className="min-w-14 text-center tabular-nums"
            aria-live="polite"
          >
            {preview.position} of {preview.total}
          </span>
          <button
            type="button"
            className={buttonClass}
            id="next-placement"
            aria-label="Next placement"
            disabled={preview.disabled}
            onClick={() => preview.onCycle(1)}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <span role="status" className="shrink-0 text-muted-foreground">
          {preview.failed ? "Placements unavailable" : "Loading placements…"}
        </span>
      )}
    </>
  );
}
