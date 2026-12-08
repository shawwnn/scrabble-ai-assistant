import { useEffect, useRef, useState } from "react";
import type { AnalyzeResponse, DictionaryAnalysis, Move } from "@shared/api";
import type { BoardTile } from "@/lib/game-data";
import { loadWordPlacements } from "@/lib/analyzer-analysis";
import { manualPositionKey } from "@/lib/manual-analysis";
import {
  groupKey,
  moveKey,
  type ActiveSuggestionPlacement,
  type SuggestionSelection,
} from "@/lib/suggestion-groups";

type Preview = ActiveSuggestionPlacement & {
  dictionaryAnalysis: DictionaryAnalysis;
  placements: Move[] | null;
  index: number;
  failed?: boolean;
};
type Session = {
  data: AnalyzeResponse;
  expectedPosition: string;
  preview: Preview | null;
};

export function useManualAnalysis(
  board: Record<string, BoardTile>,
  rack: string,
) {
  const position = manualPositionKey(board, rack);
  const positionRef = useRef(position);
  positionRef.current = position;
  const generation = useRef(0);
  const [state, setState] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);

  function update(session: Session | null) {
    sessionRef.current = session;
    setState(session);
  }

  function reset() {
    generation.current += 1;
    update(null);
  }

  // Position edits invalidate results. A preview never edits the source position.
  useEffect(() => {
    if (sessionRef.current && sessionRef.current.expectedPosition !== position)
      reset();
  }, [position]);
  useEffect(
    () => () => {
      generation.current += 1;
      sessionRef.current = null;
    },
    [],
  );

  const session = state?.expectedPosition === position ? state : null;

  function capture() {
    const capturedPosition = positionRef.current;
    const capturedGeneration = generation.current;
    return () =>
      capturedPosition === positionRef.current &&
      capturedGeneration === generation.current;
  }

  function accept(data: AnalyzeResponse) {
    generation.current += 1;
    update({ data, expectedPosition: positionRef.current, preview: null });
  }

  const select: SuggestionSelection = (move, analysis, group) => {
    const current = sessionRef.current;
    if (!current || current.expectedPosition !== positionRef.current) return;
    const preview: Preview = {
      groupKey: groupKey(analysis.dictionary, group),
      move,
      dictionaryAnalysis: analysis,
      placements: group.placementCount > 1 ? null : [move],
      index: 0,
    };
    update({ ...current, preview });
    if (!preview.placements) loadPlacements(current, preview);
  };

  function loadPlacements(current: Session, preview: Preview) {
    void loadWordPlacements(
      current.data,
      preview.dictionaryAnalysis,
      preview.move.word,
      { keepAlive: true },
    ).then(
      (placements) => {
        const active = sessionRef.current;
        if (active?.preview !== preview) return;
        const index = placements.findIndex(
          (item) => moveKey(item) === moveKey(preview.move),
        );
        update({
          ...active,
          preview:
            index >= 0
              ? { ...preview, placements, index }
              : { ...preview, failed: true },
        });
      },
      () => {
        const active = sessionRef.current;
        if (active?.preview === preview)
          update({ ...active, preview: { ...preview, failed: true } });
      },
    );
  }

  function retryPlacements() {
    const current = sessionRef.current;
    if (
      !current?.preview?.failed ||
      current.expectedPosition !== positionRef.current
    )
      return;
    const preview = { ...current.preview, failed: false };
    update({ ...current, preview });
    loadPlacements(current, preview);
  }

  function cycle(step: -1 | 1) {
    const current = sessionRef.current;
    const preview = current?.preview;
    if (
      !current ||
      current.expectedPosition !== positionRef.current ||
      !preview?.placements?.length
    )
      return;
    const index =
      (preview.index + step + preview.placements.length) %
      preview.placements.length;
    update({
      ...current,
      preview: { ...preview, index, move: preview.placements[index] },
    });
  }

  function clearPreview() {
    const current = sessionRef.current;
    if (current && current.expectedPosition === positionRef.current)
      update({ ...current, preview: null });
  }

  return {
    data: session?.data ?? null,
    preview: session?.preview ?? null,
    position,
    accept,
    capture,
    reset,
    select,
    cycle,
    retryPlacements,
    clearPreview,
  };
}
