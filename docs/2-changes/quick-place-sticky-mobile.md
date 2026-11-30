# Mobile Quick Place

## What changed

The mobile Quick place control stays in normal document flow so it does not cover the board or compete with the mobile keyboard. After a letter is selected, the alphabet palette collapses into a single-row status bar that reads `Selected A · tap squares to place`.

The palette can be reopened at any time to change the selected letter. Undo and Clear remain available inside the expanded control.

The compact status row includes a one-character input so mobile users can tap the field, type a letter with the device keyboard, and then tap board squares. The input is intentionally uncontrolled and clears after each accepted letter to avoid a controlled-input update on every keystroke.

## UX decision

The control is inline rather than sticky. A persistent overlay made the board and nearby inputs harder to use on small screens. Collapsing after selection keeps the board visible and supports placing the same letter on multiple squares without reopening the picker. Repeated typed or keyboard-selected letters remain selected; Clear is the explicit way to remove the selection.

This shared component is used by Manual board, Gameplay review, and Fixture Lab on mobile. Desktop keeps its existing sidebar letter palette.

## Validation

- `pnpm typecheck` — passed.
- `pnpm build` — passed for client and server bundles.
- `pnpm test -- --run` — 77 tests passed across 16 files.
- `git diff --check` — passed.

## Release checklist

- [x] Commit the UI change and this note on `main`.
- [x] Push `main` to GitHub.
- [x] Confirm the `main` revision is serving from Vercel production.
- [x] Smoke-test `/` and `/analyzer/manual` on production.
- [x] Confirm `/api/fixtures` and `/api/gameplay-references` both return HTTP 200 with data.

## Release verification

- Production host: [scrabble-ai-assistant.vercel.app](https://scrabble-ai-assistant.vercel.app).
- Implementation revision: `9aa487a` (`fix: improve mobile quick place input`).
- Verified on 2026-11-30: `/`, `/analyzer/manual`, `/api/fixtures`, and `/api/gameplay-references` each returned HTTP 200 after the `main` push.
