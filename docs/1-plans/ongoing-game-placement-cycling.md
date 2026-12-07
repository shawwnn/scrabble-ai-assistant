# Add Previous and Next buttons for ongoing-game word placements

**Status** — Implementation on hold. The mobile board layout is the proposed starting point. The desktop layout is open for review.

## Mobile-first interaction

1. Tap **Analyze** and select a word from the current results. The analysis sheet closes and the selected placement appears on the board.
2. When the selected word has multiple placements, show one compact row in the board header, immediately above the grid. For example, **JOINERS · 72 pts** followed by **‹ 2 of 5 ›**. Give the arrows generous tap areas and keep them in the same place as the score changes.
3. Tap either arrow to see the tiles move to the next or previous position while the board stays visible. Update the placement count and score with the board. Wrap in both directions.
4. To switch from **JOINERS** to **REJOINS**, tap **Back to results** and choose **REJOINS** from the cached Analyze results. Use **Expand** there to jump directly to a placement. A table selection updates the same board preview and count.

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
