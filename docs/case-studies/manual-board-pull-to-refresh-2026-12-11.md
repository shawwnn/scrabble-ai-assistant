# Make Manual Board Pull-to-Refresh Reliable on Mobile

## Problem

Pull-to-refresh became a recurring usability problem on the Manual Board. The
first version could respond to a pull from the header, but other touch areas
could behave like ordinary scrolling. A swipe near the preview or an open
drawer could also reach the page behind it, making refresh appear intermittent.

The flow also needed to protect unfinished work. Refreshing with a board, rack,
or JSON draft should not silently discard the user's position. Desktop refresh
was expected to remain unchanged.

## Solution

The recent fix sequence introduced and refined a mobile pull gesture:

- `b1b1e18` added pull-to-refresh to Manual Board.
- `f10a3fd`, `6a6fbb3`, and `d08eeb8` refined header and touchscreen behavior.
- `080e119` scoped the gesture to the board surface, separated it from normal
  scrolling, blocked it while drawers and pickers were open, and preserved the
  existing confirmation before discarding work.

The interaction now shows **Pull to refresh**, **Release to refresh**, and
**Refreshing…** states. Desktop keeps its existing header control.

## Outcome

The latest implementation is more deliberate about where a refresh can begin:
users pull from the top Manual Board surface or preview strip, while upward
swipes continue to scroll the page. Clean positions can reload, and unfinished
positions ask for confirmation first.

This remains a draft case study. The commit history shows meaningful progress,
but the fix has not yet been confirmed as fully successful across the target
touch devices and flows.

## Tradeoff

The gesture requires more touch-specific behavior and must be disabled while a
drawer, picker, warning, or confirmation is open. This adds interaction rules
and testing effort, but reduces the risk of confusing normal scrolling with a
destructive refresh.
