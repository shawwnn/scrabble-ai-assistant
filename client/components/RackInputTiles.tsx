type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function RackInputTiles({ value, onChange }: Props) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value.toUpperCase().replace(/[^A-Z?]/g, "").slice(0, 7))}
      aria-label="Current rack letters"
      placeholder="ABCDEFG"
      maxLength={7}
      inputMode="text"
      autoCapitalize="characters"
      className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3 font-mono tracking-[.25em] outline-none focus:ring-2 focus:ring-primary/20"
    />
  );
}
