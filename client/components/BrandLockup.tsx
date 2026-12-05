import type { MouseEventHandler } from "react";
import { Link } from "react-router-dom";

type BrandLockupProps = {
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export default function BrandLockup({ onClick }: BrandLockupProps) {
  return (
    <Link
      to="/analyzer"
      aria-label="Scrabble Analyzer"
      className="flex min-w-0 items-center gap-3"
      onClick={onClick}
    >
      <img
        src="/scrabble-analyzer-logo.png"
        alt=""
        className="h-[clamp(2.5rem,12vw,3rem)] w-[clamp(2.5rem,12vw,3rem)] shrink-0 rounded-xl object-cover shadow-lg shadow-black/20"
      />
      <span className="flex min-w-0 flex-1 flex-col justify-center leading-none">
        <span className="block whitespace-nowrap text-[clamp(.9rem,5vw,1.25rem)] font-extrabold tracking-[.18em]">
          SCRABBLE
        </span>
        <span className="mt-1 block whitespace-nowrap text-[clamp(.65rem,3.4vw,.9rem)] font-extrabold tracking-[.22em]">
          ANALYZER
        </span>
      </span>
    </Link>
  );
}
