# Offensive Foresight Result Catalog

Status: proposed deterministic result contract

This document defines the lookup table for Offensive Foresight. It is the
contract to use when implementing, testing, or manually reviewing a result.
It does not add Defensive Foresight signals. Defensive Foresight may require a
separate result namespace and different disclaimers in the future.

The companion [justification catalog](foresight-offensive-justification-catalog.md)
defines why a successful scenario qualifies as Offensive Foresight.

## Two-layer result lookup

Every request has two independent classifications:

1. `eligibility`: whether Foresight was allowed to run;
2. `resultCode`: what the completed Foresight calculation found.

Foresight must not produce a `resultCode` when eligibility is blocked.

## Eligibility lookup

| Eligibility code | Deterministic condition | Request behavior | User-facing label |
| --- | --- | --- | --- |
| `ANALYZE_REQUIRED` | No completed Analyze result matches the current position key | Do not call Foresight | Analyze first |
| `ANALYZE_RUNNING` | Analyze is currently running for the current key | Do not call Foresight | Waiting for Analyze… |
| `ANALYZE_STALE` | Completed Analyze key differs from current key | Do not call Foresight | Analyze this changed position |
| `ANALYZE_ERROR` | Analyze failed for the current position | Do not call Foresight | Fix input and Analyze again |
| `ELIGIBLE` | Matching completed Analyze result exists | Allow one Foresight request | Foresight |
| `FORESIGHT_RUNNING` | Eligible request is in flight | Reject duplicate click | Thinking… |

## Completed-result lookup

| Result code | Deterministic pattern | Required output | Permitted claim |
| --- | --- | --- | --- |
| `READY_SETUP` | Scenario has a current move, favorable draw, and connected future move | Current score, leave, draw, probability, future word/coordinates/score, ranking, reason | This draw enables this calculated follow-up |
| `READY_DISCOVERY` | Current move is valuable without a favorable draw; future move is not required | Current move, score, leave, no-draw reason, ranking, reason | This is a current-turn discovery |
| `READY_CONFIRMATION` | Best Foresight current move matches Normal Analyze’s best move | Normal Analyze comparison plus future evidence | Foresight confirms Analyze for a different reason |
| `READY_TRADEOFF` | Selected current move scores less than Analyze’s best but has stronger future evidence | Both current scores and future comparison | This is a future-value tradeoff, not a current-score win |
| `PARTIAL_SEARCH` | At least one scenario exists, but draw depth or scenario cap was reached | Scenarios plus exact cap/depth message | These are bounded results, not exhaustive results |
| `NO_CONTINUATION` | Eligible search completes with no legal supported future scenario | Current Analyze context and no-continuation reason | No supported continuation was found |
| `BAG_UNAVAILABLE` | Structural scenario exists but the tile snapshot cannot support probability | Scenario with probability status `unavailable` | Legal structure found; probability is unknown |
| `FORESIGHT_ERROR` | Eligible request fails unexpectedly | Error, retry action, preserved position | Calculation failed; no recommendation claim |

`READY_CONFIRMATION` and `READY_TRADEOFF` are secondary pattern flags. They
may accompany `READY_SETUP` or `READY_DISCOVERY`; they are not transport
errors and should not replace the primary result code.

## Secondary pattern flags

These flags are deterministic evidence labels, not free-form model opinions:

| Flag | Set when |
| --- | --- |
| `CONFIRMS_ANALYZE` | Foresight’s selected current move equals Analyze’s best move |
| `LOWER_IMMEDIATE_SCORE` | Selected current score is below Analyze’s best score |
| `FUTURE_BINGO` | Connected future move has `bingo: true` |
| `FUTURE_NON_BINGO` | Connected future move exists and is not a bingo |
| `NO_DRAW_REQUIRED` | `favorableTiles` is empty and the result is Discovery |
| `EXACT_PROBABILITY` | Probability uses a known tile multiset snapshot |
| `PROBABILITY_UNAVAILABLE` | Structural evidence exists without a usable bag snapshot |
| `BINGO_LANES_FOUND` | Horizontal or vertical monitored routes are nonzero |
| `RESPONSE_PROVIDED` | A known intervening response was supplied |
| `RESPONSE_NOT_MODELED` | No intervening response was supplied |

## Canonical successful-result fields

```text
eligibility: ELIGIBLE
resultCode: READY_SETUP | READY_DISCOVERY
primaryPattern: setup | discovery
flags: [ ... ]
currentMove: word, direction, coordinate, score, rackAfter
favorableDraw: specific tiles or []
probability: calculated value or unavailable
futureMove: word, direction, coordinate, score, bingo
bingoMonitoring: horizontal, vertical, routes, coverage
ranking: immediateScore, expectedFutureScore, combinedScore
responseCoverage: provided | not-modeled
reason: plain-language explanation
```

## Deterministic classifier order

```text
if eligibility is blocked: return eligibility only
if request fails: FORESIGHT_ERROR
if no scenarios: NO_CONTINUATION or BAG_UNAVAILABLE
if response is partial/capped: PARTIAL_SEARCH
if no future move and no draw: READY_DISCOVERY
otherwise: READY_SETUP
add confirmation/tradeoff and evidence flags
```

The classifier must not call a draw “guaranteed,” “likely,” or “safe” without
the tile-count and probability evidence. Defensive warnings are intentionally
not valid values in this Offensive catalog.
