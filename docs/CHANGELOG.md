# Changelog

All notable project changes are recorded here. Timestamps use Asia/Manila
(`+08:00`). Once work is committed, the entry should use the actual commit
subject and commit timestamp. Work that is still uncommitted remains under
`Unreleased` until its commit exists.

## Unreleased

### 2026-12-03 19:13:14 +08:00 — `docs: define rack-only responsive UI scope`

- Clarified that the supplied image is a visual reference for the bottom
  seven-tile rack only; the board above it is out of scope.
- Added rack presentation, responsive behavior, accessibility requirements,
  and acceptance states to `docs/PRD.md`.
- Added Phase 4 implementation scope and a mobile/tablet/desktop verification
  matrix to `docs/analyzer-performance-phases.md`.

### 2026-12-03 19:13:14 +08:00 — `docs: add responsive rack implementation plan`

- Defined the iPhone portrait, tablet, and desktop layout targets.
- Defined preservation requirements for normalization, blank tiles, selection,
  reordering, and the existing analyzer payload.
- Defined the focused component, responsive browser, accessibility, and
  regression tests required before the rack work is complete.

### 2026-12-03 19:35:07 +08:00 — `feat: add responsive rack tile presentation`

- Added a shared seven-slot rack row matching the supplied rack-only
  reference: cream tiles, gold borders, shadows, letters, and point values.
- Applied the rack row across analyzer manual, fixture, gameplay-reference,
  and result views for mobile, tablet, and desktop layouts.
- Preserved rack normalization and added keyboard, desktop drag/drop, and
  touch reorder support.
- Added rack contract tests and verified the full suite and production build.

