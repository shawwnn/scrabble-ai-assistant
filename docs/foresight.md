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

Initial reference case:

- [2024 Word Cup, Round 29 — UM at I8](../server/fixtures/foresight-um-i8-board.json)
- [2024 Word Cup, Round 30 — QI at K7](../server/fixtures/foresight-qi-k7-board.json)
- [2024 Word Cup, Round 30 — GOR at J8](../server/fixtures/foresight-gor-j8-board.json)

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

## Scope for the first implementation

The first implementation should focus on a clear two-turn comparison and an
explainable result. It does not need to solve the entire game tree. The
calculation can become more sophisticated as reference games reveal which
heuristics best predict strong play.
