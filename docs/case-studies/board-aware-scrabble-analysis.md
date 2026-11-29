# Case Study: Board-Aware Scrabble Analysis for a Live Physical Board

**Portfolio type:** Client-focused feature case study
**Client profile:** Competitive player using a digital assistant while playing on a physical or simulated Scrabble board
**Feature:** Board-aware move generation, reviewed fixtures, and controlled dictionary mismatch continuation
**Date:** 2026-11-29

## Executive summary

A rack-only analyzer can produce technically valid words while still failing the position in front of the player. The client needed the assistant to understand fixed letters already on the board, score the complete placement including crosswords, and remain useful when a captured board contained words from a different dictionary edition.

The delivered solution treats the board as a first-class input, records which existing tiles a move uses, preserves hook moves in the visible result set, and asks for explicit approval before continuing past a board-word dictionary mismatch. Reviewed fixtures provide a repeatable way to validate real positions before they enter the Manual Analyzer workflow.

## Problem

The client supplied a position where the board contained `IRONE` and the rack contained `VIBCIDF`. The expected behavior was to use the board's `I`, `R`, `O`, `N`, or `E` as fixed letters without pretending that those letters were in the rack.

Three problems were visible:

1. Some board-aware words, including `VIRID`, were difficult to find because the engine or result cutoff did not expose hook-based moves.
2. Live scoring could count only newly placed tiles and undercount the main word's premiums and perpendicular words. In the `BIFID` example, the correct result was 25 points.
3. A fixture could contain words such as `KO`, `UNREINED`, or `GU` that were valid in the client's source dictionary but absent from the application's selected word list. A hard failure made the assistant unusable for that captured position, while silently ignoring the mismatch would make the result misleading.

## Solution

### 1. Full-board move generation

The engine now searches against the occupied 15×15 grid. It reads existing letters as fixed path segments and places only rack tiles on empty squares. Cross-check masks constrain each new letter using the perpendicular word it would create.

Every move records:

- rack tiles placed;
- existing main-word hooks;
- all existing board tiles used by the move, including cross-word anchors;
- perpendicular words formed;
- score, bingo state, coordinates, and direction.

This gives the client both the recommendation and the explanation of how the board position enabled it.

### 2. Result visibility and scoring integrity

The default result list preserves score-ranked moves and additionally retains legal moves that use board hooks. This means a move such as `VIRID` is not silently dropped just because several other words have higher scores within the same length group.

The live scorer now evaluates the complete move. For the tested `BIFID` placement over `IRONE`, it reports:

```text
BIFID + BO + IN + FE = 25 points
```

Premiums are activated only by newly placed tiles, and existing board tiles remain ordinary face-value contributors.

### 3. Reviewed fixture workflow

The client can load a board scenario into Fixture Lab, correct its coordinates and rack, then choose **Save & mark reviewed**. Manual Analyzer shows fixture review status and refuses to load an unreviewed fixture. This makes the fixture state auditable and keeps uncertain captures out of the trusted analysis path.

### 4. Controlled dictionary continuation

The normal analysis path stops when an existing board run is missing from the selected dictionary. The UI shows the specific missing words and asks whether to continue.

If the client chooses **Analyze anyway**, the request includes `allowInvalidBoardWords: true`. The engine continues while returning warnings, and the Results page displays an amber notice that dictionary-specific words may be absent. Newly created words and crosswords remain dictionary-validated.

## Outcome

The feature addresses the client's actual board rather than an abstract rack-only word search:

- Existing board letters can be used as hooks without being consumed or overwritten.
- `VIRID` is generated and remains visible in the covered `IRONE`/`VIBCIDF` position.
- The `BIFID` board position is scored as 25 points, including the crosswords `BO`, `IN`, and `FE`.
- Unreviewed fixtures cannot be loaded into Manual Analyzer.
- A dictionary mismatch becomes a deliberate, reversible decision instead of an opaque dead end.
- Results preserve a visible warning, so the client knows the output is best-effort.

The implementation is backed by engine, server-rule, and client-scoring tests, plus TypeScript and production-build validation.

## Tradeoffs

### What the client gains

- More faithful analysis of real board states.
- Better explanation of why a move is legal and which board letters it uses.
- A practical path through dictionary-version drift.
- Repeatable reviewed scenarios for regression testing and demonstration.

### What the client accepts

- “Analyze anyway” is not a promise of dictionary completeness.
- Preserving hook coverage can show more moves than the nominal per-length limit.
- Fixture approval adds a manual step, but that step protects analysis quality.
- Repeated dictionary warnings still indicate a maintenance need: the word-list assets should eventually be synchronized with the client's intended ruleset.

## Design decision

The key product decision was to separate **tolerance** from **validity**:

- tolerate an already-present word that the selected dictionary does not recognize, only after user approval;
- continue enforcing structural rules and dictionary validation for the new move itself.

This gives the client a useful answer under imperfect real-world input without presenting an unverified answer as authoritative.

## Evidence and implementation map

| Concern | Implementation |
| --- | --- |
| Board-aware generation | `server/lib/movegen.ts` |
| Board-word warning and override | `server/lib/analyze.ts`, `server/routes/analyze.ts` |
| Shared request/result contract | `shared/api.ts` |
| Manual confirmation UI | `client/pages/AnalyzerManual.tsx` |
| Result warning UI | `client/pages/AnalyzerResults.tsx` |
| Reviewed fixture workflow | `client/pages/AnalyzerFixtures.tsx`, `server/routes/fixtures.ts` |
| Coordinate conversion | `client/lib/analyzer-fixture.ts` |
| Engine regression coverage | `server/lib/moves.test.ts` |
| Scoring regression coverage | `server/tests/rules.test.ts`, `client/lib/game-data.spec.ts` |

## Recommended next step

Capture the client's preferred dictionary edition as a versioned asset and use the reviewed fixture collection as a compatibility suite. The override should remain available for edge cases, but a stable dictionary/ruleset should be the default path for production recommendations.
