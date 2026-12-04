import { ArrowDownToLine, Maximize2 } from "lucide-react";
import type { RefObject } from "react";
import { useEffect, useState } from "react";

type Props = {
  boardRef: RefObject<HTMLElement>;
};

export default function BoardReturnToggle({ boardRef }: Props) {
  const [boardVisible, setBoardVisible] = useState(true);
  const [returnScrollY, setReturnScrollY] = useState<number | null>(null);

  useEffect(() => {
    const boardElement = boardRef.current;
    if (!boardElement || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setBoardVisible(
          entry.isIntersecting && entry.intersectionRatio >= 0.15,
        );
      },
      { threshold: [0, 0.15] },
    );
    observer.observe(boardElement);
    return () => observer.disconnect();
  }, [boardRef]);

  const isReturningToRow = boardVisible && returnScrollY !== null;
  const shouldShow = !boardVisible || returnScrollY !== null;

  if (!shouldShow) return null;

  function toggleBoardAndRow(): void {
    if (isReturningToRow && returnScrollY !== null) {
      const targetScrollY = returnScrollY;
      setReturnScrollY(null);
      window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      return;
    }

    setReturnScrollY(window.scrollY);
    boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <button
      type="button"
      onClick={toggleBoardAndRow}
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-11 items-center gap-2 rounded-full border border-primary/20 bg-card px-4 text-sm font-bold text-primary shadow-lg shadow-slate-900/15 lg:hidden"
      aria-label={
        isReturningToRow ? "Return to the last selected row" : "Scroll to board"
      }
    >
      {isReturningToRow ? (
        <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      )}
      {isReturningToRow ? "Back to row" : "View board"}
    </button>
  );
}
