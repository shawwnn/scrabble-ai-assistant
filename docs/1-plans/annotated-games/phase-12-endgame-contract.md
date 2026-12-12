# Phase 12 — Endgame Contract

## Status

Implemented on `feature/complete-game-scoring` as the shared contract phase.

## Rules

- A normal pass-deadlock ending requires an empty bag and four alternating passes.
- A known user rack is the only rack value guaranteed by the current annotator model.
- Normal settlement subtracts that known value from the user and adds it to the opponent.
- Resignation applies no tile adjustment; the other participant wins immediately.
- Final results store the winner, tie state, adjustments, and known unused-tile value.

## Explicit boundary

The application does not prove that no legal move exists. Consecutive passes are
the observable signal. It does not infer an unknown opponent rack or apply
tournament-specific resignation/forfeit rules.

## Next phase

Phase 13 will implement the pure settlement helper and its tests without
connecting persistence or UI.
