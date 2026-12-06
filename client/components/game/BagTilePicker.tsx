import { useMemo } from "react";
import type { BoardTile } from "@/lib/game-data";
import { cn } from "@/lib/utils";
import { tilePoints } from "@shared/tiles";

type BagTile = {
  id: string;
  letter: string;
  points: number;
  wildcard?: boolean;
};

type InventoryTile = {
  key: string;
  id?: string;
  letter: string;
  points: number;
  status: "available" | "on-board";
};

type TileGroup = {
  label: string;
  letters: string[];
  tiles: InventoryTile[];
};

type Props = {
  bag: ReadonlyArray<BagTile>;
  board: Readonly<Record<string, BoardTile>>;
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

function inventoryLetter(tile: BoardTile): string {
  return tile.wildcard ? "?" : tile.letter;
}

function buildGroup(
  label: string,
  letters: string[],
  bag: ReadonlyArray<BagTile>,
  boardCounts: Readonly<Record<string, number>>,
): TileGroup {
  const tiles = letters.flatMap((letter) => {
    const available = bag
      .filter((tile) => tile.letter === letter)
      .map<InventoryTile>((tile) => ({
        key: tile.id,
        id: tile.id,
        letter,
        points: tile.points,
        status: "available",
      }));
    const onBoard = Array.from(
      { length: boardCounts[letter] ?? 0 },
      (_, index) => ({
        key: `board-${letter}-${index}`,
        letter,
        points: tilePoints[letter] ?? 0,
        status: "on-board" as const,
      }),
    );
    return [...available, ...onBoard];
  });

  return { label, letters, tiles };
}

function tileAriaLabel(tile: InventoryTile): string {
  if (tile.letter === "?") {
    return tile.status === "on-board"
      ? "Blank tile, already on the board"
      : "Blank tile";
  }
  return tile.status === "on-board"
    ? `${tile.letter} tile, already on the board`
    : `${tile.letter} tile, ${tile.points} point${tile.points === 1 ? "" : "s"}`;
}

export default function BagTilePicker({
  bag,
  board,
  selectedIds,
  selectionLimit,
  disabled = false,
  onToggle,
}: Props) {
  const groups = useMemo(() => {
    const boardCounts: Record<string, number> = {};
    Object.values(board).forEach((tile) => {
      const letter = inventoryLetter(tile);
      boardCounts[letter] = (boardCounts[letter] ?? 0) + 1;
    });

    return [
      buildGroup("Vowels", vowelLetters, bag, boardCounts),
      buildGroup("Consonants", consonantLetters, bag, boardCounts),
      buildGroup("Blanks", ["?"], bag, boardCounts),
    ];
  }, [bag, board]);

  return (
    <div
      className="bag-tile-picker min-h-0 flex-1 space-y-3 overflow-visible pr-0 md:space-y-7 md:overflow-y-auto md:pr-1"
      data-tile-hotkeys="true"
    >
      <div
        className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/40 p-2"
        aria-label="Tiles remaining by group"
      >
        {groups.map((group) => {
          const availableCount = group.tiles.filter(
            (tile) => tile.status === "available",
          ).length;

          return (
            <div key={group.label} className="min-w-0 text-center">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground sm:text-xs">
                {group.label}
              </p>
              <p className="text-base font-bold text-foreground sm:text-lg">
                {availableCount}
              </p>
            </div>
          );
        })}
      </div>
      {groups.map((group) => {
        const availableCount = group.tiles.filter(
          (tile) => tile.status === "available",
        ).length;

        return (
          <section
            key={group.label}
            aria-label={`${group.label}: ${availableCount}`}
          >
            <h3 className="bag-picker-group-title mb-2 text-xl font-normal tracking-tight text-foreground sm:text-2xl">
              {group.label}
            </h3>
            <div className="bag-tile-grid">
              {group.tiles.map((tile) => {
                const isOnBoard = tile.status === "on-board";
                const isSelected = Boolean(
                  tile.id && selectedIds.includes(tile.id),
                );
                const canSelect = !isOnBoard && !disabled;
                const canToggle =
                  isSelected || selectedIds.length < selectionLimit;

                return (
                  <button
                    type="button"
                    key={tile.key}
                    disabled={!canSelect}
                    aria-label={tileAriaLabel(tile)}
                    aria-pressed={isSelected}
                    aria-disabled={!isOnBoard && !canToggle}
                    title={
                      isOnBoard ? "Already placed on the board" : undefined
                    }
                    onClick={() => {
                      if (tile.id && canSelect && canToggle) onToggle(tile.id);
                    }}
                    className={cn(
                      "bag-picker-tile",
                      isOnBoard && "bag-picker-tile-on-board",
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
        Muted tiles are already placed on the board. Tiles currently on a rack
        are not shown here.
      </p>
    </div>
  );
}
