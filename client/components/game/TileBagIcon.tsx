import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

type Props = SVGProps<SVGSVGElement> & {
  count: number;
};

export default function TileBagIcon({ count, className, ...props }: Props) {
  const label = String(Math.max(0, Math.floor(count)));
  const fontSize = label.length >= 3 ? 13 : label.length === 2 ? 16 : 19;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={cn("h-7 w-7 shrink-0", className)}
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="7"
        y="22"
        width="35"
        height="33"
        rx="5"
        fill="hsl(var(--card))"
        stroke="currentColor"
        strokeWidth="4.5"
      />
      <rect
        x="23"
        y="7"
        width="35"
        height="35"
        rx="5"
        fill="hsl(var(--background))"
        stroke="currentColor"
        strokeWidth="4.5"
      />
      <text
        x="40.5"
        y="24.5"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="currentColor"
        fontFamily="inherit"
        fontSize={fontSize}
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {label}
      </text>
    </svg>
  );
}
