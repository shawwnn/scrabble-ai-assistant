import { useState } from "react";

type Props = {
  enabled: boolean;
  armed: boolean;
  selectedLetter: string;
  onToggle: () => void;
};

export default function KeyboardTileStatus({ enabled, armed, selectedLetter, onToggle }: Props) {
  const [expanded, setExpanded] = useState(false);
  const activeLetter = enabled && armed && selectedLetter ? selectedLetter : "—";
  const stateLabel = !enabled ? "Off" : armed ? "Armed" : "Ready";
  return (
    <section className="rounded-xl border border-primary/20 bg-primary/5 p-2" aria-label="Keyboard hotkey controls" aria-live="polite">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Hotkeys</span>
          <span className={`truncate text-xs font-semibold ${enabled ? "text-foreground" : "text-muted-foreground"}`}>
            {enabled ? stateLabel : "Off"}
          </span>
          <span aria-hidden="true" className="ml-auto text-xs text-muted-foreground">{expanded ? "▴" : "▾"}</span>
        </button>
        <button
          type="button"
          aria-label={`Turn hotkeys ${enabled ? "off" : "on"}`}
          aria-pressed={enabled}
          onClick={onToggle}
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${!enabled ? "bg-border text-muted-foreground" : armed ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}
        >
          {enabled ? "On" : "Off"}
        </button>
      </div>
      {expanded && <div className="mt-2 border-t border-primary/20 pt-2">
        <p className="text-xs leading-5 text-muted-foreground">{!enabled ? "Keyboard selection is off." : armed ? "Press A–Z to choose a tile, Space or ? for a blank, then click a board square. Backspace undoes." : "Keyboard selection is ready but inactive. Click the board once to arm it."}</p>
        <p className="mt-2 text-xs font-semibold text-foreground">Active key: <kbd className="ml-1 inline-grid h-6 min-w-6 place-items-center rounded border border-border bg-background px-1.5 font-mono text-sm text-primary">{activeLetter}</kbd>{enabled && armed && selectedLetter && <span className="ml-2 text-emerald-700">active</span>}</p>
      </div>}
    </section>
  );
}
