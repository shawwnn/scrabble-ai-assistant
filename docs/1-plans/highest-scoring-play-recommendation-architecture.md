# Highest-Scoring Play Recommendation Architecture

## Purpose

This document is the implementation boundary for strengthening the existing Scrabble recommendation pipeline. It records the modules that already exist, how they connect, and where the feature begins and ends.

The feature must extend these modules rather than create duplicate move-generation, scoring, or recommendation systems.

## Feature boundary

### Starts with

Validated Scrabble state:

- occupied board tiles,
- the current rack,
- the selected dictionary,
- and optional recommendation constraints such as rack-tile usage.

This state may come from manual entry, a fixture, or OCR/image recognition. The source of the state is outside the recommendation engine.

### Ends with

An `AnalyzeResponse` containing:

- the best overall legal play,
- ranked alternative plays,
- the score and score breakdown,
- the newly placed tiles,
- and any validation issues.

Rendering the result is a client responsibility. OCR is an input adapter, not part of scoring or ranking.

## Existing module hierarchy

```text
Board/rack input
      |
      v
server/lib/board.ts
  Build and validate the 15x15 grid
      |
      v
server/lib/dictionary.ts
  Load the selected word list and provide trie/prefix lookup
      |
      v
server/lib/movegen.ts
  Enumerate legal horizontal and vertical placements
      |
      v
server/lib/score.ts
  Calculate word score, cross-word score, premiums, blanks, and bingo bonus
      |
      v
server/lib/analyze.ts
  Validate board words, apply recommendation policy, rank moves, and select results
      |
      v
server/routes/analyze.ts
  Validate API input and return AnalyzeResponse
      |
      v
client/lib/analyze-api.ts
  Call the structured analysis endpoint
      |
      v
client/pages/AnalyzerResults.tsx
  Display recommendation and suggestions
```

## Module responsibilities

### Board state — `server/lib/board.ts`

Owns board construction, coordinate handling, bounds checks, and reading horizontal or vertical runs. It should not decide which move is best.

### Dictionary — `server/lib/dictionary.ts`

Owns word-list loading, word validation, and trie lookup. It should not calculate scores or apply strategic preferences.

### Move generation — `server/lib/movegen.ts`

Owns legal-play enumeration. Each generated move should record the word, direction, starting coordinate, newly placed tiles, and enough information to determine how many rack tiles were used.

It must handle existing board letters, cross-word legality, first-move rules, duplicate rack letters, and blank tiles.

### Scoring — `server/lib/score.ts`

Owns exact immediate scoring only:

- letter values,
- letter premiums,
- word premiums,
- cross-word points,
- blank-tile values,
- and the bingo bonus.

It should not decide whether a bingo is strategically preferred to a higher-scoring non-bingo move.

### Recommendation policy — `server/lib/analyze.ts`

Owns the recommendation rules applied to already-generated and already-scored legal moves.

This is the primary feature boundary. It may:

- filter by number of rack tiles used,
- return the best move per requested category,
- rank by immediate score,
- apply bingo priority if explicitly selected,
- and apply deterministic tie-breakers.

It should not reimplement board parsing, dictionary lookup, move generation, or score calculation.

### API — `server/routes/analyze.ts`

Owns request validation, dictionary selection, error mapping, and response serialization. It should remain a thin adapter over `analyzeBoard`.

### Client presentation

The Analyzer client owns upload/fixture selection, result display, board highlighting, and score explanations. It should consume the API response rather than calculate recommendations independently.

## Fixture role

Fixtures are not a second engine and are not machine-learning training data. They are deterministic evidence used to:

- reproduce board/rack states,
- verify OCR-to-state conversion,
- compare current recommendations with user-suggested plays,
- expose scoring or ranking regressions,
- and benchmark future changes.

Existing fixture fields such as `occupied_tiles`, `rack`, and `user_suggested_best_word` should be adapted into the canonical analyzer input. Fixture-specific parsing should live in a test or fixture adapter, not in production move logic.

## Safe implementation boundary

Work may begin at the recommendation-policy boundary in `server/lib/analyze.ts`, after confirming that generated moves and scores are trustworthy.

Work must end before:

- OCR/image extraction,
- game persistence,
- multiplayer behavior,
- long-term rack equity,
- or independent client-side scoring.

If a change requires modifying `movegen.ts` or `score.ts`, it must be justified by a failing fixture or rule test and covered by a focused regression test.

## Current known gaps

- The analyzer currently returns one global ranking rather than best results grouped by rack-tile usage.
- Ranking currently places bingo moves ahead of non-bingos before comparing score.
- Fixture formats are not yet normalized to the `BoardTileInput` API shape.
- Blank-tile handling requires explicit verification in move generation and scoring.
- Existing user-suggested words are useful expectations, but they do not always represent the highest immediate score under the current dictionary and ranking policy.

## Completion point

This feature is complete when the existing pipeline can accept a canonical board/rack state and return deterministic, tested recommendations for the supported rack-tile usage options, with the Analyzer UI able to display those results without duplicating engine logic.
