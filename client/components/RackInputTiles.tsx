import { normalizeRack } from "@/lib/rack";

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export default function RackInputTiles({ value, onChange, className }: Props) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(normalizeRack(event.target.value))}
      aria-label="Current rack letters"
      placeholder="ABCDEFG"
      maxLength={7}
      inputMode="text"
      autoCapitalize="characters"
      className={`h-10 w-full rounded-lg border border-input bg-background px-3 font-mono tracking-[.25em] outline-none focus:ring-2 focus:ring-primary/20 ${className ?? "mt-2"}`}
    />
  );
}
