# Analyzer suggestion sorting

## Goal

The Analyzer Results move options now support three sorting modes: Letters, Points, and Alphabetical. The active mode is shown with the existing focused styling.

## Interaction contract

- The first click on a mode selects its default direction.
- Clicking the already-active mode toggles its direction.
- Letters defaults to longest word length first and toggles to shortest first.
- Points defaults to highest score first and toggles to lowest score first.
- Alphabetical defaults to A–Z and toggles to Z–A.
- Selecting a different mode resets that mode to its default direction.

The active control displays an arrow and exposes the direction through its accessible label. Alphabetical and Points use one overall move list; Letters keeps the existing word-length sections.

## Implementation

- `client/lib/suggestion-sorting.ts` owns the sort state transition and deterministic move ordering.
- `client/components/analyzer/SuggestionList.tsx` renders the three controls, direction indicator, headings, and ordered rows.
- `client/lib/suggestion-sorting.spec.ts` covers active-mode toggling and both directions for all three modes.

## Verification

Run `pnpm test`, `pnpm typecheck`, and `pnpm build`. The feature is intentionally limited to the analyzer results presentation; no API or analyzer-engine changes are required.
