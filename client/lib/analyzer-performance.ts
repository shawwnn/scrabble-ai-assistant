type Measurement = { end: () => void };

export function startAnalyzerMeasurement(name: string): Measurement {
  if (typeof performance === "undefined") return { end: () => undefined };

  const id = `analyzer-${name}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const startMark = `${id}-start`;
  const endMark = `${id}-end`;
  let ended = false;
  performance.mark(startMark);

  return {
    end: () => {
      if (ended) return;
      ended = true;
      performance.mark(endMark);
      performance.measure(`analyzer.${name}`, startMark, endMark);
      performance.clearMarks(startMark);
      performance.clearMarks(endMark);
    },
  };
}

export function markAnalyzer(name: string): void {
  if (typeof performance !== "undefined") performance.mark(`analyzer.${name}`);
}
