# Guest Mode Working Plan

Status: brainstorming / temporary plan  
Branch: `guest-mode-plan`

The application already has guest mode: no approved Supabase session means the
visitor is treated as a guest, and the app shell can show the Guest account
state. This plan adds a temporary Practice workspace on top of that existing
guest mode; it does not introduce a second authentication system.

## TL;DR

Guest mode should expose four main navigation destinations:

1. Manual Board
2. Ongoing Games
3. New Practice Game
4. Game History

Ongoing Games and Game History may read real Scrabble annotation data from
Supabase, but guests must not edit, delete, pin, resign, or submit actions to
those real games. Guests may create and manage separate temporary practice
games.

When the owner is logged in, the same app shell should expose the main features
plus an owner-only tools group:

- Manual Board
- Ongoing Games
- New Game
- Game History
- Developer tools: Fixtures, Reference Games, Settings

Use one shared `AppShell`, not separate guest and owner navbars. The shell can
switch its visible groups based on the current access mode and show a small
`Guest Practice Mode` indicator. The 30-minute expiry is an internal inactivity
rule and does not need to appear as a live countdown in the label.

## Current access model

### Guest

- No login required.
- Manual Board is available.
- Real ongoing games are readable.
- Real completed games are readable.
- Real games are read-only.
- Guests can create, edit, and delete temporary practice games.
- Temporary practice games are not part of the owner's persistent game data.
- New Practice Game is available, but it creates only a browser simulation and
  never creates a real Supabase game.
- No access to Fixtures, Reference Games, or Settings as a primary navigation
  item.
- The inactivity clock begins when the visitor enters the guest workspace or
  last interacts with it.
- The session expires after 30 minutes without activity.
- The inactivity clock continues while a tab is inactive.
- Activity in any open tab keeps the shared guest session alive.
- Closing a tab does not end the session; shared browser storage keeps it
  available to another tab or a later tab in the same browser.

### Logged-in owner

- Full access to existing persistent data.
- Can create, edit, analyze, pin, complete, and delete games.
- Can access Fixtures, Reference Games, and Settings.
- Existing Supabase persistence remains unchanged.

## Temporary guest games

Guests can create, edit, and delete temporary games. These games use the same
game shape and rules as real games, but they are browser simulations. They do
not create, edit, or delete rows in the owner's persistent Supabase data.

Temporary Practice data is automatically deleted from browser storage when the
30-minute inactivity session expires. Guests may also delete a Practice Game
manually before expiry. Neither kind of deletion affects real Supabase games.

Use the term **Practice Games** in the interface rather than “Games List” or
“Ongoing Games” for these temporary records. Show Practice Games as a section
or tab inside Ongoing Games, while exposing `New Practice Game` as the guest
creation entry:

```text
Practice Games
  Practice vs Alex — browser simulation

Real games
  Read-only
```

Deleting a temporary guest game may delete only the temporary copy. It must
never call the owner-game deletion path.

The guest creation route should be labeled `New Practice Game`. If the existing
navigation must retain the shorter `New Game` label, add a visible `Practice
only` badge and explanatory text before creation.

Every temporary-game page should include a clear footer or notice on desktop,
tablet, and mobile:

> Practice mode: this game is temporary. Changes are simulated for this guest
> session and are not saved to your account or permanent game history. This
> session expires after 30 minutes of inactivity.

## Recommended implementation shape

Do not reroute every button separately. Put the access decision behind one
shared game boundary:

```ts
type GameScope =
  | { type: "owner"; ownerId: string }
  | { type: "guest"; guestId: string; expiresAt: string }
  | { type: "public" };
```

The existing UI should continue to call shared operations such as:

```text
listGames(scope)
loadGame(scope, id)
createGame(scope, input)
submitAction(scope, id, action)
deleteGame(scope, id)
```

The server or API layer decides whether the request is:

- owner-scoped and persistent;
- guest-scoped and temporary; or
- public read-only.

## Shared routes and navigation

Use the same routes and page components for guests and the owner. Do not create
duplicate guest pages or a second navbar.

```text
/analyzer/manual  → Manual Board
/games            → Ongoing Games
/games/new        → New Practice Game for guests; New Game for the owner
/games/:gameId    → Practice or real game detail, based on the game scope
/history          → Game History
```

The shared page decides its mode from the existing guest/owner state and the
game scope:

```text
Guest + /games/new       → browser-only Practice Game
Owner + /games/new       → persistent Supabase Game
Guest + real game ID     → real game, read-only
Guest + practice ID      → temporary game, editable/deletable locally
Owner + owner game ID    → persistent game, full controls
```

Guest labels should make the mode explicit:

```text
Guest: Manual Board · Ongoing Games · New Practice Game · Game History
Owner: Manual Board · Ongoing Games · New Game · Game History · Owner tools
```

Keeping `/games/new` as one route is fine, but the mode must be enforced by the
data layer. A guest must never accidentally call the owner persistence path.
Practice IDs should also be distinguishable from real game IDs so the app
cannot confuse a browser simulation with a Supabase game.

## Planned implementation locations

No application implementation is created yet. When implementation begins, keep
the changes in these existing areas:

```text
client/lib/guest-practice-store.ts
  Browser-only Practice Games, localStorage, inactivity expiry, and tab sync.

client/lib/game-api.ts
  One mode-aware boundary: owner requests use the existing API; Practice
  requests use the browser Practice store.

client/components/AppShell.tsx
  Shared guest/owner navigation and mode labels.

client/components/GuestModeNotice.tsx
  Reusable Practice/read-only explanation for desktop, tablet, and mobile.

client/pages/GameSetup.tsx
client/pages/OngoingGames.tsx
client/pages/Game.tsx
client/pages/History.tsx
  Reuse the existing pages and switch labels, data source, and capabilities by
  mode. Do not create duplicate guest pages.

server/routes/public-games.ts
  Optional narrow read-only endpoint for the five latest real Supabase games;
  this is separate from Practice storage and must never accept mutations.

client/lib/guest-practice-store.spec.ts
  Focused tests for expiry, cross-tab storage changes, and local deletion.
```

Practice Games should not add a new Supabase migration or a new persistent game
table. The only planned browser data key is
`scrabble-analyzer:guest-practice:v1`.

## Phased implementation and gates

Implement this feature in small, reviewable phases. Do not implement all phases
in one pass.

### Delivery rules

- Maximum line length: 120 characters for source code and Markdown.
- Maximum changed source code: 50 lines per phase.
- The 50-line limit is a ceiling, not a target. Do not compress, combine, or
  obscure code merely to pass the limit.
- Optimize the total feature size across all phases, not only the size of each
  individual commit.
- Reuse existing routes, components, types, and game behavior before creating
  new abstractions.
- Keep code readable and remove unnecessary phase scaffolding during the final
  consolidation pass.
- Keep each phase buildable and testable.
- Documentation and the change report are required for every phase.
- Stop at each gate and request approval before starting the next phase.
- If a phase cannot fit within 50 changed source lines, split it into smaller
  phases instead of exceeding the limit.

### Final consolidation gate

After the feature works end to end, perform one final review of all guest-mode
changes. Remove duplicate helpers, unused abstractions, temporary scaffolding,
and unnecessary files. If the total implementation is larger than needed,
refactor it at this gate while preserving the tested behavior. Report the final
file count and changed-line count; do not treat passing individual phase limits
as proof that the overall design is minimal.

### Phase 0 — Planning gate

No application code.

Confirm the settled behavior: browser-only `localStorage`, full Practice Game
simulation, shared routes and navbar, 30-minute inactivity expiry, cross-tab
sync, successful-login cleanup, and five latest real games.

Gate: the user approves the implementation slice and affected files.

### Phase 1 — Practice session storage

Add only the smallest store foundation: versioned browser storage,
`lastActivityAt`, expiry checking, loading, saving, and clearing.

Gate: a focused test proves data can be saved, refreshed, and cleared after
inactivity without touching Supabase.

### Phase 2 — Cross-tab activity

Add `localStorage` event synchronization and meaningful-activity updates. Do
not change game UI yet.

Gate: two tabs share the same Practice session and one tab's activity prevents
premature expiry in the other.

### Phase 3 — Mode-aware game boundary

Add the smallest routing boundary in `client/lib/game-api.ts`: owner mode keeps
the existing API calls; Practice mode uses the browser store.

Gate: a Practice request cannot call the owner persistence path.

### Phase 4 — Shared UI labels and navigation

Reuse the existing pages and `AppShell`. Add `New Practice Game` for guests,
keep `New Game` for the owner, and add the reusable guest notice.

Gate: the same routes render the correct labels and no duplicate guest pages
exist.

### Phase 5 — Practice creation and list

Connect `/games/new` and `/games` to the Practice store for guests. Keep real
Supabase games read-only and separate from Practice Games.

Gate: guests can create, refresh, open, and manually delete a Practice Game;
real games remain unchanged.

### Phase 6 — Full Practice actions

Add the existing game actions to the Practice adapter in small slices. Each
slice must stay within the 50-line limit and reuse the existing page controls:

1. Load and create state.
2. Rack updates.
3. Play submission and scoring.
4. Pass, exchange, and resign.
5. Delete and expiry cleanup.

Gate after every slice: focused tests pass and the owner path remains unchanged.

### Phase 7 — Real read-only list

Add the narrow public read-only endpoint for the five latest real games per
status. Do not add guest mutation routes.

Gate: guests can read the latest five; no guest request can create, edit, pin,
resign, or delete real Supabase data.

### Phase 8 — Final verification gate

Run the targeted tests, typecheck, and the relevant UI checks. Update the
mobile action map only if board action availability or read-only behavior
changed. Finish with the required file/component/function change report.

Do not proceed to the next phase if a gate fails. Record the failure and the
smallest next fix in the Markdown plan.

## Implementation log

- **Phase 1 complete:** Added the browser Practice-session store with
  `localStorage`, inactivity checks, and clear behavior. Focused test and
  typecheck passed. Commit: `40936f5`.
- **Phase 2 complete:** Added cross-tab subscription handling through the
  browser `storage` event. Two focused tests and typecheck passed. UI, game
  actions, and API routes remain unchanged.
- **Phase 3 complete:** Added and tested the shared owner/Practice/public
  capability model in `client/lib/game-api.ts`. Existing requests and pages
  remain unchanged; no guest mutation can be treated as persistent by the
  capability model.
- **Phase 4a complete:** Reused `AppShell` and existing routes for guest and
  owner navigation. Guests now see `New Practice Game`, guest owner-only
  analyzer links are hidden, and the `/games/new` page title is mode-aware.
- **Phase 4b complete:** Added the reusable `GuestModeNotice` and grouped
  Fixtures, Reference Games, and Settings under owner-only Developer tools.
  Existing game behavior remains unchanged.
- **Phase 5a complete:** Added browser-only Practice Game creation/loading with
  distinct `practice_` IDs, a full initial game shape, and local storage. The
  existing pages and API boundary are not wired to it yet.
- **Phase 5b complete:** Connected the existing New Game route and game-detail
  loader to browser Practice Games for guests. Owner creation/loading continues
  through the existing API; list, delete, and turn actions remain future slices.
- **Phase 5c1 complete:** Routed guest list and delete calls to the browser
  Practice store while leaving owner list/delete calls on the existing API.
  Practice summaries reuse `UserGameSummary`; real guest reads remain Phase 7.
- **Phase 5c2 complete:** Added focused coverage proving a browser Practice
  Game appears in the existing summary list and can be deleted locally.
- **Phase 5c3 complete:** Reused the practice ID boundary to hide the owner
  pin action from Practice Games in the shared Ongoing Games page.
- **Phase 6a complete:** Allowed the existing shared game route to accept
  browser Practice IDs without changing the route or creating a new page.
- **Phase 6b complete:** Routed rack selection for Practice Games to the
  browser store, moving selected bag tiles into the local user rack.
- **Phase 6c complete:** Routed guest play actions through the existing client
  move validator and saved board, score, consumed rack tiles, and turn state
  locally. Replacement drawing remains the next action slice.
- **Phase 6c2 complete:** Added local bag replacement drawing after a Practice
  play and focused coverage for a valid opening move.
- **Phase 6d1 complete:** Added local pass turns, empty-bag four-pass
  completion, and the same confirmation warning used by the shared game page.
- **Phase 6d2 complete:** Added known-rack Practice exchanges with a browser
  shuffle and focused exchange coverage.
- **Phase 6d3 complete:** Added local Practice resignation and focused
  completion coverage; the full action family now stays browser-only.
- **Phase 6d4 complete:** Added Practice endgame settlement, immediate score
  updates for observed opponents, and final-result parity with owner games.
- **Phase 6e complete:** Allowed the shared game page to record observed
  opponent plays locally without exposing or persisting a hidden opponent rack.
- **Phase 7a complete:** Added a read-only public detail handler that reuses
  the existing game loader; the owner-protected game route remains unchanged.
- **Phase 7b complete:** Added a public summary list capped at five games per
  status, with no pin or mutation capability in the response.
- **Phase 7c complete:** Merged public real-game summaries with local Practice
  Games for guests and routed guest real-game detail reads to the public path.
- **Phase 7d complete:** Made public real games read-only in the shared list,
  history, and game pages; Practice Games retain local delete/edit controls.
- **Phase 8a complete:** Clears browser Practice state only after the owner
  session passes server verification; OAuth cancel or rejected login does not.
- **Phase 8b complete:** Starts the guest session on AppShell entry and refreshes
  inactivity activity from meaningful input, focus, and visible-tab return.
- **Phase 8c complete:** Recovers from malformed browser session or Practice
  Game JSON by clearing only the guest storage keys and starting clean.
- **Phase 8 final gate complete:** `pnpm test` passed with 37 files and 243
  tests; typecheck and production build passed; the mobile action map was
  updated and the worktree is clean. Build emitted only existing bundle and
  Browserslist advisories.

## Browser storage versus temporary server storage

This is the main technical tradeoff.

### Browser-only Practice Games

The temporary game lives in the browser. Active state is held in memory and a
snapshot is kept in `localStorage` so refreshes and multiple tabs can recover
and synchronize it.

Advantages:

- No guest game rows are written to Supabase.
- Expiration is simple: clear browser data when `expiresAt` has passed.
- Guest deletion is automatically isolated from real games.

Tradeoffs:

- The browser can clear local storage, although normal tab closing does not.
- The game cannot follow the guest to another device.
- Because the current persisted-game actions are server-backed, the client
  needs a guest game adapter or reducer for create, edit, action, and delete.
  This may be more code than expected.

### Temporary server-side Practice Games

`localStorage` keeps only a guest session ID and expiry. The server stores the
temporary game under that guest scope and rejects it after expiration.

Advantages:

- Reuses the existing server-side game rules and action flow more directly.
- Refresh recovery is stronger.
- The UI can use nearly the same game operations as owner mode.

Tradeoffs:

- Temporary guest data is still technically written somewhere on the server,
  even though it is not permanent owner data.
- It requires an isolated guest store or guest-scoped records.
- Expired records need cleanup.

Important deployment note: do not rely on a process-memory `Map` for production
guest games. Vercel/Netlify server instances can restart or change between
requests. Use browser storage if zero server writes is required, or use a
durable temporary store if exact server behavior is more important.

### Recommendation

The selected direction is browser-only storage using `localStorage`, because
Practice Games must not write real game records to Supabase.

Browser-only storage is the most minimalist operational design: there is no
guest database, no server cleanup job, and no guest-record migration. Browser
lazy cleanup is also the simplest expiration mechanism. It is not necessarily
the smallest code change because the current persisted-game actions are
server-backed and need a browser-side Practice adapter.

### Code-complexity reality check

The shared route and shared navbar are definitely the least-duplicated UI
approach. The complete feature still needs new code in three areas:

1. A mode decision: owner game, real read-only game, or Practice Game.
2. A Practice Game store with local storage, inactivity expiry, and tab sync.
3. A safe action boundary so Practice Game mutations cannot call owner database
   mutations.

Because the current game actions use server-backed APIs, browser-only Practice
Games are not just a label change. They require a browser-side adapter or a
shared client-side game reducer. If exact reuse of the existing server action
flow is more important than zero server writes, a temporary guest-scoped server
store may require less game-logic duplication, although it is technically a
temporary server write.

The selected product behavior is a full simulation: guests can use the same
game actions as the owner, but every change stays inside the browser Practice
store.

To keep implementation small, reuse the existing routes, page components, game
types, action payloads, and visual controls. Add one mode-aware data boundary
that sends owner mode to the existing API and Practice mode to `localStorage`.
Do not create duplicate guest pages, a second game UI, or a second
authentication system.

No application code is being implemented as part of this planning document.

For the current app, this is not an authentication question; it is a choice
between zero server persistence and maximum reuse of the existing server-backed
game engine.

### Real games for guests

Use read-only public game reads, conceptually:

```text
GET /api/public/games?status=ongoing&limit=5
GET /api/public/games?status=completed&limit=5
GET /api/public/games/:id
```

The guest list should fetch only the five latest real games for each status,
ordered by the most recent update. Add pagination or a “load more” flow only if
that later becomes necessary.

Guests should not receive mutation controls or mutation authorization for these
records. The owner has explicitly accepted that guests may view the full game
state, including the annotation data needed to make the experience realistic.

Temporary practice games are the only guest records that can be edited or
deleted.

### Guest session lifetime

For the simplest browser-only implementation, use an in-memory guest store
backed by `localStorage`:

```ts
type GuestSession = {
  id: string;
  startedAt: number;
  lastActivityAt: number;
};
```

`localStorage` survives refreshes, tab closing, and reopening the app in the
same browser. It is also shared across tabs of the same site, which allows the
Practice Games and inactivity timestamp to stay synchronized.

Use the browser `storage` event to notify other tabs when the guest session or
Practice Games change. The active tab should also update its own in-memory copy
immediately after writing.

Expiration must be checked on every guest read or mutation. Calculate
`lastActivityAt + 30 minutes` using `Date.now()`; do not depend on a browser
timer because browser timers pause when a tab sleeps.

Start the inactivity session when the visitor enters the guest workspace or
opens the first guest-only feature. Do not start it merely because someone
opened the landing page. Store `lastActivityAt` and calculate expiry as
`lastActivityAt + 30 minutes`. Any meaningful activity in any open tab updates
that shared timestamp. Closing a tab does not clear the session.

If the guest successfully signs in as the approved owner, clear the in-memory
guest store and `localStorage` only after the server has verified the owner
session. Starting OAuth or opening the sign-in dialog must not clear the guest
data.

## Expired-data cleanup options

### Browser-only cleanup

Use lazy cleanup. Before every guest read or write:

1. Read the guest session.
2. Compare `lastActivityAt + 30 minutes` with `Date.now()`.
3. If expired, clear the guest session and Practice Games storage in every tab.
4. Show the expired-session message.

The expiration should end the temporary Practice workspace, not erase or alter
real Supabase games. Real read-only browsing may remain available as guest
access; the visitor can choose `Start a new practice session` if they want to
continue simulating games.

There is no required visible countdown. Expiration is enforced by the
timestamp check, not by a browser timer.

### Temporary server cleanup

Use both of these when practical:

- Lazy cleanup: reject expired sessions immediately and optionally delete their
  records during the request.
- Scheduled cleanup: periodically delete records where `expires_at` is older
  than the current time.

Lazy cleanup protects behavior. Scheduled cleanup prevents abandoned records
from accumulating.

## Owner sign-in transition

The sign-in dialog or OAuth redirect must not clear Practice Games. Clear them
only after the approved owner session has been verified.

Two possible behaviors are:

1. **Clear after verified sign-in — recommended.** The guest session ends and
   the owner starts with a clean persistent workspace. This is the smallest and
   safest implementation.
2. **Keep as a separate guest archive.** The practice games remain available
   until inactivity expiry, but are never merged into the owner account. This
   avoids data loss but requires extra UI to explain two workspaces.

Use option 1 for the first implementation.

## Minimal storage contract

“Storage contract” only means the small, documented shape of the browser data;
it is not another product decision. Use one versioned key:

```text
scrabble-analyzer:guest-practice:v1
```

Store the guest session metadata and Practice Games under that key. The `v1`
label lets the app discard incompatible old data safely after a future schema
change instead of crashing while trying to read it.

## Guest footer guidance

Use one reusable `GuestModeNotice` component rather than separate desktop,
tablet, and mobile implementations. Its placement can respond to the viewport:

- Desktop: show a compact status label near the top of the content, directly
  below the page title or beside it. This ensures the guest context is visible
  before the user starts working.
- Mobile/tablet: show a compact notice below the game content or directly above
  a fixed mobile action bar. Do not place it underneath a fixed action bar or
  make it cover board controls.

The notice should be in normal document flow wherever possible. It is a status
and explanation, not a navigation control. Navigation belongs in the app shell
or in explicit buttons such as `Back to Practice Games`.

### Practice-game footer

Desktop and tablet can show:

> Guest Practice Mode  
> Changes are temporary, expire after 30 minutes, and will not create, edit, or
> delete your saved games.

Mobile can use a compact single-line version:

> Guest practice · Temporary · Not saved

The mobile footer should have bottom safe-area padding and enough spacing below
it to avoid colliding with browser controls. A small info button can reveal the
full explanation if the one-line version is too narrow.

The desktop top label can use the same info button and full explanation. The
label should say `Guest Practice Mode`, not merely `Guest`, so visitors
understand that their current work is simulated. No live countdown needs to be
shown in the label or footer.

### Real-game footer

When a guest is viewing a real persisted game, use:

> Read-only view · This is saved game data. Guest practice changes cannot alter it.

Use `aria-live="polite"` for the session-expired message when the user returns
to an inactive tab and the stored expiry has passed.

## Navigation proposal

### Guest navigation

```text
Manual Board
Ongoing Games
New Practice Game
Game History
  └─ Practice Games section inside Ongoing Games
----------------
Guest Practice Mode
Sign in
```

### Owner navigation

```text
Manual Board
Ongoing Games
New Game
Game History

Developer tools
  Fixtures
  Reference Games
  Settings
```

The group label can later be renamed to `Owner tools` if the tools are not
strictly developer-only.

## Main concerns to keep visible

1. **Data separation:** A guest mutation must never reach an owner game.
2. **Expiration:** Treat 30 minutes as an enforced rule, not a visible
   countdown.
3. **Refresh and tab behavior:** `localStorage` keeps the session across
   refreshes and tabs, while browser clearing or storage failure can still end
   the session.
4. **Navigation clarity:** Always label temporary practice games and read-only
   real games
   differently.
5. **No duplicate UI:** Keep one `AppShell` and one game UI; vary access scope
   and capabilities instead of building separate guest pages.
6. **Public reads:** Even personal games become publicly accessible if guests
   can read them. This is acceptable only because the owner explicitly accepts
   that tradeoff.
7. **Guest API abuse:** Manual analysis endpoints may need lightweight rate
   limiting if anonymous traffic becomes significant.

## Settled decisions

- [x] Guests can create, edit, and delete temporary practice games.
- [x] Guests can open New Practice Game, but it never creates a real database
  game.
- [x] Temporary practice games are grouped inside the Ongoing Games experience.
- [x] Real ongoing and completed games are readable but read-only to guests.
- [x] Guests may view the full real game state.
- [x] The guest session expires after 30 minutes of inactivity.
- [x] The timer begins when the guest enters the guest workspace.
- [x] Activity in any open tab refreshes the shared inactivity timestamp.
- [x] Use in-memory state backed by `localStorage` for refresh and tab sync.
- [x] Practice Games support the full simulation flow while remaining
  browser-only.
- [x] Clear guest state only after successful owner-session verification.
- [x] Guest real-game lists fetch only the five latest games per status.

## Remaining implementation choices

These are implementation details rather than product questions:

- The exact placement and visual style of the practice-mode footer.
- The small mode-aware data adapter needed to reuse the existing game page and
  action controls without sending Practice mutations to the owner API.

## Additional planning checklist

Before implementation, define these boundaries:

- **Game scope:** how the client identifies real read-only games versus
  temporary Practice Games, including a safe ID or scope marker.
- **Capabilities:** which controls are enabled for real games, Practice Games,
  and owner games; server authorization must match the UI.
- **Storage contract:** the Practice Game shape, storage key, schema version,
  and behavior when browser storage is missing or corrupted. Keep this minimal:
  use the documented `scrabble-analyzer:guest-practice:v1` key and start a new
  session if the stored value is invalid.
- **Tab behavior:** what happens when a Practice Game URL is opened in another
  tab, another browser, or another device. Same-site tabs should synchronize
  through `localStorage`; another browser or device starts a separate guest
  session.
- **Owner transition:** preserve guest data when sign-in starts, then clear it
  only after the approved owner session is successfully verified. Use the
  recommended clear-after-verification behavior.
- **Expired state:** define the message and recovery action after expiration,
  such as `Start a new practice session`.
- **Public reads:** keep real-game GET access read-only and keep every real-game
  mutation owner-protected; guest lists are limited to five latest games per
  status.
- **Testing:** keep it minimalist: add focused automated tests for scope
  isolation, inactivity expiry, cross-tab storage updates, owner sign-in
  cleanup, and the five-game limit. Add UI tests only for the most important
  read-only/temporary labels.
- **Mobile action map:** only update
  `docs/mobile-board-action-map.md` if guest mode changes a board action's
  availability, disabled state, read-only state, nesting, or return path. A
  footer or navigation-label change alone does not require an action-map entry.

## Suggested first milestone

Implement the smallest vertical slice:

1. Reuse the existing guest state from `AuthProvider` and add a separate
   guest-session/practice store; do not rebuild authentication.
2. Update `AppShell` to show the two navigation groups.
3. Add the `Guest Practice Mode` label and 30-minute expiry check.
4. Allow guests to read real ongoing games and history.
5. Make real game details read-only for guests.
6. Add temporary Practice Games inside the Ongoing Games experience.
7. Add the reusable responsive guest footer.

This keeps the first change small while preserving the option to add a
guest-scoped temporary game store later without redesigning the navigation.
