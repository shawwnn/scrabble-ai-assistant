import { useMemo } from "react";
import type { BoardTile } from "@/lib/game-data";
import {
  buildInventoryGroup,
  type InventoryGroup,
  type InventoryTile,
  type TileInventorySource,
} from "@/lib/tile-bag-inventory";
import { cn } from "@/lib/utils";

type BagTile = TileInventorySource & {
  id: string;
  points: number;
};

type Props = {
  bag: ReadonlyArray<BagTile>;
  board: Readonly<Record<string, BoardTile>>;
  rack?: ReadonlyArray<TileInventorySource>;
  selectedIds: ReadonlyArray<string>;
  selectionLimit: number;
  disabled?: boolean;
  onToggle: (tileId: string) => void;
};

const vowelLetters = ["A", "E", "I", "O", "U"];
const consonantLetters = [
  "B",
  "C",
  "D",
  "F",
  "G",
  "H",
  "J",
  "K",
  "L",
  "M",
  "N",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];

function tileAriaLabel(tile: InventoryTile): string {
  if (tile.letter === "?") {
    return tile.status === "seen-board"
      ? "Blank tile, already on the board"
      : tile.status === "seen-rack"
        ? "Blank tile, already in your rack"
        : "Blank tile, unseen";
  }
  if (tile.status === "seen-board")
    return `${tile.letter} tile, already on the board`;
  if (tile.status === "seen-rack")
    return `${tile.letter} tile, already in your rack`;
  return `${tile.letter} tile, unseen, ${tile.points} point${tile.points === 1 ? "" : "s"}`;
}

export default function BagTilePicker({
  bag,
  board,
  rack = [],
  selectedIds,
  selectionLimit,
  disabled = false,
  onToggle,
}: Props) {
  const groups = useMemo(
    () =>
      [
        buildInventoryGroup("Vowels", vowelLetters, bag, board, rack),
        buildInventoryGroup("Consonants", consonantLetters, bag, board, rack),
        buildInventoryGroup("Blanks", ["?"], bag, board, rack),
      ] satisfies InventoryGroup[],
    [bag, board, rack],
  );

  return (
    <div
      className="bag-tile-picker min-h-0 flex-1 space-y-3 overflow-visible pr-0 md:space-y-7 md:overflow-y-auto md:pr-1"
      data-tile-hotkeys="true"
    >
      <div
        className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/40 p-2"
        aria-label="Unseen tiles by group"
      >
        {groups.map((group) => {
          const unseenCount = group.tiles.filter(
            (tile) => tile.status === "unseen",
          ).length;

          return (
            <div key={group.label} className="min-w-0 text-center">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground sm:text-xs">
                {group.label}
              </p>
              <p className="text-base font-bold text-foreground sm:text-lg">
                {unseenCount}
              </p>
            </div>
          );
        })}
      </div>
      {groups.map((group) => {
        const unseenCount = group.tiles.filter(
          (tile) => tile.status === "unseen",
        ).length;

        return (
          <section
            key={group.label}
            aria-label={`${group.label}: ${unseenCount} unseen, ${group.tiles.length} total`}
          >
            <h3 className="bag-picker-group-title mb-2 text-xl font-normal tracking-tight text-foreground sm:text-2xl">
              {group.label}
            </h3>
            <div className="bag-tile-grid">
              {group.tiles.map((tile) => {
                const isSeen = tile.status !== "unseen";
                const isSelected = Boolean(
                  tile.id && selectedIds.includes(tile.id),
                );
                const canSelect = !isSeen && !disabled;
                const canToggle =
                  isSelected || selectedIds.length < selectionLimit;

                return (
                  <button
                    type="button"
                    key={tile.key}
                    disabled={!canSelect}
                    aria-label={tileAriaLabel(tile)}
                    aria-pressed={isSelected}
                    aria-disabled={!canSelect || !canToggle}
                    title={
                      tile.status === "seen-board"
                        ? "Already placed on the board"
                        : tile.status === "seen-rack"
                          ? "Already in your rack"
                          : undefined
                    }
                    onClick={() => {
                      if (tile.id && canSelect && canToggle) onToggle(tile.id);
                    }}
                    className={cn(
                      "bag-picker-tile",
                      isSeen && "bag-picker-tile-seen",
                      tile.status === "seen-board" &&
                        "bag-picker-tile-on-board",
                      isSelected && "bag-picker-tile-selected",
                    )}
                  >
                    {tile.letter === "?" ? null : tile.letter}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <p className="bag-picker-footnote text-xs text-muted-foreground">
        Full-color tiles are unseen and remain in the bag. Muted tiles have
        already been seen on the board or in your rack.
      </p>
    </div>
  );
}
