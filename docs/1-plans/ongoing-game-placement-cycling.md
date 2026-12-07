# Add Previous and Next buttons for ongoing-game word placements

**Status** — On hold. This records the selected design for later implementation.

## Interaction

- Place **Previous** and **Next** beside the selected word in the ongoing game's analysis panel. Show the current placement count and score, for example **JOINERS · 72 pts** with **2 of 5** between the buttons.
- Step through the selected word's placements in the order returned for that word and dictionary. Wrap from the last to the first and from the first to the last.
- Update the pending board tiles, rack, placement count, and displayed score together. Each press replaces the current pending placement through the existing game flow. The player still submits the turn explicitly.
- Show the controls once multiple placements are available. Keep **Expand** available for the existing list and direct selection. Selecting a placement from that list should also update the counter.
- Check that the controls work by touch and keyboard and that the board preview is easy to inspect while cycling on mobile.

## Implementation scope

- Start in [GameAnalysisPanel](../../client/components/game/GameAnalysisPanel.tsx). Use the same [placement loader and cache](../placement-query-lifecycle.md) that power **Expand**. Load on demand for the selected word so cycling works with the list closed.
- Reuse the existing move-selection path and the [game's pending-move loader](../../client/pages/Game.tsx). Keep the selected placement in sync with the board if loading fails or the rack cannot stage a move.
- Clear the cycling state when the selected word, dictionary, or analysis context changes. Keep stale placement results from affecting the current turn.
- Scope the controls to live ongoing games and preserve the standalone Analyzer, replay, scoring rules, and turn submission. When the controls ship, record them in the [mobile board action map](../mobile-board-action-map.md).

## Acceptance

- In a live game with several **JOINERS** placements, both buttons keep **JOINERS** selected and move the pending tiles to the expected positions. The score and placement counter match each position, including after wrapping in either direction.
- Cycling works with **Expand** closed. Opening the existing list and picking a placement updates the same board preview and counter.
- A word with one placement has no cycling controls. Changing analysis context clears the previous word's placements, and browsing never submits a turn.
