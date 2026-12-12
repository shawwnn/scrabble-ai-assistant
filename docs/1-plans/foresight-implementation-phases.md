# Foresight Implementation Phases

Status: in progress — Manual Board Phase 1 complete; Offensive Foresight only

Current implementation is a thin vertical slice: the Manual Board exposes the
button and panel, reuses the completed Analyze result, projects candidate moves, searches
exact tile draws up to two tiles, and displays a scored future continuation.
Ranking, response modeling, and broader fixture validation remain incomplete.

## Product shape

Start with one action:

```text
Analyze    Foresight
```

This plan covers Offensive Foresight only. Defensive Foresight is intentionally
outside this implementation plan.

The original prototype prepared Analyze automatically, but the implemented
gating revision requires a completed, matching Analyze result before Foresight
becomes enabled. It still reuses the shared cache and never repeats the
current-position search. See [Foresight Gating and Deterministic
Outcomes](foresight-gating-and-outcomes.md).

## Recommended result surface

Use a button plus a collapsible result panel:

- The **Foresight** button starts the calculation.
- The panel is closed before the first request.
- While running, the panel opens and shows the current stage.
- When ready, the panel shows one concise recommendation and expandable
  evidence.
- The user can collapse the explanation without losing the result.

The first result should show:

1. Current play and immediate score.
2. Rack leave after the current play.
3. Specific favorable draw tiles.
4. Connected future play, coordinates, and score when found.
5. Exact favorable-draw probability when the tile snapshot is available.
6. A plain-language reason.

Expandable evidence can later include the projected board, intervening
response, alternative scenarios, bag confidence, and recorded-versus-
calculated reference moves.

## UI states

| State | Button | Result panel |
| --- | --- | --- |
| Idle | `Foresight` | Closed or no result |
| Preparing Analyze | Disabled, `Preparing…` | Shows Analyze dependency |
| Computing Foresight | Disabled, `Thinking…` | Shows deeper calculation stage |
| Ready | `Refresh Foresight` | Summary plus expandable evidence |
| No supported continuation | `Try Foresight again` | Explains that no concrete future play was found |
| Unavailable bag data | Same action | Shows structural result, probability marked unavailable |
| Error | `Retry Foresight` | Actionable error and preserved board/rack |

## Execution phases

### Phase 0 — contracts and scope

Status: started

- [x] Keep Defensive Foresight out of the current pipeline.
- [x] Define the read-only `ForesightTileState` contract.
- [x] Adapt Manual Board and Ongoing Game tile-bag sources.
- [x] Add exact favorable-draw probability as a separate primitive.
- [x] Add the initial Offensive scenario result boundary.
- [x] Finalize the result object used by the UI with current/future scores,
  probability, bingo-lane evidence, and an explanation.

### Phase 1 — one-button UI shell

Status: implemented on Manual Board; Ongoing Game remains on the earlier
prototype path until its matching Analyze gate is migrated.

Build the smallest visible flow without changing ranking logic:

- Add one `Foresight` action beside the existing Analyze action.
- Add a loading state for `Computing Foresight` after Analyze is complete.
- Add a collapsible result panel with an empty, ready, unavailable, and error
  state.
- Preserve the board and rack while the panel opens or closes.
- Update `docs/mobile-board-action-map.md` in the same change with the action
  ID, icon, disabled/loading behavior, nested result flow, and return path.

Gate: the button is disabled until Analyze succeeds for the exact current
board/rack position. A blocked click sends no request and never silently runs
Analyze. On compact Manual Board, the action-bar button opens the collapsible
result panel; the panel itself does not duplicate the trigger.

### Phase 2 — shared Analyze dependency

Status: implemented for Manual Board and Ongoing Game through the shared cache.

- Reuse the complete Analyze cache entry when available.
- Await an identical in-flight Analyze request instead of duplicating it.
- Run Analyze internally when no cache entry exists.
- Preserve all legal current-turn candidates needed by Foresight.

Gate: Analyze and Foresight show the same current-position move data and do
not perform duplicate current-board searches.

### Phase 3 — projected board and future-play generation

Status: initial bounded implementation with derived bingo monitoring.

- Apply a current candidate to a projected board.
- Calculate its rack leave.
- Account for an intervening opponent response scenario.
- Draw specific favorable tile sets from the read-only tile state.
- Generate connected legal future plays with exact coordinates and scores.
- Preserve bingo and non-bingo continuations.
- Report analyzed horizontal and vertical bingo routes with explicit bounded
  coverage metadata.

Gate: every displayed favorable draw has a concrete connected future play, or
the UI says that no supported continuation was found.

The first engine slice supports exact refills of up to seven tiles, with a
hard cap on returned scenarios to keep deeper searches bounded. Candidates
outside the configured depth or cap are reported as partial coverage; this is
an explicit limit, not a claim that no continuation exists. A known
intervening response can be supplied and projected; automatic opponent
response modeling is not implemented yet.

### Phase 4 — probability and scenario evidence

Status: initial probability evidence is implemented for returned scenarios,
including transparent expected-future ranking values.

- Connect the existing exact favorable-draw probability primitive to each
  generated scenario.
- Show exact, derived, or unavailable confidence.
- Keep impossible draws out of the result list.
- Keep probability separate from the future score; do not call a draw
  “guaranteed” without tile-count evidence.

Gate: the result can explain both the future opportunity and its tile-bag
probability basis.

### Phase 5 — Offensive ranking

Status: initial transparent ranking and Discovery path implemented.

- Compare immediate score, leave quality, future score, board access, and
  draw probability transparently.
- Support both Setup and Discovery Offensive Foresight.
- Prefer a calculated best future continuation, while preserving the recorded
  reference continuation when a fixture has one.
- Return one primary recommendation and a small number of supporting
  scenarios.

Gate: the six reviewed Offensive fixtures can be explained without a hidden
  opaque score.

### Phase 6 — validation and performance

Status: fixture contract and focused engine tests implemented; full fixture
replay and UI/performance validation remain.

- Add fixture-backed tests for current moves, projected boards, draws,
  coordinates, bingos, non-bingos, blanks, and premium access.
- Add cache invalidation tests for board, rack, dictionary, and bag changes.
- Add timing/progress feedback for deeper calculations.
- Verify the compact/mobile result panel and board-first layout.

Gate: the feature is understandable, repeatable, and acceptably responsive.

## Current next task

The next Offensive slices are automatic response modeling, full scenario
fixture replay, and UI acceptance checks. Defensive Foresight is intentionally
not a dependency of any of these tasks.
