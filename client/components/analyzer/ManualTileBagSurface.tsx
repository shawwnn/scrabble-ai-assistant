import ManualTileBagPanel from "@/components/analyzer/ManualTileBagPanel";
import type { BoardTile, Tile } from "@/lib/game-data";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  compact: boolean;
  bag: ReadonlyArray<Tile>;
  board: Readonly<Record<string, BoardTile>>;
  rack: ReadonlyArray<Tile>;
  remaining: number;
};

export default function ManualTileBagSurface({
  open,
  onOpenChange,
  compact,
  bag,
  board,
  rack,
  remaining,
}: Props) {
  const panel = (
    <ManualTileBagPanel
      bag={bag}
      board={board}
      rack={rack}
      remaining={remaining}
    />
  );

  if (compact)
    return (
      <Drawer open={open} onOpenChange={onOpenChange} autoFocus>
        <DrawerContent standard className="gap-3 overflow-hidden px-4">
          <DrawerHeader className="shrink-0 px-0 pb-0 text-left">
            <DrawerTitle>Tile bag</DrawerTitle>
            <DrawerDescription>Manual board inventory</DrawerDescription>
          </DrawerHeader>
          <div data-vaul-no-drag="" className="min-h-0 flex-1 touch-pan-y overflow-y-auto">
            {panel}
          </div>
        </DrawerContent>
      </Drawer>
    );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col overflow-hidden sm:max-w-xl">
        <SheetHeader className="pr-10 text-left">
          <SheetTitle>Tile bag</SheetTitle>
          <SheetDescription>Manual board inventory</SheetDescription>
        </SheetHeader>
        <div className="mt-5 min-h-0 flex-1">{panel}</div>
      </SheetContent>
    </Sheet>
  );
}
