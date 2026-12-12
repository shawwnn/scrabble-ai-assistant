# Phase 13 — Settlement Helper

## Status

Implemented and tested locally.

## Behavior

- Rack values use stored tile points and count blanks as zero.
- Unknown opponent racks use the known-user-rack transfer fallback.
- Two known racks use standard out-play/pass-deadlock adjustments.
- Resignation changes no scores and awards the win to the other player.
- The helper returns adjusted scores and a compact final-result record.

## Boundary

No persistence, route, Practice storage, or UI code belongs to this phase.
