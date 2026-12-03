import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Props = {
  open: boolean;
  issues: string[];
  title?: string;
  description?: string;
  continueLabel?: string;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
};

export default function DictionaryWarningDialog({
  open,
  issues,
  title = "Dictionary warning",
  description = "Some words are missing from the selected word lists. You can continue with this warning.",
  continueLabel = "Continue anyway",
  onOpenChange,
  onContinue,
}: Props) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {issues.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm text-amber-900">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Go back</AlertDialogCancel>
          <AlertDialogAction onClick={onContinue}>
            {continueLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
