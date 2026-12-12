# Phase 16 — Final result presentation

Status: implemented on `feature/complete-game-scoring`.

Completed games now show a shared result card in the authenticated and Practice
game shells. It reports:

- the true winner or a tie;
- whether the game ended normally or by resignation;
- each final score;
- known unused-tile points and the applied score adjustment;
- `Unknown` when the opponent rack was never observed.

The final score has a short entrance animation with a reduced-motion fallback.
The result card is read aloud through an assertive live region and does not add
new board actions, so the mobile board action map does not change.

Legacy completed games without a persisted final result retain the existing
review view until they are replayed or migrated.
