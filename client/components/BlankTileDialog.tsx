import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (letter: string) => void;
};

export default function BlankTileDialog({ open, onOpenChange, onSelect }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>Choose a blank tile letter</DialogTitle>
          <DialogDescription>Select the letter this blank tile represents for the analysis.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index)).map((letter) => (
            <Button key={letter} variant="outline" className="h-10 px-0 text-lg font-extrabold" onClick={() => onSelect(letter)}>
              {letter}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
