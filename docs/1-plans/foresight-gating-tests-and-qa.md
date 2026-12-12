# Foresight Gating Tests and QA

Status: companion test plan for the gating revision

This document completes the test and verification detail for
[Foresight Gating and Deterministic Outcomes](foresight-gating-and-outcomes.md).

## Deep-calculation phases

### Phase 4 — preserve deep calculation

- After Analyze is ready, run projected-board, draw, probability,
  bingo-monitoring, and ranking work.
- Keep `Thinking…`, duration, partial coverage, and response-status evidence.
- Do not re-run the current-position Analyze search inside Foresight.
- Confirm the deep request receives only the completed matching Analyze
  candidate set.

### Phase 5 — deterministic outcome rendering

- Render every endpoint in the outcome table.
- Show current score, leave, draw, probability, future play, bingo routes,
  ranking evidence, and response coverage for successful scenarios.
- Keep `Partial`, `Unavailable`, `No continuation`, and `Error` distinct.
- Make the prerequisite message visible before Analyze succeeds.

### Phase 6 — validation and manual QA

- Run the automated matrix below.
- Test Manual Board and Ongoing Game at desktop and compact breakpoints.
- Verify that an unsubmitted Ongoing Game draft is either included correctly
  or explicitly blocked until that draft integration is implemented.
- Record the observed duration for Analyze and Foresight separately.

## Automated test matrix

| Test | Expected assertion |
| --- | --- |
| Click Foresight before Analyze | Button disabled; no Analyze or Foresight request |
| Analyze succeeds, same position | Foresight becomes enabled |
| Analyze is running | Foresight disabled; no duplicate request |
| Analyze fails | Foresight remains disabled; Analyze error remains visible |
| Board changes after Analyze | Analyze stale; Foresight result clears |
| Rack changes after Analyze | Same stale behavior |
| Dictionary/rules change | Position key changes; Foresight disabled |
| Matching cached Analyze exists | Foresight enabled without another Analyze request |
| Foresight clicked once | One deep request; button shows `Thinking…` |
| Repeated click while running | No duplicate deep requests |
| Ready response | Primary result and alternatives render |
| Partial response | Cap/depth explanation renders |
| Empty response | `No supported continuation` renders |
| Error response | Retry state renders; position remains intact |
| Exact bag snapshot | Probability is calculated |
| Missing bag snapshot | Probability is unavailable, never invented |
| Provided response move | Response is labeled `provided` |
| No response move | Response is labeled `not modeled` |

## Manual test script

### A. Blocked prerequisite

1. Load a valid board and rack.
2. Do not press Analyze.
3. Confirm Foresight is visibly disabled and says `Analyze first`.
4. Inspect the network log: no `/api/foresight` request is sent.

### B. Successful prerequisite

1. Press Analyze and wait for a completed result.
2. Confirm Foresight becomes enabled for the same position.
3. Press Foresight once.
4. Confirm the UI shows `Thinking…` and remains usable while waiting.
5. Confirm the result includes score, leave, draw, probability, future play,
   coordinates, bingo monitoring, ranking evidence, response coverage, and
   duration.

### C. Stale position

1. Change one board tile or rack tile after Analyze completes.
2. Confirm the previous Foresight result disappears.
3. Confirm Foresight becomes disabled until Analyze succeeds again.
4. Press Analyze, then Foresight, and confirm the new position is used.

### D. Outcome endings

Exercise a ready scenario, a partial/capped search, an empty continuation,
an unavailable bag, and a forced request error. Record the exact visible
label, message, button state, and whether retry preserves the position.

## Acceptance gate

The revision is accepted only when every automated case passes, no blocked
Foresight click sends a request, and manual QA clearly distinguishes the
shorter Analyze calculation from the longer Foresight calculation.

Defensive Foresight is excluded from this test plan.
