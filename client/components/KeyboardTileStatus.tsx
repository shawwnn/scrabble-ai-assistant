type Props = {
  enabled: boolean;
  armed: boolean;
  selectedLetter: string;
  onToggle: () => void;
};

export default function KeyboardTileStatus({ enabled, armed, selectedLetter, onToggle }: Props) {
  const activeLetter = enabled && armed && selectedLetter ? selectedLetter : "—";
  return (
    <div className="rounded-xl border border-border bg-muted/50 p-3" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Keyboard tile</p>
        <button type="button" aria-pressed={enabled} onClick={onToggle} className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${enabled ? "bg-emerald-100 text-emerald-700" : "bg-border text-muted-foreground"}`}>
          Hotkeys {enabled ? "On" : "Off"}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{armed ? "Press A–Z or ? to choose a tile, then click a board square." : "Click the board once to arm keyboard tile selection."}</p>
      <p className="mt-2 text-xs font-semibold text-foreground">Active key: <kbd className="ml-1 inline-grid h-6 min-w-6 place-items-center rounded border border-border bg-background px-1.5 font-mono text-sm text-primary">{activeLetter}</kbd>{enabled && armed && selectedLetter && <span className="ml-2 text-emerald-700">active</span>}</p>
    </div>
  );
}
