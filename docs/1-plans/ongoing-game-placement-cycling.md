# Add Previous and Next buttons for ongoing-game word placements

**Status** — Implementation on hold. Two mobile layouts are open for review. The desktop layout is also provisional.

## Mobile-first interaction

1. Tap **Analyze** and select a word from the current results. The analysis sheet closes and the selected placement appears on the board.
2. When the selected word has multiple placements, show its placement controls immediately above the grid. Keep both arrows visible and in the same position as the score and counter change.
3. Tap either arrow to see the tiles move to the next or previous position while the board stays visible. Update the placement count and score with the board. Wrap in both directions.
4. To switch from **JOINERS** to **REJOINS**, tap **Back to results** and choose **REJOINS** from the cached Analyze results. Use **Expand** there to jump directly to a placement. A table selection updates the same board preview and count.

## Mobile layout options

### Option 1 · Compact row

```text
JOINERS · 72 pts     [‹]  2 of 5  [›]
────────────── Scrabble board ──────────────
```

Use equal-size outlined buttons with high-contrast chevrons and generous tap areas. This is the starting recommendation because it keeps the controls visible while taking one row of board space.

### Option 2 · Dedicated preview section

```text
Preview · JOINERS · 72 pts
[‹ Previous]       2 of 5       [Next ›]
────────────── Scrabble board ──────────────
```

Give the preview a second row when labels and wider buttons are worth the extra height. Keep the styling quiet so the controls are easy to find while the board stays in view.

Both layouts use accessible names of **Previous placement** and **Next placement**. The word stays selected as its placement changes. Use **Back to results** to pick a different word.

## Desktop layout option

Keep the existing results flow. Where both fit comfortably, place a compact **Preview** panel beside the **Last play** summary above the board. Use distinct labels so **Last play · POI · 43 pts** reads as a saved move and **Preview · JOINERS · 72 pts** reads as the current pending placement. The desktop layout can use its available width independently of the mobile row.

## Implementation scope

- Limit **Previous** and **Next** to placements of the selected word. Word selection stays in the existing results table, reached via **Back to results**.
- Enable cycling once valid Analyze results exist for the current board and rack and the player has selected a word with multiple placements. A valid cached result qualifies.
- Reuse the [placement loader and cache](../placement-query-lifecycle.md) behind **Expand** and the existing selection path through [GameAnalysisPanel](../../client/components/game/GameAnalysisPanel.tsx) and the [game's pending-move loader](../../client/pages/Game.tsx). Load placements for the selected word and dictionary on demand so the arrows work with the results sheet closed.
- Keep the selected placement, score, pending board tiles, and rack in sync if loading fails or a move cannot be staged. Clear stale cycling state when the word, dictionary, board, or rack changes.
- Scope the controls to live ongoing games and preserve the standalone Analyzer, replay, scoring rules, and explicit turn submission. When the controls ship, record them in the [mobile board action map](../mobile-board-action-map.md).

## Acceptance

- On a small phone, select **JOINERS** and tap **Next** three times with the board in view throughout. Each tap moves the pending tiles to the expected coordinates and updates the score and count with no scrolling or reopening results.
- **Previous** moves in the other direction and both arrows wrap. Touch and keyboard controls work, and a word with one placement has no arrows.
- The arrows keep **JOINERS** selected even when other words are available. Choose **REJOINS** through **Back to results** and verify the arrows now cycle **REJOINS** placements. Picking a placement via **Expand** updates the same pending preview and counter. The turn is saved only when the player explicitly submits it.
