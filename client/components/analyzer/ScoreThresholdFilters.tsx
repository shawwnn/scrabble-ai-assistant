export type ScoreThreshold = 20 | 30;

type Props = {
  activeThresholds: ScoreThreshold[];
  onToggle: (threshold: ScoreThreshold) => void;
};

const THRESHOLDS: ScoreThreshold[] = [30, 20];

export default function ScoreThresholdFilters({ activeThresholds, onToggle }: Props) {
  return (
    <div
      role="group"
      aria-label="Score filters"
      className="flex shrink-0 items-center gap-3 whitespace-nowrap text-xs text-muted-foreground"
    >
      {THRESHOLDS.map((threshold) => (
        <label key={threshold} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={activeThresholds.includes(threshold)}
            onChange={() => onToggle(threshold)}
            aria-label={`${threshold}+ points`}
          />
          <span className="hidden md:inline">{threshold}+ points</span>
          <span className="md:hidden">{threshold}+</span>
        </label>
      ))}
    </div>
  );
}
