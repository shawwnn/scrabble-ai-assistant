# Phase 17 — Documentation alignment

Status: implemented on `feature/complete-game-scoring`.

The annotated-game documentation now records the implemented endgame behavior:

- four alternating passes end a normal game only after the bag is empty;
- an empty bag plus an empty acting rack also ends a game;
- known user-rack points are deducted and transferred to the opponent;
- unknown opponent racks remain unknown;
- resignation preserves current scores and the other participant wins;
- persisted results and the final result card are part of the current flow.

The remaining boundary is explicit: the app does not prove that no legal move
exists, and it does not implement tournament-specific resignation or forfeit
penalties. These are future work, not missing pieces of this MVP slice.

The new endgame phase notes stay below 50 lines and within 120 characters per
line. Existing long planning documents were edited only at the contradictory
scope statements.

Human-eye save-flow clearance is recorded in
`docs/2-changes/annotated-game-save-flow-human-qa.md`.
