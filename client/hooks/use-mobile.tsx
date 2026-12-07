import * as React from "react";

const MOBILE_BREAKPOINT = 768;

function readCoarsePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)")?.matches === true
  );
}

export function useIsMobile(breakpoint = MOBILE_BREAKPOINT) {
  const [isMobile, setIsMobile] = React.useState(
    () => typeof window !== "undefined" && window.innerWidth < breakpoint,
  );

  React.useEffect(() => {
    const mql = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const onChange = () => setIsMobile(!mql.matches);
    mql.addEventListener("change", onChange);
    onChange();
    return () => mql.removeEventListener("change", onChange);
  }, [breakpoint]);

  return isMobile;
}

/**
 * Input-mode guard for direct manipulation. A narrow viewport is not enough
 * to identify touch input: tablets and desktop windows can have either input
 * mode. Components that support both tap selection and drag/drop should use
 * this pointer query for the interaction decision.
 */
export function useHasCoarsePointer() {
  const [hasCoarsePointer, setHasCoarsePointer] = React.useState(
    readCoarsePointer,
  );

  React.useEffect(() => {
    const mql = window.matchMedia("(pointer: coarse)");
    const onChange = () => setHasCoarsePointer(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return hasCoarsePointer;
}
