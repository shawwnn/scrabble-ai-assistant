# Manual Analyzer Loading States

Manual analysis now gives both analysis actions an explicit loading state while
the request is running.

## Normal analysis

- The primary **Analyze** button is disabled while the request is in flight.
- A circular spinner and `Analyzing…` label are shown during processing.
- On success, Manual Board opens its results drawer (below `lg`) or right
  sheet (desktop) without leaving the page. See
  [Manual placement cycling](manual-placement-cycling.md).
- If the request returns a dictionary mismatch warning, the loading state ends
  and the primary button returns to **Analyze**.

## Dictionary mismatch override

When an existing board word is missing from one of the selected dictionaries,
Manual mode displays the missing-word warning before continuing. The orange
**Analyze anyway** action remains available so the user can explicitly accept
that some dictionary-dependent results may be missing.

While the override request runs, the orange action shows the same circular
spinner and `Analyzing…` label, disables itself and the Cancel action, and then
returns to its normal label if the request fails. On success, the existing
results surface receives the analysis, including any dictionary warnings.

## Implementation

- `client/components/analyzer/AnalyzerActionButtons.tsx` provides the shared
  spinner treatment for primary analyzer actions.
- `client/pages/AnalyzerManual.tsx` connects the normal Analyze action to the
  `analyzing` state and applies the same treatment to Analyze anyway.
- The existing `allowInvalidBoardWords` request flag and warning flow remain
  unchanged.
