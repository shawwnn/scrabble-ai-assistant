import { Button } from "@/components/ui/button";

type ReplayStateBannerProps = {
  isHistorical: boolean;
  onReturn: () => void;
  returnLabel?: string;
};

export default function ReplayStateBanner({
  isHistorical,
  onReturn,
  returnLabel = "Return to current turn",
}: ReplayStateBannerProps) {
  if (!isHistorical) return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
      <p className="leading-5">
        You are viewing a previous turn. Game actions are read-only.
      </p>
      <Button
        type="button"
        variant="outline"
        className="min-h-11 shrink-0 border-amber-300 bg-background text-amber-900 hover:bg-amber-100"
        onClick={onReturn}
      >
        {returnLabel}
      </Button>
    </div>
  );
}
