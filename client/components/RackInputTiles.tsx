import { normalizeRack } from "@/lib/rack";

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  autoFocus?: boolean;
};

export default function RackInputTiles({ value, onChange, className, autoFocus }: Props) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(normalizeRack(event.target.value))}
      onKeyDown={(event) => {
        if (event.key !== " ") return;
        event.preventDefault();
        const input = event.currentTarget;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? start;
        onChange(normalizeRack(`${input.value.slice(0, start)}?${input.value.slice(end)}`));
      }}
      aria-label="Current rack letters"
      placeholder="ABCDEFG"
      maxLength={7}
      inputMode="text"
      autoCapitalize="characters"
      autoFocus={autoFocus}
      className={`h-10 w-full rounded-lg border border-input bg-background px-3 font-mono tracking-[.25em] outline-none focus:ring-2 focus:ring-primary/20 ${className ?? "mt-2"}`}
    />
  );
}
