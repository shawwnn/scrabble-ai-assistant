# Simplify Scrabble Analyzer for Mobile Users

A mobile audit revealed that opening a seven-tile game flow took **23 taps**, including 14 individual tile picks. In Manual Board, the main **Analyze** action was below the fold, while results required horizontal scrolling.

I redesigned the mobile flow around the user’s next action:

- Reduced the default flow to **six button taps and two text entries**
- Kept the board, rack, and primary action visible together
- Replaced wide result tables with compact, decision-friendly rows
- Added clearer recovery and return paths

The desktop experience remained unchanged.

The biggest lesson was simple: measuring taps, scrolling, and handoffs exposed friction that was easy to miss during development. A feature can work correctly and still ask too much from the user.

## Problem

The mobile flow required too many taps and scrolling. Important actions were sometimes below the visible screen.

## Solution

Simplified the mobile experience by keeping the board, rack, and main action visible together. Results were redesigned into compact rows with clearer actions and recovery paths.

## Outcome

The default flow dropped to **six button taps and two text entries**. Users can reach analysis and understand results faster, while the desktop experience remains unchanged.

## Trade-off

The mobile interface now has its own layout and state-specific actions, requiring additional design and testing. This added implementation effort while preserving the established desktop workflow.
