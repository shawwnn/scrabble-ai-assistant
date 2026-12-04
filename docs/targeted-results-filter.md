# Targeted results filter

## TL;DR

Results have two levels: word groups and the selected word's placements. The
filter applies to whichever level is active. The parent level can request new
summary groups from the server; the child level filters only the placements
already loaded for the expanded word.

## Parent-level behavior

The initial Results panel shows one row per complete word, ranked by its best
placement. Enter a letter, a target square, or both, then press **Filter**.

- A letter-only filter matches the complete word.
- With **Exclude** enabled, a multi-letter filter removes words containing any
  of the entered letters. For example, excluding `SR` removes words with `S`
  or `R`, leaving only moves that can use the remaining rack letters.
- A target-only filter matches a word with at least one placement covering the
  square.
- When both fields are supplied, a matching placement must put that letter on
  that square.
- Parent score filtering compares the word's best placement score.
- Parent filtering sends a summary request so it is not limited to the initial
  top-10 group payload.

Coordinates use human Scrabble notation `A1`–`O15`. Invalid input is rejected
with an inline message. Clearing the active filter restores the original
summary response.

## Child-level behavior

Expand one word with its dedicated **+** control. The detail request fetches
all placements for that word and dictionary exactly once for the current board,
rack, and warning state. The child table has no rank column.

- Child letter and target filters inspect only the loaded placements.
- Child score filtering compares each placement score.
- Child sorting does not reorder parent groups or change parent ranks.
- Collapsing the same word returns the active controls to the parent level.

The parent row remains a board-preview action. The expand/collapse button is a
separate control so touch users do not accidentally expand while previewing.

## UX placement

The filter row is always visible below the level-aware Results controls. Its
heading identifies the active level as **Words** or **Placements**, and the
sort control follows the same scope. This keeps the behavior discoverable on
mobile while remaining compact on tablet and desktop.

The pure matching logic is covered by
`client/lib/suggestion-filtering.spec.ts`. Group sorting and blank-aware
placement identity are covered by `client/lib/suggestion-groups.spec.ts`.
