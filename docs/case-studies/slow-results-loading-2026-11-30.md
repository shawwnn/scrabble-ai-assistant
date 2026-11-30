# Reducing Slow Scrabble Results Loading

## Problem

Users waited 5–10 seconds while the analyzer loaded and displayed thousands of move options. One problematic result returned approximately **21 MB of JSON and 29,000 rows**, creating heavy download, sorting, and rendering work—especially on mobile. Selecting a move also reopened the large results drawer instead of returning attention to the board.

## Solution

- Limited the initial response to the strongest moves.
- Preserved a small, bounded amount of hook coverage.
- Improved sorting and reduced unnecessary screen updates.
- Made selecting a move return focus to the board.
- Used desktop and tablet layouts that do not depend on the mobile drawer.
- Kept an option to load more results when needed.

## Outcome

The problematic result was reduced from approximately **21 MB of JSON and 29,000 rows** to **281 KB and 350 rows**. The changes were tested, pushed to `main`, deployed to Vercel, and verified in production.

## Tradeoff

Users no longer see every possible move immediately. They still receive the strongest options, bounded hook coverage, and a way to load more results when needed. This keeps the common workflow fast while preserving access to additional suggestions.
