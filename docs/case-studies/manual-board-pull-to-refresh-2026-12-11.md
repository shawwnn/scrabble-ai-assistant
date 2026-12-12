# Making Manual Board Pull-to-Refresh Reliable on Mobile

Status: complete.

Scope: Manual Board on mobile and tablet. Desktop keeps its existing header
refresh button.

## TL;DR

Manual Board pull-to-refresh looked intermittent because several separate
interaction problems overlapped. The first version was easiest to trigger from
the title, while blank areas and board cells could behave like ordinary page
scrolling. Drawer content was rendered through portals, so a swipe on a drawer
backdrop could sometimes reach the board behind it. After a refresh request,
the PWA could also remain in a local `refreshing` state if the current document
did not immediately remount. That made a second pull appear broken.

The final behavior treats the upper 50% of the mobile Manual Board viewport as
the refresh start area. A pull can begin on the header, preview strip, blank
space, or board cells on touch devices. A normal board tap still selects a
cell. The gesture displays **Pull to refresh**, **Release to refresh**, and
**Refreshing…**, confirms before discarding unfinished work, and automatically
re-arms if the PWA does not complete the reload.

## Problem

The product goal was a manual mobile refresh experience similar to a native
pull gesture, without copying the visual reference. The original implementation
had to satisfy several constraints at once:

- It had to apply only to Manual Board mobile/tablet mode.
- It had to preserve the existing desktop refresh control.
- It had to avoid interfering with board taps, tile selection, scrolling, and
  drawer controls.
- It had to protect board tiles, rack letters, and unfinished JSON drafts.
- It had to work repeatedly inside a CSR PWA, not just on the first gesture.

The difficult part was not drawing the spinner. It was deciding which touch
surface owned a gesture and keeping that ownership consistent across React
state, portaled drawers, browser scrolling, and the service worker reload path.

## What the investigation found

The issue was not one infinite loop in the application. It was a sequence of
narrow fixes exposing the next boundary problem:

1. `b1b1e18` introduced the initial mobile pull gesture.
2. `f10a3fd`, `6a6fbb3`, and `d08eeb8` made header and touchscreen pulls work
   more reliably.
3. Testing showed that pulls from the preview or other non-title areas could
   become ordinary scrolling, while the board action drawer could allow a
   gesture to affect the page behind it.
4. `080e119` scoped the listener to the board surface and separated drawer
   touches from board touches.
5. A later production observation showed that one successful PWA refresh could
   leave the React gesture state locked in `refreshing` when the document did
   not immediately remount.
6. `52ece12` added a recovery path so the gesture re-arms when that happens.
7. Users still had to discover the title as the effective start point, so
   `8690e8d` expanded the start area to the upper half of the viewport and
   allowed coarse-pointer board-cell starts.

The **Keyboard controls** screen was not the refresh solution. Opening it
changed nested drawer state and changed which surfaces were active, which made
the refresh behavior appear to change. The real causes were touch-target
filtering, portal boundaries, and refresh lifecycle state.

## Final implementation

### Mobile-only surface

The page checks the existing compact viewport state and attaches the gesture
only for Manual Board mobile/tablet layouts. The listener is attached to the
nearest page-level `main` element rather than to the whole document. This
keeps the behavior local to Manual Board and leaves other routes unchanged.

### Upper-half start zone

At the beginning of a gesture, the implementation requires:

- one active touch;
- the document scroll position to be at the top;
- the initial finger position to be within the upper 50% of the viewport; and
- no blocking drawer, sheet, picker, warning, or confirmation state.

Normal buttons, links, inputs, and editable controls remain excluded. The
Manual Board header is explicitly allowed, and board cells are allowed when the
device reports a coarse pointer. This makes the gesture discoverable without
turning desktop or fine-pointer board dragging into refresh behavior.

### Direction and movement threshold

The implementation records the initial finger position and compares it with
each move. It ignores small movements, upward movement, and horizontal
movement. Once the gesture is clearly a downward pull, it prevents native
scrolling so the page does not move while the refresh indicator follows the
finger.

Native scrolling is not cancelled at touch start. It is cancelled only after a
downward pull has been recognized. That preserves ordinary taps and upward
scrolling.

### Visual state machine

The refresh indicator is driven by four states:

- **Idle** — no gesture is active.
- **Pulling** — the finger is moving down but has not reached the threshold.
- **Ready** — the release threshold has been reached and the UI shows
  **Release to refresh**.
- **Refreshing** — the release was accepted and the icon spins.

The indicator height follows the pull distance with resistance and is capped at
a maximum height. It collapses when a pull is cancelled and uses a short
transition for reset and refresh states. This gives direct visual feedback
about how far the user has pulled without copying the reference design.

### Release behavior and data protection

If the user releases before the threshold, the gesture resets. If the
threshold is reached:

- an empty position shows **Refreshing…** and reloads;
- a position with board tiles, rack letters, or a JSON draft opens a refresh
  confirmation; and
- **Cancel** preserves the current position while **Refresh app** reloads it.

The existing desktop refresh behavior remains unchanged.

### PWA repeatability

The app is a client-rendered React PWA. Its service worker uses a network-first
navigation request and caches static hashed assets. Normally, a reload remounts
the React tree and resets the gesture state. A standalone PWA can occasionally
keep the current document alive while the reload request is being handled.

The implementation therefore keeps a separate refresh ref and a recovery
timer. It temporarily ignores a second gesture during the reload handoff, but
if the document remains alive, it clears the refreshing state and re-arms the
gesture automatically. This prevents the one-pull-only failure.

### Drawer isolation

Board drawers are portaled outside the main page surface. Because the pull
listener is attached to the Manual Board `main` element, touches originating
inside a drawer or its backdrop do not become board refresh gestures. The
explicit refresh blockers also cover the board picker, tile bag, keyboard
controls, JSON loader, fixture loader, rack editor, analysis surface, warnings,
and confirmation dialog.

## Outcome

The final behavior is discoverable from the upper half of the mobile viewport
instead of requiring the user to know that the title is a special gesture
target. It supports repeated pulls, preserves ordinary board taps, protects
unfinished work, and keeps normal upward scrolling available.

The final implementation was committed and pushed to `origin/main`:

- `52ece12` — re-arm the gesture after a PWA reload that does not remount;
- `8690e8d` — widen the Manual Board mobile pull zone to the upper half of the
  viewport.

The production bundle was checked after deployment and served the updated
Manual Board implementation.

## Trade-offs

The broader touch zone intentionally gives up some gesture ambiguity. On a
coarse-pointer device, a downward drag that begins on the upper half of a
board can become a refresh pull. A normal tap remains a board selection, and
fine-pointer board dragging is protected.

Other trade-offs are deliberate:

- Pull-to-refresh works only when the page is at the top, so lower-page
  scrolling is not interrupted.
- Drawers and dialogs take priority over refresh, so the user must dismiss
  them before pulling the board.
- Refreshing a populated position requires confirmation, adding one step but
  preventing accidental data loss.
- The interaction uses custom touch handling and therefore needs device-level
  testing across iOS and Android browser/PWA variants.

## Verification

The following repository checks passed after the final change:

- `pnpm typecheck`
- `pnpm build:client`
- `pnpm test`
- `git diff --check`

The full test run passed with 38 test files and 245 tests. Touch behavior was
also checked with mobile touch emulation, including short pulls, threshold
crossing, cancellation, drawer isolation, confirmation, reload, and repeated
refresh behavior.

Native iOS and Android device behavior remains a useful final spot check,
especially for standalone-PWA reload timing and browser-specific touch
handling.

## Related documentation

- [Manual Board mobile refresh execution](../2-changes/manual-board-mobile-refresh.md)
- [Mobile board action map](../mobile-board-action-map.md)
- [Manual Board mobile audit](../manual-board-mobile-audit.md)
- [AnalyzerManual.tsx implementation](../../client/pages/AnalyzerManual.tsx)
