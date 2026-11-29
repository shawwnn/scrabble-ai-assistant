import { RotateCcw, X } from "lucide-react";

type Props = {
  selectedLetter: string;
  canUndo: boolean;
  onSelect: (letter: string) => void;
  onClear: () => void;
  onUndo: () => void;
};

export default function MobileTilePicker({ selectedLetter, canUndo, onSelect, onClear, onUndo }: Props) {
  return (
    <section className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 lg:hidden" aria-label="Mobile quick place controls">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wider text-primary">Quick place</p><p className="mt-1 text-xs text-muted-foreground">Choose once, then tap multiple board squares.</p></div>
        <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:w-auto sm:flex sm:shrink-0">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/30 bg-background text-sm font-bold text-primary" aria-label={`Selected letter: ${selectedLetter || "none"}`}>{selectedLetter || "—"}</span>
          <button type="button" onClick={onUndo} disabled={!canUndo} title="Undo last placement" className="inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-border bg-background px-2 text-xs font-semibold whitespace-nowrap disabled:opacity-40 sm:px-3"><RotateCcw className="h-4 w-4 shrink-0" /><span>Undo</span></button>
          <button type="button" onClick={onClear} disabled={!selectedLetter} title="Clear selected letter" className="inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-border bg-background px-2 text-xs font-semibold whitespace-nowrap disabled:opacity-40 sm:px-3"><X className="h-4 w-4 shrink-0" /><span>Clear</span></button>
        </div>
      </div>
      <div className="grid grid-cols-9 gap-1">{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "?"].map((letter) => <button type="button" key={letter} onClick={() => onSelect(letter)} aria-pressed={selectedLetter === letter} className={`grid h-9 min-w-0 place-items-center rounded-md border text-sm font-bold ${selectedLetter === letter ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>{letter}</button>)}</div>
    </section>
  );
}
