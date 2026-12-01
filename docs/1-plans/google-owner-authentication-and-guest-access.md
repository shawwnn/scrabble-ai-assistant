# Google Owner Authentication and Guest Access

Status: Phase 1, Phase 2, and Phase 3 implemented; production owner and rejection paths verified

Last updated: 2026-12-01

## Decision

Add Google authentication for one approved owner account, while preserving the
current guest-accessible MVP.

The owner account is the Google account belonging to Shangel. The application
must not identify the owner from a display name such as `shangel.lapuz`.
Identity must come from Google through Supabase Auth and be represented by the
stable Supabase user ID.

This is an additive change to the existing flow. It does not turn the current
analyzer or game experience into a login-only application.

## Current repository state

The current repository has:

- Supabase client session handling and Google sign-in in the app shell.
- Server bearer-token validation and an owner-only `/api/auth/session` route.
- Owner profile mapping code keyed by the stable Supabase Auth user ID.
- The Supabase profile table migration applied in the project.
- Existing guest-accessible game and analyzer views.

The current feature set should continue to work without login while this plan
is implemented in small, independently verifiable phases.

## Current game persistence boundary

The games currently visible in the application are existing code-based/static
game views. There is currently no account-backed Save button or game
persistence workflow in scope.

Some review workflows already have Save actions for fixture or turn-correction
data. Those existing writes are separate from saving a game to the approved
owner's account.

Creating or authenticating the approved Google account does not automatically
save a game. The authentication work only establishes the owner identity and
profile foundation needed if Save or Edit is planned later.

Save, Edit, and account-backed game persistence remain separate future work.

## Progress checklist

- [x] Documented guest versus approved-owner behavior.
- [x] Added client Supabase session handling and Google sign-in UI.
- [x] Added server bearer-token validation and owner allowlist checks.
- [x] Added owner profile mapping keyed by Supabase `auth.users.id`.
- [x] Configured Google Cloud OAuth consent, web client, callback, and one test user.
- [x] Enabled Google provider in the Scrabble Supabase project.
- [x] Apply `supabase/migrations/20261201_owner_profiles.sql` in Supabase.
- [x] Add the local Supabase URL, publishable client key, and owner email.
- [x] Add `SUPABASE_SERVICE_ROLE_KEY` to the local and deployment environments.
- [x] Configure the production Vercel variables and redeploy.
- [x] Verify approved-owner sign-in and session persistence after refresh locally and in production.
- [x] Verify that a different Google account is rejected in production.
- [ ] Plan and implement a future protected capability such as Save or Edit.

## Product rules

### Guests

Guests can use all currently shipped features, including the analyzer, manual
board work, fixture workflows, gameplay review, and current game interactions.

Guest access should not require a Google account.

Guest state may remain temporary or local until a persistence policy is
implemented. A guest must not be silently converted into the owner account.

### Approved owner

The approved Shangel Google account can use every guest feature and will be
eligible for future account-only capabilities such as:

- Saving work to the account.
- Editing persisted work.
- Cross-device history or synchronization.
- Account-specific settings or ownership.

Those capabilities are future work. They are not to be added as part of the
authentication foundation unless explicitly requested.

### Other Google accounts

Other Google accounts must not become application users.

Google may still show another account in its account chooser because that
chooser belongs to Google. After the OAuth callback, the application must
reject any account that is not the approved owner.

For a rejected account:

1. Do not create an application profile, player, or game ownership record.
2. Do not issue an application session to the rejected account.
3. Sign the user out of the application session if one was created locally.
4. Show a clear message that this application is restricted to the owner.

## Identity and authorization model

```text
Google account
      |
      v
Supabase Auth user ID
      |
      v
Approved owner check
      |
      +--> owner capabilities
      |
      +--> otherwise: denied
```

The exact verified Google email is supplied through the server-only
`OWNER_GOOGLE_EMAIL` configuration value during bootstrap. After the first
approved login, the stable Supabase user ID can be pinned with
`OWNER_GOOGLE_USER_ID`; when that value is present, it becomes the owner check
used by the server.

The durable identity is the Supabase Auth user ID, not the email address and
not the visible profile name. Email can change; the provider subject/user ID is
the stronger identity key.

The server must be authoritative. Hiding a button in React is useful for user
experience, but it is not an authorization control.

## Access matrix

| Capability | Guest | Approved Shangel | Other Google account |
| --- | --- | --- | --- |
| Open the app | Yes | Yes | Yes, until rejected by OAuth callback |
| Use current analyzer features | Yes | Yes | No application session required |
| Use current board/game interactions | Yes | Yes | No application session required |
| Sign in | No login needed | Yes | Rejected |
| Save future account data | No | Yes | No |
| Edit future account data | No | Yes | No |
| Access owner history/sync | No | Yes | No |

The “other Google account” row means that the account is not granted an
application session. It does not mean the app can prevent Google from showing
that account in its own chooser.

## Route and middleware policy

The planned Express policy has two layers:

### Optional authentication

Current public routes may accept either:

- No `Authorization` header, treated as a guest.
- A valid Supabase access token for the approved owner.

This preserves the current feature behavior.

### Owner-required authentication

Future account-only routes must require:

1. A valid Supabase access token.
2. A verified Supabase user.
3. The approved owner identity.

The API must return an authentication/authorization error before performing a
database write when those conditions are not met.

The API must derive the owner identity from the validated token. It must not
trust a client-submitted `userId`, email, display name, or player ID as proof
of ownership.

## Persistence direction

No existing game table should be rewritten in the authentication foundation
phase.

When account persistence is implemented, use a narrow migration:

- Add an owner/profile record keyed by `auth.users.id`.
- Add an owner user ID to persisted game/work records that need ownership.
- Keep guest records nullable, temporary, or explicitly marked as guest.
- Add database policies or server-side ownership checks before exposing saved
  records.

The current service-role Supabase client bypasses Row Level Security. Therefore
the Express server must validate the caller before using that client for any
owner-scoped operation. RLS can be added as defense in depth when the ownership
schema is introduced.

## Implementation phases

Each coding phase should target approximately 200 changed lines or fewer,
excluding generated lockfile changes and SQL formatting. Each phase should
leave the app buildable and testable.

### Phase 0 — Plan and configuration decision

Code budget: 0 lines

Deliverables:

- This document is approved as the source of truth.
- The exact verified Google email is identified privately before configuration.
- Local and production callback URLs are listed.
- No application behavior changes.

### Phase 1 — Client Supabase Auth foundation

Code budget: approximately 200 lines

Scope:

- Add a browser-safe Supabase client using public `VITE_` configuration.
- Add session loading and auth state subscription.
- Add “Continue with Google,” “Sign out,” and a small account display.
- Request Google account selection when starting OAuth.
- Keep all existing routes usable while logged out.

Not in scope:

- Save/edit features.
- Database ownership changes.
- Route-wide login redirects.

### Phase 2 — Server owner allowlist and token middleware

Code budget: approximately 200 lines

Scope:

- Read and validate the bearer token on the server.
- Add optional-auth context for current public routes.
- Add an owner-required guard for future protected routes.
- Reject non-approved Google identities.
- Add unit tests for missing, invalid, approved, and rejected identities.

The server must fail closed if the owner configuration is missing or invalid.

### Phase 3 — Identity/profile mapping

Code budget: approximately 200 lines plus a small migration

Scope:

- Add the minimal profile/owner mapping keyed by Supabase Auth user ID.
- Replace hardcoded authenticated presentation identity with session data.
- Preserve guest presentation when there is no session.
- Do not change current feature availability.

### Phase 4 — Future protected capability (not current scope)

Code budget: approximately 200 lines per capability

When a future Save or Edit feature is explicitly planned, implement one
capability at a time, for example:

1. Save.
2. Edit.
3. History/sync.

Each capability must have:

- A server-side owner guard.
- A guest-safe UI state.
- A test proving guests cannot mutate owner data.
- A test proving the approved owner can perform the action.

### Phase 5 — Production verification

Code budget: 0–100 lines of tests/configuration

Acceptance checks:

- Logged-out users can use current features.
- The approved Google account can sign in and remains signed in after refresh.
- The UI shows the verified signed-in account.
- A different Google account is rejected and receives no app session.
- Future protected endpoints return unauthorized/forbidden responses for guests.
- The owner can use each implemented protected capability.
- No client-supplied identity field can bypass the server guard.

## Merge versus overwrite

This plan merges with the existing flow:

- Existing guest access is retained.
- Existing analyzer and board behavior is retained.
- Supabase remains the persistence provider.
- The future JWT/authentication placeholder becomes a Supabase Auth plan.

Only these assumptions must eventually be replaced when protected features are
implemented:

- Hardcoded authenticated-looking display names such as `QwithU`.
- Any future database write that assumes an anonymous caller is the owner.
- Any client-only permission check.

No current feature should be removed or made login-only as part of the auth
foundation.

## Explicit non-goals

- Multi-user registration.
- Social login providers other than Google.
- Public user profiles.
- Sharing or collaboration.
- Password login.
- Implementing save/edit before those capabilities are separately planned.

