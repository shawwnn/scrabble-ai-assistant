# Making Scrabble Move Analysis Board-Aware

## Problem

Scrabble AI Assistant is designed as a companion for physical or simulated games. A player maintains the current board and rack, then asks the application for legal move suggestions. That workflow requires more than searching the rack in isolation.

Existing board letters must be treated as fixed tiles that can act as hooks, anchors, and part of crosswords. They must not be consumed from the rack or overwritten. Scoring also needs to include the complete main word and any perpendicular words created by a placement. A captured board can introduce a second problem: a word may be valid in the source game but absent from the selected dictionary bundled with the application.

## Solution

The analyzer was built around the complete 15×15 board rather than a rack-only search.

- `server/lib/movegen.ts` searches both directions through the dictionary trie, reads occupied squares as fixed letters, uses cross-check masks for perpendicular words, and places new tiles only on empty squares.
- Each move records rack tiles placed, existing board hooks, all existing board tiles used, crosswords, coordinates, direction, remaining rack, and score through the shared types in `shared/api.ts`.
- `server/lib/score.ts` scores the main word and every perpendicular word. Premium squares apply only to newly placed tiles, blank tiles score zero, and seven-tile plays receive the bingo bonus.
- The analyzer preserves legal hook and cross-word-anchor moves in the visible results even when they fall outside the normal per-word-length limit. This keeps valid board-aware alternatives inspectable instead of hiding them behind a score cutoff.

The Manual Analyzer provides the working flow: place tiles on the board, enter the rack, optionally load a reviewed fixture, and submit the position to `POST /api/analyze` for ranked suggestions from `CSW2024` and `NWL2023`.

Dictionary mismatch handling is deliberately explicit. By default, analysis stops when an existing board word is missing from the selected word list. The UI shows the affected words and offers **Analyze anyway**. That action sends `allowInvalidBoardWords: true`, allowing best-effort analysis while returning warnings that remain visible on the Results page.

Captured positions use a separate Fixture Lab workflow. A fixture can be corrected and saved with **Save & mark reviewed**; the Manual Analyzer only loads fixtures marked as reviewed. This keeps uncertain board coordinates and rack data out of the trusted analysis path without deleting the original fixture.

## Outcome

The current implementation can analyze a real board position instead of treating the rack as the entire game state.

- In the covered `IRONE` board / `VIBCIDF` rack position, tests confirm that all five existing letters can be used as hooks without overwriting board tiles.
- The same position finds `VIRID` through the existing `R` hook. The regression test records it as a four-rack-tile, 9-point vertical move, and verifies that it remains visible in the default suggestions.
- The live scorer validates `BIFID` over `IRONE` as 25 points, including the main word and the perpendicular words `BO`, `IN`, and `FE`.
- Dictionary differences become visible warnings rather than silent failures or unqualified claims of completeness.
- Reviewed fixtures provide repeatable, human-verified scenarios for analysis and regression work.

The repository contains focused coverage in `server/lib/moves.test.ts`, `server/tests/rules.test.ts`, and `client/lib/game-data.spec.ts`, alongside the TypeScript and production-build checks defined in the project scripts.

## Tradeoffs

- The recommendation is ranked by immediate move score. It is not presented as a full long-term strategy or game-theoretic solver.
- Continuing after a dictionary mismatch is useful for imperfect real-world captures, but valid words from the missing dictionary can still be absent from the results. The override is an analysis aid, not dictionary synchronization.
- Preserving board-hook coverage can produce more visible suggestions than the nominal five-per-word-length limit.
- Fixture review adds a manual verification step. That is a deliberate cost because the application cannot reliably infer whether a captured coordinate or letter is correct.
- The project includes an image-analysis route backed by Gemini, but the board-aware manual workflow remains the clearest repository-verified path because it does not depend on an external AI service being configured.
