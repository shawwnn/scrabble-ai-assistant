# Phase 14 — Results Persistence

## Status

Database migration prepared as sub-phase 03a.

## Storage

- `games.final_result` stores the compact terminal result.
- The action RPC writes the result and player scores atomically.
- Ongoing actions pass a null result and retain existing score behavior.
- Terminal settlement includes both player IDs and adjusted scores.

## Boundary

The migration is additive. It does not remove existing games or turn history.
The server/API contract is the next sub-phase.
