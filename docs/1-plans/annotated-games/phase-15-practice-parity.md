# Phase 15 — Practice-mode endgame parity

Status: implemented on `feature/complete-game-scoring`.

Practice games now use the same settlement contract as persisted games:

- per-play scores update the acting participant, including observed opponents;
- normal endings require an empty bag plus four consecutive passes;
- an empty bag plus an empty known rack also ends the game;
- the known user rack is deducted and its value is transferred to the opponent;
- unknown opponent racks remain unknown rather than being fabricated;
- resignation changes no score and makes the non-resigning participant win.

The shared action-rule helper keeps server and browser pass/end detection aligned.
Legacy browser games without `finalResult` are read as having no final result.

Still out of scope: automatic proof that no legal move exists, tournament-specific
resignation penalties, and recovery of an opponent rack that was never observed.
