# Defensive Foresight Trigger Catalog

Status: contract for Defensive Foresight implementation

This catalog is the safety boundary for Defensive Foresight. A trigger is
evidence, not proof of a hidden opponent rack. Every warning must show its
source tiles, legal reply, probability status, and uncertainty.

## Trigger lookup

| Trigger | Deterministic condition | Required evidence | Safe output |
| --- | --- | --- | --- |
| `LOW_SCORE_SMALL_PLAY` | Opponent scores 11–20 and uses 1–2 tiles | Turn history and remaining bag | Possible strong leave signal |
| `MULTIPLE_S_SIGNAL` | Low/small play plus remaining S tiles support multiple rack hypotheses | Known tiles and legal continuations | Possible S-heavy rack pattern |
| `BLANK_NON_BINGO` | Opponent uses a blank without making a bingo | Blank usage and resulting word | Possible retained bingo potential |
| `ENDGAME_SMALL_PLAY` | Configured endgame state and opponent uses 1–2 tiles | Bag count, turn state, legal replies | Endgame bingo risk |
| `HOOK_EXPOSURE` | Pending play creates a legal prefix, suffix, or parallel hook | Dictionary, coordinate, opponent tile hypothesis | Exact hook and affected square |
| `BINGO_LANE_OPEN` | Projected board contains a legal bingo route | Board projection and dictionary search | Route, direction, and supporting tiles |
| `PREMIUM_ACCESS` | Opponent reply can reach a premium square | Projected board and premium coordinates | Premium square and legal reply |
| `RESTRICTED_HOOK` | Exactly one legal extension survives the pending play, bag, and dictionary snapshot | Active dictionary, bag, coordinate | Exact legal word and affected square; no hard-coded claims |
| `THREAT_REDUCED` | Candidate move lowers opponent threat value | Before/after reply comparison | Defensive recommendation |
| `NO_ACTIONABLE_THREAT` | Signals exist but no material legal threat is found | Completed bounded search | No defensive move recommended |
| `DATA_UNAVAILABLE` | Required bag, board, or play evidence is missing | Input validation | Explain unavailable evidence |

## Safety rules

- A low score, blank, or one-tile play alone never creates a high-risk warning.
- Hidden opponent tiles remain hypotheses, never asserted facts.
- A hook warning includes the exact word, coordinate, direction, and tile.
- Probability is calculated from the live bag or explicitly marked unavailable.
- A warning is classified as `signal`, `legal-threat`, `probable-threat`, or
  `recommended-block`.
- Dictionary-dependent pairs such as `CH`, `NY`, `BY`, `FY`, `MY`, `KY`, and
  `ST` are validated against the selected lexicon.
- A defensive recommendation must show immediate score, threat reduction,
  affected squares, and the evidence supporting the tradeoff.

## Confidence labels

| Confidence | Meaning |
| --- | --- |
| `possible` | Structural or tile-count signal, but weak opponent evidence |
| `likely` | Multiple independent signals and at least one legal reply |
| `high-risk` | Known rack/turn evidence or strong probability-backed reply |
| `unavailable` | The position cannot support a safe probability estimate |

Defensive result codes and warning triggers are separate from Offensive
Foresight result codes. Defensive warnings must not be rendered as offensive
recommendations.
