type Props = { focused: boolean; onToggle?: () => void };

export default function BoardZoomControl({ focused, onToggle }: Props) {
  if (!onToggle) return null;
  const label = focused ? "Show full board" : "Zoom board";

  return (
    <button
      type="button"
      className="sr-only focus:not-sr-only focus:absolute focus:right-2 focus:top-2 focus:z-20"
      aria-label={label}
      aria-pressed={focused}
      data-board-zoom-control="true"
      onClick={onToggle}
    >
      {label}
    </button>
  );
}
