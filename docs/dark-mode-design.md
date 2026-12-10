# Dark mode design

## Status

Implemented on the `main` branch.

## Design direction

Dark mode follows the supplied references: a near-black canvas, quiet charcoal
surfaces, high-contrast white text, and one bright action color. The selected
direction is **Charcoal + Acid Lime + Warm Tile**.

| Role | Value | Use |
| --- | --- | --- |
| Canvas | `#0B0B0B` | App background and page shell |
| Card | `#141414` | Grouped content, panels, and dialogs |
| Muted surface | `#1D1D1D` | Secondary controls and supporting blocks |
| Primary | `#C4FF1A` | Primary actions, active navigation, focus, and selected states |
| Primary text | `#111504` | Text on acid-lime controls |
| Main text | `#F5F5F5` | Headings and essential content |
| Muted text | `#ABABAB` | Metadata, helper text, and secondary content |
| Border | `#2E2E2E` | Quiet structural separation |
| Warm accent | `#FFCF5C` | Secondary highlights and Scrabble-related emphasis |

The token source is [client/global.css](../client/global.css), inside the
`.dark` theme block.

## What changed

- Replaced the previous blue-gray dark palette with the charcoal/lime palette.
- Converted hardcoded light upload, empty-state, status, and result colors to
  theme-aware colors or dark equivalents.
- Changed the board shell and empty board cells to dark surfaces.
- Changed empty rack shells and slots to dark charcoal surfaces with subtle
  dashed borders.
- Kept Scrabble tile faces, letters, scores, borders, and premium squares
  theme-agnostic so game objects remain visually identical in light and dark
  mode.
- Scoped the dark text rules so JSON-loaded tile letters remain black on the
  unchanged warm tile face.
- Unified Settings with `next-themes` using the existing `scrabble-theme`
  storage key.
- Added an early theme bootstrap in [index.html](../index.html) so a saved dark
  preference is applied before React renders.

## What did not change

This correction intentionally did not change the product layout. No changes
were made to:

- Page structure or route structure
- Padding, margins, gaps, or spacing tokens
- Widths, heights, breakpoints, or board sizing
- Border widths or corner radii
- Mobile board/rack nesting or board actions

There are a few border and shadow *color* changes, but their geometry remains
the same. Some files were also formatted by Prettier; those formatting changes
do not alter runtime layout.

## Usage rules

1. Keep the canvas and cards within the three dark surface levels above.
2. Use acid lime sparingly for actions, active states, selected controls, and
   focus rings.
3. Use white for essential text and muted gray for context.
4. Preserve colorful game objects such as tiles and premium squares.
5. Keep tile face colors and tile typography independent from app theme tokens.
6. Prefer semantic theme tokens over new hardcoded light or dark colors for
   app surfaces.

## Verification

The implementation was verified with:

- `pnpm typecheck`
- `pnpm build`
- `pnpm exec vitest --run --testTimeout=15000`
- Local visual checks of Settings, the dashboard, and the manual board in dark
  mode.
