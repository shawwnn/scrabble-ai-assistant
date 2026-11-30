# Sticky Quick Place on mobile

## What changed

The mobile Quick place control now remains pinned below the app header while the user scrolls the board. After a letter is selected, the alphabet palette collapses into a single-row status bar that reads `Selected A · tap squares to place`.

The palette can be reopened at any time to change the selected letter. Undo and Clear remain available inside the expanded control.

The compact status row keeps the sticky positioning at `top-[5.5rem]`, below the app header. Once expanded, the picker returns to normal document flow so the full alphabet palette does not remain pinned over the board.

## UX decision

The control is sticky rather than hover-triggered. Hover is unavailable or inconsistent on touch devices, while a sticky control keeps the active placement mode visible during board editing. Collapsing after selection keeps the board visible and supports placing the same letter on multiple squares without reopening the picker.

This shared component is used by Manual board, Gameplay review, and Fixture Lab on mobile. Desktop keeps its existing sidebar letter palette.

## Validation

- `pnpm typecheck` — passed.
- `pnpm build` — passed for client and server bundles.
- `pnpm test -- --run` — 70 tests passed and 4 skipped. The existing `server/routes/analyze.test.ts` suite could not bind a local port in the restricted environment (`listen EPERM`); the failure is environmental rather than related to this UI-only change.

## Release checklist

- [x] Commit the UI change and this note on `main`.
- [x] Push `main` to GitHub.
- [x] Confirm the `main` revision is serving from Vercel production.
- [x] Smoke-test `/` and `/analyzer/manual` on production; both returned HTTP 200 and the production bundle matched the verified build output.
- [x] Confirm `/api/fixtures` and `/api/gameplay-references` both returned HTTP 200 with data.

## Release verification

- Pushed revision: `a061716` (`Optimize analyzer results and mobile UX`).
- Production host: [scrabble-ai-assistant.vercel.app](https://scrabble-ai-assistant.vercel.app).
- Verified on 2026-11-30: `/`, `/analyzer/manual`, `/api/fixtures`, and `/api/gameplay-references` each returned HTTP 200.
- The only local validation limitation is the restricted test environment preventing `server/routes/analyze.test.ts` from binding a port (`listen EPERM`).
