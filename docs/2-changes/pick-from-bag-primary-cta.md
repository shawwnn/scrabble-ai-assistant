# Make “Pick from bag” the primary CTA after the center star is tapped

## Purpose

Help a player recover from tapping the center star on a new, empty board. The
player needs to fill their rack before placing a tile, so the existing
**Pick from bag** action becomes visually prominent at that moment.

## Behavior

- When the user taps the empty center star (`row 7`, `column 7`) with fewer
  than seven rack tiles, the button changes from an outline button to the
  primary button style.
- The button receives a subtle ring and shadow and changes its label to
  **Pick your tiles**.
- The emphasis remains until the user opens the bag picker.
- The emphasis resets when the game changes or the user enters historical
  replay mode.
- The behavior only applies to the current user’s rack; opponent and
  replacement-tile flows are unchanged.

## Implementation

The state lives in `client/pages/Game.tsx` as
`highlightPickFromBag`. The center-star check is handled by the existing
`placeTile` function, and the existing `Button` receives a conditional
`variant`, ring, shadow, and label.

This keeps the interaction local to the current game flow without adding a
new component, route, API endpoint, or dependency.
