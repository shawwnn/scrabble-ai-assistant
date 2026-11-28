type Props = {
  enabled: boolean;
  selectedLetter: string;
  onToggle: () => void;
};

export default function KeyboardTileStatus({ enabled, selectedLetter, onToggle }: Props) {
  return (
    <div className="rounded-xl border border-border bg-muted/50 p-3" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Keyboard tile</p>
        <button type="button" aria-pressed={enabled} onClick={onToggle} className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${enabled ? "bg-emerald-100 text-emerald-700" : "bg-border text-muted-foreground"}`}>
          Hotkeys {enabled ? "On" : "Off"}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">Press A–Z or ? to choose a tile, then click a board square.</p>
      <p className="mt-2 text-xs font-semibold text-foreground">Active key: <kbd className="ml-1 inline-grid h-6 min-w-6 place-items-center rounded border border-border bg-background px-1.5 font-mono text-sm text-primary">{enabled ? selectedLetter : "—"}</kbd></p>
    </div>
  );
}
