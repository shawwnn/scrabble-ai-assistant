import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { DictionaryAnalysis, DictionaryName, Move, WordGroupSummary } from "@shared/api";
import SuggestionGroupTables, {
  type PreparedAnalysis,
} from "@/components/analyzer/SuggestionGroupTables";
import {
  filterWordGroups,
  getWordGroups,
  groupKey,
  sortWordGroups,
} from "@/lib/suggestion-groups";
import {
  nextSuggestionSortState,
  type SuggestionSortMode,
  type SuggestionSortState,
} from "@/lib/suggestion-sorting";
import type { TargetedMoveFilter } from "@/lib/suggestion-filtering";
import { markAnalyzer } from "@/lib/analyzer-performance";
import {
  cancelPendingPlacementQueries,
  isPlacementQueryAbort,
} from "@/lib/placement-query-cache";
import ScoreThresholdFilters, {
  type ScoreThreshold,
} from "@/components/analyzer/ScoreThresholdFilters";
import { ArrowLeft, ChevronDown } from "lucide-react";

type Props = {
  analyses: DictionaryAnalysis[];
  onSelect?: (move: Move) => void;
  onLoadPlacements?: (dictionary: DictionaryName, word: string) => Promise<Move[]>;
  onFilterGroups?: (filter: TargetedMoveFilter) => Promise<DictionaryAnalysis[]>;
  onFilterCleared?: () => void;
};

const SORT_BUTTONS: Array<[SuggestionSortMode, string]> = [
  ["letters", "Word length"],
  ["points", "Points"],
  ["alphabetical", "A–Z"],
];

const COMPACT_SORT_LABELS: Record<SuggestionSortMode, string> = {
  letters: "Length",
  points: "Points",
  alphabetical: "A–Z",
};

function describeTargetFilter(filter: TargetedMoveFilter): string {
  const prefix = filter.exclude ? "Excluding words with any of " : "";
  if (filter.contains && filter.coordinate) return `${prefix}${filter.contains} at ${filter.coordinate}`;
  if (filter.contains) return `${prefix}contains letters ${filter.contains}`;
  return `${prefix}target ${filter.coordinate}`;
}

export default function SuggestionList({
  analyses,
  onSelect,
  onLoadPlacements,
  onFilterGroups,
  onFilterCleared,
}: Props) {
  const [visibleAnalyses, setVisibleAnalyses] = useState(analyses);
  const [parentScoreFilters, setParentScoreFilters] = useState<ScoreThreshold[]>([]);
  const [childScoreFilters, setChildScoreFilters] = useState<ScoreThreshold[]>([]);
  const [parentContainsInput, setParentContainsInput] = useState("");
  const [parentCoordinateInput, setParentCoordinateInput] = useState("");
  const [parentExcludeInput, setParentExcludeInput] = useState(false);
  const [childContainsInput, setChildContainsInput] = useState("");
  const [childCoordinateInput, setChildCoordinateInput] = useState("");
  const [childExcludeInput, setChildExcludeInput] = useState(false);
  const [parentFilter, setParentFilter] = useState<TargetedMoveFilter | null>(null);
  const [childFilter, setChildFilter] = useState<TargetedMoveFilter | null>(null);
  const [filterError, setFilterError] = useState("");
  const [filtering, setFiltering] = useState(false);
  const [parentSortState, setParentSortState] = useState<SuggestionSortState>({ mode: "letters", direction: "descending" });
  const [childSortState, setChildSortState] = useState<SuggestionSortState>({ mode: "points", direction: "descending" });
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [placements, setPlacements] = useState<Record<string, Move[]>>({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [detailError, setDetailError] = useState("");
  const activeLevel = expandedKey ? "placements" : "words";

  useEffect(() => {
    setVisibleAnalyses(analyses);
    setParentFilter(null);
    setChildFilter(null);
    setParentScoreFilters([]);
    setChildScoreFilters([]);
    setParentContainsInput("");
    setParentCoordinateInput("");
    setParentExcludeInput(false);
    setChildContainsInput("");
    setChildCoordinateInput("");
    setChildExcludeInput(false);
    setFilterError("");
    setExpandedKey(null);
    setPlacements({});
    setLoadingKey(null);
    setDetailError("");
    markAnalyzer("result-model-ready");
    return cancelPendingPlacementQueries;
  }, [analyses]);

  const wordDictionaries = useMemo(() => {
    const result = new Map<string, number>();
    visibleAnalyses.forEach((analysis) => {
      new Set(getWordGroups(analysis).map((group) => group.word)).forEach((word) => {
        result.set(word, (result.get(word) ?? 0) + 1);
      });
    });
    return result;
  }, [visibleAnalyses]);

  const preparedAnalyses = useMemo<PreparedAnalysis[]>(() => {
    return visibleAnalyses.map((analysis) => {
      const sourceGroups = getWordGroups(analysis);
      const filteredGroups = parentFilter && !parentFilter.coordinate
        ? filterWordGroups(sourceGroups, parentFilter)
        : sourceGroups;
      const scoreFiltered = parentScoreFilters.length
        ? filteredGroups.filter((group) => parentScoreFilters.some((threshold) => group.bestMove.score >= threshold))
        : filteredGroups;
      const orderedGroups = sortWordGroups(scoreFiltered, parentSortState);
      const ranks = new Map(sourceGroups.map((group, index) => [group.id, group.rank ?? index + 1]));
      return { analysis, groups: orderedGroups, ranks };
    });
  }, [visibleAnalyses, parentFilter, parentScoreFilters, parentSortState]);

  function toggleScoreThreshold(level: "parent" | "child", threshold: ScoreThreshold): void {
    const update = (current: ScoreThreshold[]) => current.includes(threshold)
      ? current.filter((value) => value !== threshold)
      : [...current, threshold];
    if (level === "parent") setParentScoreFilters(update);
    else setChildScoreFilters(update);
  }

  function updateSort(mode: SuggestionSortMode): void {
    markAnalyzer("sort-click");
    if (activeLevel === "placements") {
      setChildSortState((current) => nextSuggestionSortState(current, mode));
    } else {
      setParentSortState((current) => nextSuggestionSortState(current, mode));
    }
  }

  function validateFilter(): TargetedMoveFilter | null {
    const contains = (activeLevel === "placements" ? childContainsInput : parentContainsInput).trim().toUpperCase();
    const coordinate = (activeLevel === "placements" ? childCoordinateInput : parentCoordinateInput).trim().toUpperCase();
    const exclude = activeLevel === "placements" ? childExcludeInput : parentExcludeInput;
    if (!contains && !coordinate) {
      setFilterError("Enter text, a target square, or both.");
      return null;
    }
    if (contains && !/^[A-Z?]+$/.test(contains)) {
      setFilterError("Contains must use A–Z characters or ?.");
      return null;
    }
    if (contains && coordinate && contains.length > 1) {
      setFilterError("A target square can only be combined with one letter.");
      return null;
    }
    if (coordinate && !/^[A-O](1[0-5]|[1-9])$/.test(coordinate)) {
      setFilterError("Target must be a square such as F6.");
      return null;
    }
    return {
      ...(contains ? { contains } : {}),
      ...(coordinate ? { coordinate } : {}),
      ...(exclude ? { exclude: true } : {}),
    };
  }

  async function applyTargetFilter(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const filter = validateFilter();
    if (!filter) return;
    setFilterError("");
    if (activeLevel === "placements") {
      setChildFilter(filter);
      return;
    }
    setFiltering(true);
    try {
      const nextAnalyses = onFilterGroups ? await onFilterGroups(filter) : analyses;
      setVisibleAnalyses(nextAnalyses);
      setParentFilter(filter);
      setExpandedKey(null);
    } catch (reason) {
      setFilterError(reason instanceof Error ? reason.message : "Unable to filter results.");
    } finally {
      setFiltering(false);
    }
  }

  function clearTargetFilter(): void {
    if (activeLevel === "placements") {
      setChildFilter(null);
      setChildContainsInput("");
      setChildCoordinateInput("");
      setChildExcludeInput(false);
      return;
    }
    setVisibleAnalyses(analyses);
    setParentFilter(null);
    setParentContainsInput("");
    setParentCoordinateInput("");
    setParentExcludeInput(false);
    setFilterError("");
    onFilterCleared?.();
  }

  function returnToResults(): void {
    setExpandedKey(null);
    setChildFilter(null);
    setChildContainsInput("");
    setChildCoordinateInput("");
    setChildExcludeInput(false);
    setChildScoreFilters([]);
    setDetailError("");
  }

  async function toggleGroup(analysis: DictionaryAnalysis, group: WordGroupSummary): Promise<void> {
    const key = groupKey(analysis.dictionary, group);
    if (expandedKey === key) {
      setExpandedKey(null);
      setDetailError("");
      return;
    }
    setExpandedKey(key);
    setDetailError("");
    if (placements[key] || !onLoadPlacements) return;
    setLoadingKey(key);
    try {
      const nextPlacements = await onLoadPlacements(analysis.dictionary, group.word);
      setPlacements((current) => ({ ...current, [key]: nextPlacements }));
    } catch (reason) {
      if (isPlacementQueryAbort(reason)) return;
      setDetailError(reason instanceof Error ? reason.message : "Unable to load placements.");
    } finally {
      setLoadingKey(null);
    }
  }

  function selectParentMove(move: Move): void {
    // A new top-level selection replaces the context of the open detail table.
    // Keeping the old placements expanded makes the preview and result context
    // look like they belong to different moves.
    setExpandedKey(null);
    setDetailError("");
    onSelect?.(move);
  }

  const containsInput = activeLevel === "placements" ? childContainsInput : parentContainsInput;
  const coordinateInput = activeLevel === "placements" ? childCoordinateInput : parentCoordinateInput;
  const excludeInput = activeLevel === "placements" ? childExcludeInput : parentExcludeInput;
  const activeFilter = activeLevel === "placements" ? childFilter : parentFilter;
  const sortState = activeLevel === "placements" ? childSortState : parentSortState;

  return (
    <div className="min-w-0 space-y-5">
      <form className="rounded-xl border border-border bg-muted/30 p-3" onSubmit={(event) => void applyTargetFilter(event)}>
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-border/60 pb-2">
          <div className="flex shrink-0 items-center gap-2">
            {activeLevel === "placements" && (
              <button
                type="button"
                onClick={returnToResults}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to results
              </button>
            )}
            <p className="text-sm font-semibold">
              {activeLevel === "placements" ? "Placements" : "Moves"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5" aria-label={`Sort ${activeLevel}`}>
            {SORT_BUTTONS.map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={sortState.mode === mode}
                onClick={() => updateSort(mode)}
                className={`rounded-md px-1.5 py-1 text-[11px] font-semibold sm:px-2 sm:text-xs ${sortState.mode === mode ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}
              >
                <span className="sm:hidden">{COMPACT_SORT_LABELS[mode]}</span>
                <span className="hidden sm:inline">{label}</span>
                {sortState.mode === mode ? (sortState.direction === "ascending" ? " ↑" : " ↓") : ""}
              </button>
            ))}
          </div>
          <ScoreThresholdFilters
            activeThresholds={activeLevel === "placements" ? childScoreFilters : parentScoreFilters}
            onToggle={(threshold) => toggleScoreThreshold(activeLevel === "placements" ? "child" : "parent", threshold)}
          />
        </div>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] items-end gap-2">
          <label className="min-w-0 text-[11px] font-semibold text-muted-foreground">
            Contains letters
            <input
              value={containsInput}
              onChange={(event) => {
                const value = event.target.value.toUpperCase().replace(/ /g, "?");
                if (activeLevel === "placements") setChildContainsInput(value);
                else setParentContainsInput(value);
              }}
              placeholder="ERS"
              aria-label={`${activeLevel} contains filter`}
              className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-bold uppercase"
            />
          </label>
          <label className="min-w-0 text-[11px] font-semibold text-muted-foreground">
            Target
            <input
              value={coordinateInput}
              maxLength={3}
              onChange={(event) => activeLevel === "placements" ? setChildCoordinateInput(event.target.value.toUpperCase()) : setParentCoordinateInput(event.target.value.toUpperCase())}
              placeholder="F6"
              aria-label={`${activeLevel} target filter`}
              className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-bold uppercase"
            />
          </label>
          <label className="flex h-9 shrink-0 items-center gap-1 rounded-lg border border-input bg-background px-2 text-xs font-semibold text-muted-foreground">
            <input
              type="checkbox"
              checked={excludeInput}
              onChange={(event) => activeLevel === "placements" ? setChildExcludeInput(event.target.checked) : setParentExcludeInput(event.target.checked)}
              aria-label="Exclude matching moves"
            />
            Exclude
          </label>
          <button type="submit" disabled={filtering} className="h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground">
            {filtering ? "Filtering…" : "Filter"}
          </button>
        </div>
        {activeFilter && (
          <div className="mt-2 flex items-center justify-between rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            <span>{activeLevel === "placements" ? "Placements · " : "Words · "}{describeTargetFilter(activeFilter)}</span>
            <button type="button" onClick={clearTargetFilter} className="rounded px-1 text-base leading-none" aria-label="Clear active filter">×</button>
          </div>
        )}
        {filterError && <p className="mt-2 text-xs font-semibold text-destructive" role="alert">{filterError}</p>}
      </form>
      <SuggestionGroupTables
        preparedAnalyses={preparedAnalyses}
        childScoreFilters={childScoreFilters}
        childFilter={childFilter}
        parentSortState={parentSortState}
        childSortState={childSortState}
        expandedKey={expandedKey}
        placements={placements}
        loadingKey={loadingKey}
        detailError={detailError}
        wordDictionaries={wordDictionaries}
        onSelect={(move) => {
          markAnalyzer("move-selected");
          onSelect?.(move);
        }}
        onSelectParent={(move) => {
          markAnalyzer("move-selected");
          selectParentMove(move);
        }}
        onToggleGroup={(analysis, group) => void toggleGroup(analysis, group)}
      />
    </div>
  );
}
