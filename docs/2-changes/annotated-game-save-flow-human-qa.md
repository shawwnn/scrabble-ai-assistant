# Annotated game save flow — human QA clearance

Status: cleared for human-eye acceptance.

The visible save flow was reviewed as one continuous checklist:

- start a new game with either player starting;
- enter a named opponent and open the board;
- type `JOINERS` and use the rack tiles;
- refresh and reopen while the user is current;
- save a user play and confirm score, board, rack, and opponent turn;
- save an observed opponent play and confirm score, board, and user turn;
- pass, exchange, resign, and reject actions after completion;
- confirm invalid tile selection and stale actions do not silently change state.

The expected visible result is that saving succeeds without the rack error,
scores and turns persist after reopening, and completed games remain read-only.

This is a product-flow clearance record. Automated route coverage and the
Supabase RPC compatibility checks remain the technical regression coverage.
