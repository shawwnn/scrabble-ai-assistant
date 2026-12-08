import { RotateCcw, X } from "lucide-react";
import { useState } from "react";

type Props = {
  selectedLetter: string;
  canUndo: boolean;
  forceVisible?: boolean;
  startExpanded?: boolean;
  onSelect: (letter: string) => void;
  onClear: () => void;
  onUndo: () => void;
};

export default function MobileTilePicker({
  selectedLetter,
  canUndo,
  forceVisible = false,
  startExpanded = false,
  onSelect,
  onClear,
  onUndo,
}: Props) {
  const [expanded, setExpanded] = useState(startExpanded);

  return (
    <section
      className={`relative rounded-xl border p-2 ${forceVisible ? "" : "lg:hidden"} ${selectedLetter || expanded ? "border-primary/40 bg-background shadow-md shadow-primary/10" : "border-primary/20 bg-primary/95 text-primary-foreground shadow-sm"}`}
      aria-label="Mobile quick place controls"
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className={`flex min-w-0 flex-1 items-center gap-1.5 text-left ${selectedLetter && !expanded ? "text-foreground" : ""}`}
        >
          <span
            className={`shrink-0 text-xs font-semibold uppercase tracking-wider ${selectedLetter || expanded ? "text-primary" : "text-primary-foreground"}`}
          >
            Quick place
          </span>
          <span
            className={`truncate text-xs font-semibold ${selectedLetter || expanded ? "text-muted-foreground" : "text-primary-foreground/80"}`}
          >
            {selectedLetter
              ? `Selected ${selectedLetter} · tap squares to place`
              : "Choose a tile or type a letter"}
          </span>
          <span
            aria-hidden="true"
            className={`ml-auto shrink-0 text-xs ${selectedLetter || expanded ? "text-muted-foreground" : "text-primary-foreground/80"}`}
          >
            {expanded ? "▴" : "▾"}
          </span>
        </button>
        <label
          className={`flex h-9 w-[4.5rem] shrink-0 items-center rounded-md border px-2 ${selectedLetter || expanded ? "border-primary/30 bg-background" : "border-primary-foreground/40 bg-primary-foreground/10"}`}
        >
          <span className="sr-only">Type a letter to select</span>
          <input
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={1}
            placeholder="Type"
            aria-label="Type a letter to select"
            onInput={(event) => {
              const input = event.currentTarget;
              const letter = input.value
                .toUpperCase()
                .replace(/[^A-Z?]/g, "")
                .slice(-1);
              input.value = "";
              if (letter) onSelect(letter);
            }}
            onKeyDown={(event) => {
              if (event.key === " ") {
                event.preventDefault();
                onSelect("?");
              } else if (event.key === "Backspace") {
                event.preventDefault();
                if (canUndo) onUndo();
                else onClear();
              }
            }}
            className={`w-full min-w-0 bg-transparent text-center text-sm font-bold uppercase outline-none placeholder:text-xs placeholder:font-semibold ${selectedLetter || expanded ? "text-foreground placeholder:text-muted-foreground" : "text-primary-foreground placeholder:text-primary-foreground/70"}`}
          />
        </label>
      </div>
      {expanded && (
        <div className="border-t border-primary/20 pt-2">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 text-xs text-muted-foreground">
              Choose once, then tap multiple board squares.
            </p>
            <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:w-auto sm:flex sm:shrink-0">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/30 bg-background text-sm font-bold text-primary"
                aria-label={`Selected letter: ${selectedLetter || "none"}`}
              >
                {selectedLetter || "—"}
              </span>
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo last placement"
                className="inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-border bg-background px-2 text-xs font-semibold whitespace-nowrap disabled:opacity-40 sm:px-3"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={onClear}
                disabled={!selectedLetter}
                title="Clear selected letter"
                className="inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-border bg-background px-2 text-xs font-semibold whitespace-nowrap disabled:opacity-40 sm:px-3"
              >
                <X className="h-4 w-4 shrink-0" />
                <span>Clear</span>
              </button>
            </div>
          </div>
          <div className={startExpanded ? "mt-2 grid grid-cols-7 gap-1" : "mt-2 grid grid-cols-9 gap-1"}>
            {[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "?"].map((letter) => (
              <button
                type="button"
                key={letter}
                onClick={() => {
                  onSelect(letter);
                  setExpanded(false);
                }}
                aria-pressed={selectedLetter === letter}
                className={`grid ${startExpanded ? "h-11" : "h-9"} min-w-0 place-items-center rounded-md border text-sm font-bold ${selectedLetter === letter ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
