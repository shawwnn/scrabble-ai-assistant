# Offensive Foresight Justification Catalog

Status: proposed deterministic trigger contract

`resultCode` identifies the calculation ending. A `justificationCode` explains
why a successful result is valid Offensive Foresight. Free-text reasons may
explain the result, but they cannot be the only evidence.

## Primary justification lookup

| Code | Plain label | Deterministic trigger | Required evidence |
| --- | --- | --- | --- |
| `BINGO_PREPARATION` | Bingo preparation | A connected future move has `bingo: true` | Exact draw, future word, coordinates, score, probability status |
| `BINGO_FAMILY` | Multiple bingo routes | At least two distinct favorable draw sets produce legal future bingos | Every draw-to-word connection and probability |
| `PREMIUM_ACCESS` | Premium-square access | The future play uses an unconsumed TW/DW/TL/DL square | Premium type, coordinate, future word, score |
| `HOOK_FAMILY` | Hook family | At least two distinct legal extensions share the current word/anchor | Hook coordinate, extension words, required tiles |
| `HIGH_SCORE_FUTURE` | High-scoring continuation | Future score is at least 50 or at least 20 points above the current score | Current score, future score, threshold comparison |
| `DRAW_FAMILY` | Favorable draw family | At least two specific draws produce legal connected continuations | Each draw, resulting rack, future word, score |
| `DISCOVERY` | Current-turn discovery | Current move is valuable without a favorable draw and does not need a future move | Current word, score, placement, no-draw reason |

At least one primary justification is required for a `READY_*` Offensive
result. `HIGH_SCORE_FUTURE` uses provisional thresholds until fixture review
approves different values.

## Secondary justification flags

| Flag | Meaning | Is it sufficient alone? |
| --- | --- | --- |
| `CONFIRMS_ANALYZE` | Foresight selected Analyze’s best current move | No; it needs future evidence |
| `LOWER_IMMEDIATE_SCORE` | Foresight selected fewer current points | No; it needs a primary justification |
| `EXACT_PROBABILITY` | Tile counts support an exact draw probability | No; probability is evidence, not value |
| `FUTURE_BINGO` | The selected future move is a bingo | Yes when connected to a current move and draw |
| `FUTURE_NON_BINGO` | The selected future move is not a bingo | Only with premium, hook, draw-family, or score evidence |
| `RESPONSE_PROVIDED` | A known response was projected | No; it describes scenario coverage |
| `RESPONSE_NOT_MODELED` | No response was projected | No; it is a disclaimer |

## Validity decision

```text
if no primary justification: not a valid Offensive Foresight recommendation
if BINGO_PREPARATION: valid
if PREMIUM_ACCESS and connected future play: valid
if HOOK_FAMILY and at least two legal extensions: valid
if HIGH_SCORE_FUTURE and connected future play: valid
if DRAW_FAMILY and every draw has a legal play: valid
if DISCOVERY and current move is legal: valid
```

`CONFIRMS_ANALYZE`, `LOWER_IMMEDIATE_SCORE`, and probability flags enrich the
explanation but cannot convert an unsupported move into Foresight.

## Fixture pattern mapping

| Reference pattern | Expected primary justification |
| --- | --- |
| `UM` creating several next-turn bingo routes | `BINGO_PREPARATION`, `BINGO_FAMILY` |
| `QI` with specific E/T/R/L bingo draws | `BINGO_PREPARATION`, `BINGO_FAMILY` |
| `GOR` preserving a rack for large bingo continuations | `BINGO_PREPARATION`, `BINGO_FAMILY` |
| `AVA` enabling CAVA/FAVA/LAVA/KAVA-style extensions | `HOOK_FAMILY`, possibly `PREMIUM_ACCESS` |
| `ORZO` preserving access to `-FY` or other premium plays | `HOOK_FAMILY` or `PREMIUM_ACCESS` |
| `HIERODULE` as a difficult current-turn bingo discovery | `DISCOVERY` |

The AVA/HAVA-style explanation is therefore called a **Hook Family** when
multiple legal extensions are demonstrated. If the important reason is that a
future extension lands on a triple-word square, add **Premium-Square Access**
as a second justification rather than hiding it in prose.

## Required output shape

```text
justifications: [
  {
    code: HOOK_FAMILY,
    label: "Hook family",
    evidence: { anchor, words, requiredTiles },
    explanation: "..."
  },
  {
    code: PREMIUM_ACCESS,
    label: "Triple-word access",
    evidence: { square, coordinate, futureWord, score },
    explanation: "..."
  }
]
```

This is an Offensive contract only. Future Defensive Foresight must define a
separate justification catalog for threats, blocking, opponent inference, and
risk; it must not reuse these positive-value codes.
