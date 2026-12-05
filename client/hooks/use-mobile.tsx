import * as React from "react";

const MOBILE_BREAKPOINT = 768;

function readCoarsePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)")?.matches === true
  );
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(
    undefined,
  );

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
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
