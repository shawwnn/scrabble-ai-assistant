# Foresight — Product Concept

Status: early concept

## Working definition

**Foresight** is a two-turn planning analysis. It evaluates candidate moves for
the current turn not only by the points they score immediately, but also by the
quality of the position they create for the next turn.

The current **Analyze** action answers:

> What is the highest-scoring move I can make right now?

Foresight answers:

> Which move should I make now to create the strongest scoring opportunity on
> my next turn?

The best Foresight move may score fewer points immediately if it creates a
substantially better follow-up opportunity.

## User-facing distinction

| Feature | Primary goal | Suggested short label |
| --- | --- | --- |
| Analyze | Maximize the current turn | **Maximize this turn** |
| Foresight | Plan the current turn for a strong next turn | **Plan your next score** |

Suggested explanation:

> Analyze maximizes your score now. Foresight plans this move around your next
> scoring opportunity.

## Foresight modes

Foresight should eventually have two distinct modes:

| Mode | Purpose | Product behavior |
| --- | --- | --- |
| **Offensive Foresight** | Find a current play that creates the strongest scoring opportunity for the player’s next turn, or discover a high-value current play that a shallow search missed. | Recommend a move, explain the leave and setup, and show favorable follow-up plays or draws. |
| **Defensive Foresight** | Warn when a current play or the opponent’s recent play may expose a dangerous reply, rack pattern, or next-turn bingo threat. | Surface a risk warning with the specific hook, tile signal, or blank-tile evidence behind it. |

The two modes may share board and rack analysis, but they answer different
questions. Offensive Foresight asks, “How can I create or find my next big
score?” Defensive Foresight asks, “What threat am I exposing, and what might
the opponent already be preparing?”

## Offensive Foresight

Offensive Foresight is the first implementation target. The collected fixtures
show two related offensive patterns:

- **Next-turn setup:** choose a current play because its leave, hooks, premium
  access, or board lane creates strong follow-up opportunities after a
  favorable draw.
- **Offensive discovery:** identify a high-value current play assembled from
  separated anchors or apparently disconnected rack tiles, such as the
  `HIERODULE` bingo example, even when a straightforward dictionary search does
  not surface it.

The first end-to-end version should be approved against these offensive
patterns before defensive warnings are implemented.

## Defensive Foresight — planned follow-up capability

Defensive Foresight is a separate feature phase after Offensive Foresight is
end to end and approved. It should warn the player about suspicious or exposed
positions without presenting an inference as certainty.

### Defensive value is not immediate score

A defensive play may be worth choosing even when it scores only a modest number
of points. Its value is measured by how much it reduces the opponent’s best
available next-turn play on the current board, not by its own immediate score.
For example, a 15-point move that blocks a likely 90-point bingo or removes
access to a premium lane may be better than a 30-point move that leaves the
opponent an easy comeback.

The defensive comparison should therefore estimate:

- the opponent’s strongest legal reply after each candidate move;
- the reduction in the opponent’s bingo or high-score probability;
- the premium squares, hooks, lanes, and key tiles denied by the move;
- the risk of a comeback as the board becomes smaller or more closed; and
- the player’s own remaining leave and ability to respond afterward.

This makes Defensive Foresight a minimization problem: choose the move that
best limits the opponent’s future scoring potential while preserving a viable
position for the player.

### Opponent rack and remaining-tile threat model

To calculate this kind of defense, Foresight must evaluate more than the
player’s current rack. It needs the current board, the candidate resulting
board, the known opponent rack when available, and the remaining tile pool.

A particularly dangerous state is a short player leave paired with an opponent
rack containing a blank and several one-point tiles. That combination can have
many bingo completions and may create a painful comeback even when the
opponent’s current score is not yet threatening. Defensive Foresight should
compare the candidate move against those possible opponent bingos and explain
which tiles, lanes, or premiums make the risk high.

When the opponent rack is not known exactly, the calculation should use the
remaining tile counts and report a range or confidence level. It should never
claim to know a hidden rack from one clue alone.

### Blocking premium territory and key tiles

Another defensive play is to occupy or obstruct the square where the opponent
is most likely to land next. This includes:

- denying a reachable triple-letter or triple-word square to a `Z` or another
  high-value tile;
- closing a lane that supports several opponent bingos;
- covering a hook or extension before the opponent can exploit it; and
- occupying one of the few remaining premium squares when the board has
  become clunky or nearly exhausted.

Premium squares should be treated as territory. Their defensive value rises as
the board shrinks and fewer equivalent scoring locations remain. A move that
occupies a premium square may therefore be strategically superior even when
its immediate score is low, because it removes a scarce resource from the
opponent’s next-turn search.

### Constrained letters and parallel-play blockers

Some defensive placements are valuable because the resulting letters create
few legal parallel plays or cross-checks for the opponent. V and C can be
useful examples in the right position, but this is not a universal property of
the letter: it must be tested against the actual board geometry and active
dictionary. `CH` is an important counterexample to a blanket assumption, while
candidate pairs such as `NY`, `BY`, `FY`, `MY`, `KY`, and `ST` must likewise be
validated against the selected lexicon rather than hard-coded as valid or
invalid.

The defensive search should count the opponent’s legal parallel and
perpendicular plays before and after a candidate move. A move that reduces
those replies can have high defensive value even if it does not create a
large-scoring word of its own.

### Suspicious low-scoring opponent plays

An opponent who plays an `S` for a modest score can be a warning signal rather
than an ordinary scoring move. Plays around 20 points or below—especially in
the 11–19 range—should be marked as **fishy** when the surrounding board and
tile information support that interpretation. One possible explanation is
that the opponent holds additional `S` tiles or is preserving a rack that can
produce a bingo next turn.

This must remain a probabilistic warning. A low score by itself does not prove
that the opponent holds multiple `S` tiles; the alert should show the evidence
and confidence instead of asserting hidden information.

### Endgame one- and two-tile plays

In the endgame, the defensive bell should also ring when the opponent plays
only one or two tiles. A tiny play can mean that the opponent is preserving a
six- or five-tile leave with bingo-friendly combinations, rather than spending
the rack on an ordinary score. The danger is higher when the board has only a
few open lanes, the remaining tile pool contains useful bingo complements, or
the opponent is known to hold a blank or other flexible tile.

For each one- or two-tile opponent play, Defensive Foresight should inspect:

- the opponent’s possible remaining rack sizes and bingo-friendly leave
  patterns;
- the known or inferred remaining tile counts;
- whether a blank could combine with the preserved tiles;
- the opponent’s best available bingo lanes on the current board; and
- whether the player can block those lanes before the opponent’s next turn.

The alert should say that the play **may indicate a bingo-ready leave**, then
show the specific lanes, tile combinations, or premium squares that make the
threat credible. It should not treat every one- or two-tile play as proof of a
bingo rack; the endgame context should increase the warning sensitivity and
the displayed confidence.

### Dictionary-based exposure warnings

Before the player submits a word, Defensive Foresight should be able to check
the resulting board against the dictionary and identify dangerous opponent
hooks and extensions. For example, playing `URGENT` may expose the prefix
extension `TURGENT`. If the player’s resulting leave does not retain the `T`
needed to make that extension themselves, the interface should warn that an
opponent holding a usable `T` may be able to capitalize on the exposed lane.

The same position can be classified differently by the two modes. `URGENT`
could be an **offensive** Foresight play when the player retains `T` and can
plan to use the extension on the next turn; it could require a **defensive**
warning when the extension is left available to the opponent instead.

### Blank-tile and non-bingo signals

If the move record shows that the opponent used a blank tile to make a
non-bingo word, Defensive Foresight should raise the possibility that the
opponent retained a powerful leave and may be preparing a bingo on the next
turn. This is another signal, not proof: the warning should identify the blank
usage, the resulting leave or board access when known, and the possible
follow-up threat.

Potential defensive warning output should include:

- the exposed word, hook, or lane;
- the specific tile or blank usage creating the risk;
- the opponent reply or bingo family found by the dictionary search;
- whether the warning is based on known tiles, inferred tile counts, or only a
  low-confidence heuristic;
- an uncertainty label such as possible, likely, or high risk.

## Implementation order

1. Finish and validate Offensive Foresight using the collected fixture set.
2. Approve the offensive calculation and explanation flow end to end.
3. Design Defensive Foresight as a separate capability with its own fixtures,
   warning language, tile-inference rules, and tests.

Defensive Foresight is intentionally not part of the first implementation.
Its requirements should remain documented here while offensive data
collection and implementation continue.

## Two-horizon calculation

The initial model can evaluate a move in two stages:

1. Generate legal candidate moves for the current board and rack.
2. Score the immediate result of each candidate.
3. Apply the candidate to create a projected board state.
4. Evaluate the next-turn opportunities created by that state.
5. Rank candidates using both the current score and the projected future value.

This is better described internally as **two-turn lookahead** or
**future-turn optimization** than as a generic “two-way calculation.”

## What counts as a good setup

The future value of a move may include:

- access to premium squares;
- useful hooks, extensions, and parallel-play lanes;
- a favorable tile leave and rack balance;
- the probability of drawing tiles that complete a strong play;
- preserving or creating a high-scoring board lane;
- denying the opponent an easy counterplay;
- avoiding an opening that gives the opponent a larger opportunity than the
  one being created.

“Setup” should therefore mean more than leaving a visible word opening. It is
the resulting combination of board structure, rack quality, tile access, and
opponent risk.

## Uncertainty

Unless the next rack is known, Foresight cannot promise a specific next-turn
score. It should present a projection, range, or confidence level instead.
For example:

> Scores 28 now and creates a strong estimated 50–70 point opportunity next
> turn.

The calculation may eventually use the remaining tile bag, known opponent
tiles, likely draws, and multiple future-rack scenarios. Reference games should
help determine which of these signals are most useful in practice.

## Latency and interaction

Foresight is allowed to take several seconds longer than Analyze because it is
performing a more expensive search. The UI should make the deeper calculation
explicit, for example with a state such as:

> Thinking ahead…

The result should explain the tradeoff rather than only show a single rank:

- points scored now;
- projected next-turn value or range;
- the setup created;
- the main risk, especially an opponent counterplay.

## Open questions

1. Does Foresight optimize only the player’s next turn, or also model the
   opponent’s intervening reply?
2. How should current points be weighted against projected future points?
3. Should the result optimize expected value, best-case potential, or a balance
   between upside and risk?
4. How much should known tile information affect the projection?
5. Should Foresight recommend a lower-scoring move when it improves rack
   balance or reduces the opponent’s options?
6. Should users be able to choose a conservative, balanced, or aggressive
   planning style?

## Reference games

Downloaded reference games will be added here as they become available. They
should be used to collect concrete examples where:

- the highest immediate score is not the best strategic move;
- a quiet move creates a large follow-up score;
- a tempting setup is punished by the opponent;
- tile leave and board control matter more than raw immediate points.

Each useful example should eventually record the position, candidate moves,
immediate scores, resulting next-turn opportunities, and why the preferred
Foresight move wins.

Current reference cases:

- [2024 Word Cup, Round 29 — UM at I8](../server/fixtures/foresight-um-i8-board.json)
- [2024 Word Cup, Round 30 — QI at K7](../server/fixtures/foresight-qi-k7-board.json)
- [2024 Word Cup, Round 30 — GOR at J8](../server/fixtures/foresight-gor-j8-board.json)
- [2012 North American Championship, Round 3 — AVA at I2](../server/fixtures/foresight-ava-i2-board.json)
- [2012 North American Championship, Round 3 — ORZO at H6](../server/fixtures/foresight-rzo-h6-board.json)
- [2012 North American Championship, Round 3 — HIERODULE at F8](../server/fixtures/foresight-hierodule-f8-board.json)

## Current phase: data collection

For now, Foresight is a reference-data collection effort rather than an
implemented gameplay feature. Continue uploading Foresight fixture JSONs as
new positions and photo series become available. Keep the board coordinates,
rack transition, submitted play, textual reason, specific favorable tile
draws, and connected follow-up plays in each record.

The implementation should wait until the fixture set is large and varied
enough to reveal reliable patterns for future-turn value, rack leave quality,
board openness, and opponent risk. At that point, use the collected examples
to define and validate the Foresight search and scoring model.

## Draft working definition — subject to revision

Foresight selects the current move with the strongest combined value across
the current turn and a projected future turn. It is not simply a search for
the highest immediate score or a generic prediction of a future bingo.

The current fixtures suggest these repeatable patterns:

1. A modest current score can be correct when the move creates stronger
   next-turn value.
2. The move often removes awkward or expensive tiles and preserves a flexible
   rack leave.
3. Board structure matters: clunky positions, existing anchors, open lines,
   premium access, and opponent access all affect future value.
4. Favorable draws must be specific tiles, not a vague claim that the rack is
   “good for a bingo.”
5. Each favorable draw should include an exact, legal, connected follow-up
   play with coordinates.
6. The number of future draws depends on the rack transition: a six-tile leave
   may need one draw, while a five-tile leave needs two.
7. The result should explain the tradeoff between points scored now, rack
   quality, board position, future upside, and risk.

Every Foresight result should eventually be explainable in this form:

> Play this now because it improves the current position and preserves one or
> more concrete, connected scoring lines for the next turn.

The final feature should eventually compare these future scenarios with
immediate-score alternatives and account for unseen-bag probability and
opponent responses. The current fixtures do not yet provide enough data for
those calculations, so this definition remains a working hypothesis.

## Second observation from the current fixture set — provisional

The six collected fixtures suggest that Foresight is broader than “find a
good next-turn bingo.” It evaluates a move by the concrete scoring
opportunities it creates or discovers beyond the immediate score.

The current examples show two offensive subtypes:

1. **Setup Foresight:** accept a modest current score because the resulting
   leave, hook, lane, anchor, or premium access creates a strong next-turn
   opportunity. `UM`, `QI`, `GOR`, `AVA`, and `ORZO` demonstrate this pattern.
2. **Discovery Foresight:** find a high-value current play that a shallow
   search may miss, such as `HIERODULE`, a 64-point bingo built from separated
   board anchors. This subtype does not require a future draw because the
   immediate current play is the discovery.

Across the setup examples, the repeatable signals are:

- immediate score is not sufficient: setup plays range from 6 to 33 points;
- the rack leave is intentional, often removing awkward tiles while retaining
  flexible or bingo-friendly combinations;
- favorable draws must be named specifically and connected to exact legal
  follow-up coordinates;
- future value may be a bingo family, a hook family, or access to a premium
  lane—not only one predicted word; and
- board geometry is part of the calculation: existing anchors, crosswords,
  open lanes, premium squares, and opponent access all change the value of a
  leave.

This gives the current working summary:

> Foresight evaluates the combined value of the current play and the concrete
> scoring opportunities it creates or uncovers after the play.

These observations remain provisional. The fixtures do not yet record every
alternative move, complete tile-bag probabilities, or the opponent’s rack,
and all current Foresight records remain `reviewed: false`. Defensive
Foresight therefore remains a planned capability rather than a pattern
confirmed by the current fixture set.

## Scope for the first implementation

The first implementation should focus on a clear two-turn comparison and an
explainable result. It does not need to solve the entire game tree. The
calculation can become more sophisticated as reference games reveal which
heuristics best predict strong play.
