# Ongoing-game analysis rack source of truth

## Decision

The Manual Analyzer and Ongoing Games use different rack models:

- Manual Analyzer is a sandbox. Its rack is an editable string because the
  user is constructing a hypothetical position.
- Ongoing Games represent observed physical tiles. Their rack comes from the
  tile bag or the saved user's rack, and each tile keeps an ID for move
  submission.

The Ongoing Game analyzer therefore does not accept typed rack letters. It
derives the analysis rack from the ongoing-game tile state. The visible rack
and temporary pending board tiles are combined because pending tiles have only
moved within the current draft; they have not been submitted or removed from
the rack permanently.

## User experience

If the ongoing rack is empty, analysis is disabled and the user is told to
pick the current rack from the tile bag. This avoids showing analysis results
that cannot be loaded onto the board because they have no physical tile IDs.

Typed rack editing remains available in the Manual Analyzer, including its
result-page reanalysis flow.

## Implementation note

Rack letters used for ongoing analysis are sorted before being passed to the
analyzer. Rack order does not affect legal moves, and sorting prevents a
simple visual reorder of the physical rack from unnecessarily clearing the
analysis results.
