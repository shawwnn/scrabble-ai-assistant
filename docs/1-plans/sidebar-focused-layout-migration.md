# Sidebar Focused Layout Migration Plan

Status: Implemented and ready for release.

## Decision

The application should prioritize the Scrabble board, board position, rack, and
analysis controls. The current sticky top bar adds secondary account and
notification controls to the same visual area as the primary work surface.

The future layout will remove that sticky top bar. Account state and sign-in
actions will live in the existing sidebar footer. The notification control will
be removed until notifications become a real feature. Page-specific headings
may remain inside page content, but the shell will not add another title bar.

The sidebar will not gain the rest of the product navigation in this change.
Adding Games, History, Settings, or other routes to the sidebar requires a
separate request.

## Confirmed product rules

- Board interaction and position editing are the primary focus.
- The sidebar is the secondary-action surface.
- The sticky top bar is removed.
- The notification bell is removed from the interface for now.
- Guest users may see a sign-in option in the sidebar.
- Authenticated users should see the name associated with the account and the
  account email, with a sign-out action.
- The hardcoded `QwithU` identity and `Rating 1,420` are removed.
- Rating is not part of the current annotation workflow.
- Mobile may require opening the sidebar before sign-in or account actions are
  available.
- Existing auth state and auth behavior must be reused; no new endpoint is
  needed.

## Current implementation map

| Concern | Current location | Planned treatment |
| --- | --- | --- |
| Shared shell | `client/components/AppShell.tsx` | Keep as the layout owner; remove the sticky header markup. |
| Sidebar navigation | `client/components/AppShell.tsx` | Keep the current Analyzer links unchanged. |
| Hardcoded identity | `client/components/AppShell.tsx` | Replace with auth-aware account content. |
| Auth state and actions | `client/components/auth/AuthButton.tsx` and `AuthProvider` | Reuse the existing hook and sign-in/sign-out behavior. |
| Notification bell | `client/components/AppShell.tsx` | Remove from the rendered interface and its unused icon import. |
| Page headings | Individual pages and `AnalyzerLayout` | Keep only the headings that help orient the user within the work surface. |
| Mobile drawer | `AppShell` state, menu button, overlay, and close button | Preserve drawer behavior with a compact open-navigation control outside the hidden drawer. |

## Phase 1 — Remove inactive shell chrome

Goal: remove the non-functional notification affordance and prepare the shell
for a single focused work surface.

Planned changes:

- Remove the `Bell` import and notification button from `AppShell`.
- Remove the fixture-only header-right conditional that exists only to hide
  notification/auth controls on `/analyzer/fixtures`.
- Remove the shell-level `title` calculation if it is no longer consumed.
- Leave route behavior, analyzer links, and authentication behavior unchanged.

Verification:

- No notification button appears on any route.
- Fixtures still renders correctly.
- `pnpm typecheck` passes.

Change budget: approximately 20 changed lines.

## Phase 2 — Make the sidebar account area auth-aware

Goal: replace the hardcoded player card with the real account state.

Planned changes:

- Reuse `useAuth` and the existing `AuthButton` behavior.
- Remove the hardcoded `Q` avatar, `QwithU` name, and `Rating 1,420` text.
- Render a compact guest state with `Guest` and `Sign in with Google`.
- Render an authenticated state with the account name, email, and `Sign out`.
- Keep loading and error states visible without adding a second auth system.
- Adjust only the presentation needed for the sidebar width; do not duplicate
  sign-in or sign-out logic.

Verification:

- Guest state is understandable before login.
- Authenticated state uses the existing Supabase session data.
- Sign-in and sign-out still invoke the existing callbacks.
- The account block fits in the desktop sidebar and the mobile drawer.

Change budget: approximately 60 changed lines.

## Phase 3 — Remove the sticky top bar

Goal: eliminate the competing navigation/header region and reclaim vertical
space for the board and annotation workflow.

Planned changes:

- Remove the shell-level `<header>` from `AppShell`.
- Keep the existing sidebar and main content structure.
- Preserve the current desktop sidebar offset so content does not sit beneath
  the fixed sidebar.
- Preserve the game route's wider breakpoint behavior unless the visual check
  shows that it is no longer necessary.
- Do not add a replacement title bar.

Route review:

- Analyzer pages already provide useful page-level headings.
- The game page already owns its gameplay heading and match context.
- Other routed pages must be checked for a small, useful heading before the
  shell title is removed.

Verification:

- Analyzer board starts higher in the viewport.
- The board and position controls remain usable on desktop.
- No route loses essential context or an action previously supplied only by the
  header.

Change budget: approximately 40 changed lines.

## Phase 4 — Preserve mobile access without recreating a top bar

Goal: keep the sidebar usable when it is off-canvas on narrow screens.

Planned changes:

- Keep the existing `mobileOpen` state, drawer transform, overlay, and sidebar
  close button.
- Move the open-navigation action to a compact control in the main content
  shell, visible only while the sidebar is off-canvas.
- Give the control an explicit accessible label such as `Open navigation`.
- Keep the control visually subordinate to the board and page content; it is a
  drawer trigger, not a replacement navigation bar.
- Verify that opening the drawer exposes the auth-aware account block.

Verification:

- At mobile width, the sidebar remains closed by default.
- The drawer can be opened and closed without relying on the removed header.
- Sign-in remains reachable after opening the drawer.
- The board does not gain unnecessary persistent chrome.

Change budget: approximately 50 changed lines.

## Phase 5 — Documentation and acceptance checks

Goal: record the final behavior and verify the focused layout across routes.

Planned changes:

- Add the final layout behavior to the current documentation index if needed.
- Run `pnpm typecheck` and the relevant test suite.
- Run a production build to catch bundling or unused-import regressions.
- Visually check Analyzer Manual, Gameplay, Fixtures, and a game route.
- Check desktop and mobile widths, including drawer open/close behavior.
- Confirm the working tree contains only the intended implementation and doc
  changes.

Acceptance criteria:

- There is no sticky top navigation/header.
- There is no notification bell in the interface.
- The sidebar contains the current navigation and the real account state.
- The hardcoded rating and `QwithU` identity are gone.
- The board and position controls receive the visual priority.
- Mobile users can still reach navigation and sign-in.
- No new server endpoint or duplicate authentication logic is introduced.

## Scope boundary

This plan does not add full product navigation to the sidebar. It also does
not introduce notification storage, notification behavior, real-time matches,
ratings, or new persistence rules. Those are separate product decisions.
