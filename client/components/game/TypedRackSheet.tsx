import { useRef } from "react";
import RackTileRow from "@/components/RackTileRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Tile } from "@/lib/game-data";
import { matchBagRackLetters } from "@/lib/game-rack";
import { normalizeRack } from "@/lib/rack";

export type RackEntryMode = "user-rack" | "opponent-tiles" | "replacement";

type Props = {
  mode: RackEntryMode;
  directReplacement?: boolean;
  value: string;
  bag: ReadonlyArray<Tile> | undefined;
  rack: ReadonlyArray<Tile>;
  limit: number;
  saving: boolean;
  feedback: string;
  onChange: (value: string) => void;
  onApply: (tileIds: string[]) => void;
  onBrowse: () => void;
  onClose: () => void;
};

function unavailableTileMessage(letter: string, observed: boolean) {
  if (observed) {
    return letter === "?"
      ? "Check the blank tile. The game has no unseen blank to match it."
      : `Check ${letter}. The game has no unseen ${letter} to match it.`;
  }
  return letter === "?"
    ? "No blank tiles left in the bag."
    : `No ${letter} tiles left in the bag.`;
}

export default function TypedRackSheet({
  mode,
  directReplacement = false,
  value,
  bag,
  rack,
  limit,
  saving,
  feedback,
  onChange,
  onApply,
  onBrowse,
  onClose,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const observed = mode === "opponent-tiles";
  const replacing = mode === "replacement";
  const { tiles, missing } = matchBagRackLetters(value, bag ?? []);
  const missingTile = missing[0];
  const inventoryMessage = !bag
    ? "Tile bag data is unavailable. Try again once it loads."
    : missingTile
      ? unavailableTileMessage(missingTile, observed)
      : "";
  const turnLabel = observed ? "Opponent’s turn" : "Your turn";
  const editingLabel = observed ? "Opponent’s played tiles" : "Your rack";
  const primaryActionLabel = replacing
    ? "Save play & end turn"
    : observed
      ? "Continue to placement"
      : "Use these tiles";
  const canApply =
    Boolean(bag) &&
    value.length <= limit &&
    !saving &&
    (observed || missing.length === 0) &&
    (replacing ? tiles.length === limit : tiles.length > 0);

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <SheetContent
        side="bottom"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
        className="flex max-h-[min(92dvh,42rem)] flex-col overflow-hidden rounded-t-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-lg"
      >
        <SheetHeader className="pr-10 text-left">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-[0.12em] text-primary">
            <span>{turnLabel}</span>
            <span aria-hidden="true" className="text-muted-foreground">
              ·
            </span>
            <span className="text-muted-foreground">{editingLabel}</span>
          </div>
          <SheetTitle>
            {observed
              ? "Type opponent tiles"
              : replacing
                ? "Type replacement tiles"
                : "Type tiles for your rack"}
          </SheetTitle>
          <SheetDescription>
            {observed
              ? "Enter the letters you saw played. Use ? for a blank."
              : replacing
                ? `Enter ${limit} replacement ${limit === 1 ? "tile" : "tiles"}. Use ? for a blank.`
                : `Enter up to ${limit} ${limit === 1 ? "tile" : "tiles"}. Use ? for a blank.`}
          </SheetDescription>
        </SheetHeader>
        <form
          className="mt-3 min-h-0 space-y-3 overflow-y-auto overscroll-contain pb-1 [scroll-padding-bottom:1rem]"
          onSubmit={(event) => {
            event.preventDefault();
            if (canApply) onApply(tiles.map((tile) => tile.id));
          }}
        >
          <label htmlFor="typed-game-rack" className="sr-only">
            Tile letters
          </label>
          <Input
            id="typed-game-rack"
            ref={inputRef}
            inputMode="text"
            enterKeyHint="done"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            disabled={saving}
            aria-invalid={!observed && Boolean(missingTile)}
            aria-describedby="typed-game-rack-feedback"
            className="h-12 text-base font-semibold tracking-widest"
            onChange={(event) => onChange(normalizeRack(event.target.value))}
          />
          <RackTileRow
            tiles={[...rack, ...tiles.slice(0, limit)]}
            readOnly
            showEmptySlots={false}
            variant="compact"
            ariaLabel="Rack preview"
            getTileClassName={
              directReplacement
                ? (_, index) =>
                    index >= rack.length
                      ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/30"
                      : undefined
                : undefined
            }
          />
          <p
            id="typed-game-rack-feedback"
            role={observed && !feedback ? "status" : "alert"}
            className={
              observed && !feedback
                ? "text-sm text-amber-700 dark:text-amber-300"
                : "text-sm text-destructive"
            }
          >
            {inventoryMessage || feedback}
          </p>
          <div className="sticky bottom-0 grid grid-cols-2 gap-2 bg-background/95 py-1 backdrop-blur-sm">
            <Button
              type="button"
              variant="outline"
              disabled={saving || !bag}
              onClick={onBrowse}
              className="min-h-11"
            >
              Browse bag
            </Button>
            <Button
              type="submit"
              disabled={!canApply}
              className={
                directReplacement
                  ? "order-first col-span-2 min-h-11"
                  : "min-h-11"
              }
            >
              {saving ? "Saving…" : primaryActionLabel}
            </Button>
            {directReplacement && (
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={onClose}
                className="min-h-11"
              >
                Back to board
              </Button>
            )}
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
