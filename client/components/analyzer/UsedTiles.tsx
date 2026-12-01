import type { PlacedTile } from "@shared/api";
import { tilePoints } from "@shared/tiles";

export default function UsedTiles({ tiles }: { tiles: PlacedTile[] }) {
  if (!tiles.length) return <span className="text-muted-foreground">—</span>;

  return (
    <div className="flex flex-wrap gap-1" aria-label={`Used tiles: ${tiles.map((tile) => tile.letter).join(" ")}`}>
      {tiles.map((tile, index) => (
        <span
          key={`${tile.row}-${tile.col}-${tile.letter}-${index}`}
          className={`relative grid h-8 w-8 min-w-8 shrink-0 place-items-center rounded-md border p-0 text-sm font-extrabold leading-none shadow-sm ${tile.blank ? "border-sky-300 bg-sky-50 text-sky-700" : "border-amber-200 bg-tile text-slate-900"}`}
        >
          {tile.letter}
          <small className="absolute bottom-0.5 right-0.5 text-[7px] font-bold leading-none">{tile.blank ? 0 : tilePoints[tile.letter] ?? 0}</small>
        </span>
      ))}
    </div>
  );
}
