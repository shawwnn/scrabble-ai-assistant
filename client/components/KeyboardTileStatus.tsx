type Props = {
  enabled: boolean;
  armed: boolean;
  selectedLetter: string;
  onToggle: () => void;
};

export default function KeyboardTileStatus({ enabled, armed, selectedLetter, onToggle }: Props) {
  const activeLetter = enabled && armed && selectedLetter ? selectedLetter : "—";
  const stateLabel = !enabled ? "Off" : armed ? "Armed" : "Ready";
  return (
    <div className="rounded-xl border border-border bg-muted/50 p-3" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Keyboard tile</p>
        <button type="button" aria-pressed={enabled} onClick={onToggle} className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${!enabled ? "bg-border text-muted-foreground" : armed ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>
          Hotkeys {stateLabel}
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{!enabled ? "Keyboard selection is off." : armed ? "Press A–Z or ? to choose a tile, then click a board square." : "Keyboard selection is ready but inactive. Click the board once to arm it."}</p>
      <p className="mt-2 text-xs font-semibold text-foreground">Active key: <kbd className="ml-1 inline-grid h-6 min-w-6 place-items-center rounded border border-border bg-background px-1.5 font-mono text-sm text-primary">{activeLetter}</kbd>{enabled && armed && selectedLetter && <span className="ml-2 text-emerald-700">active</span>}</p>
    </div>
  );
}
