import BagTilePicker from "@/components/game/BagTilePicker";
import type { BoardTile, Tile } from "@/lib/game-data";

type Props = {
  bag: ReadonlyArray<Tile>;
  board: Readonly<Record<string, BoardTile>>;
  rack: ReadonlyArray<Tile>;
  remaining: number;
};

export default function ManualTileBagPanel({
  bag,
  board,
  rack,
  remaining,
}: Props) {
  return (
    <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto">
      <p className="text-sm leading-5 text-muted-foreground">
        {remaining} unseen tile{remaining === 1 ? "" : "s"} remain after the
        visible board and rack. Full-color tiles are unseen; muted tiles have
        already been seen.
      </p>
      <BagTilePicker
        bag={bag}
        board={board}
        rack={rack}
        selectedIds={[]}
        selectionLimit={0}
        disabled
        onToggle={() => undefined}
      />
    </div>
  );
}
