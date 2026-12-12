# Foresight Gating and Deterministic Outcomes

Status: revision implemented for Manual Board; Ongoing Game migration pending

This plan revises the current interaction policy. The current prototype can
prepare Analyze automatically when Foresight is clicked. The proposed policy
is stricter:

> Foresight is enabled only after Normal Analyze has successfully completed or
> a matching completed Analyze result has been retrieved from the shared cache.

No Foresight request should be sent while that prerequisite is missing,
running, invalid, stale, or failed.

Implementation note: Manual Board now follows this policy. Ongoing Game still
uses the earlier shared-cache preparation path and is intentionally the next
migration target; Defensive Foresight remains outside both paths.

The deterministic completed-result lookup is maintained in the [Offensive
Foresight Result Catalog](foresight-offensive-result-catalog.md). The phased
code reorganization is in the [Offensive Foresight Implementation
Revamp](foresight-offensive-revamp.md).

## Canonical eligibility rule

Foresight eligibility is determined by the exact current-position key:

```text
eligible = analyze.status == "success"
        && analyze.positionKey == current.positionKey
        && analyze.result is complete
```

The position key must include the board, rack, dictionary/rules, blank-tile
state, and analysis version. A board or rack edit invalidates the completed
Analyze result for the new position and disables Foresight until Analyze is
run successfully again.

## Deterministic outcome table

| State | Foresight trigger | Request sent? | Visible result | Exit condition |
| --- | --- | --- | --- | --- |
| Analyze required | Disabled | No | `Analyze first` | Analyze succeeds for the current position |
| Analyze running | Disabled | No | `Waiting for Analyze…` | Analyze succeeds or fails |
| Analyze failed | Disabled | No | `Analyze required` plus the Analyze error | User corrects input and Analyze succeeds |
| Analyze stale | Disabled | No | `Analyze this changed position` | Analyze succeeds for the new position |
| Analyze ready | Enabled | Yes, on click | `Thinking…` | Foresight response arrives |
| Foresight running | Disabled | One request only | `Thinking…` and elapsed time | Response arrives or request fails |
| Ready with scenarios | Enabled for refresh | Yes, on refresh | Primary scenario plus alternatives | User collapses, refreshes, or edits position |
| Partial | Enabled for refresh | Yes, on refresh | Results plus explicit cap/depth message | User refreshes or edits position |
| No continuation | Enabled for refresh | Yes, on refresh | `No supported continuation` | User refreshes or edits position |
| Bag unavailable | Enabled for structural search | Yes | Scenario with probability `Unavailable` | A later bag snapshot may enable probability |
| Foresight error | Enabled for retry | Yes, on retry | Actionable error; board/rack preserved | Retry or edit position |

`Analyze first` is a gating state, not an error. It must not silently run
Analyze. The user explicitly chooses Analyze, then Foresight.

## Required state contract

The UI should expose these separate states rather than infer them from a
single nullable result:

- `analyzeStatus`: `idle`, `running`, `success`, `stale`, or `error`;
- `analyzePositionKey`: the key of the completed result;
- `currentPositionKey`: the key of the current board/rack/editor state;
- `foresightStatus`: `blocked`, `idle`, `running`, `ready`, `partial`,
  `unavailable`, or `error`;
- `foresightResult`: cleared whenever the current position becomes stale.

The Foresight button must derive its disabled state from the eligibility rule,
not from whether any old Analyze result happens to exist.

## Proposed implementation phases

### Phase 0 — lock the policy

- Confirm that automatic Analyze preparation is removed from the Foresight
  click path.
- Keep shared cache reuse; only completed, matching results qualify.
- Decide whether a cached result may be reused after navigation or reload.

### Phase 1 — model eligibility

- Add a shared position-key helper used by Analyze and Foresight.
- Represent `success`, `running`, `stale`, and `error` explicitly.
- Clear Foresight results on board, rack, dictionary, blank, or rules changes.

### Phase 2 — gate the UI

- Disable Foresight before Analyze succeeds.
- Show `Analyze first` or `Analyze this changed position` instead of a
  misleading empty result.
- Keep the collapsible panel available for explanation, but do not start a
  Foresight request from it while blocked.

### Phase 3 — gate the request boundary

- Reject or avoid `/api/foresight` calls without a matching Analyze key.
- Pass the completed Analyze candidate set as the only current-turn source.
- Keep one in-flight Foresight request per position key.

Detailed deep-calculation, deterministic-outcome, and manual-QA checks are in
[Foresight gating tests and QA](foresight-gating-tests-and-qa.md).

Defensive Foresight remains outside this plan.
