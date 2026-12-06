# Deploying Scrabble Analyzer

This is the short, beginner-friendly explanation of how the project works in production.

## The three services

You do not need to run three servers yourself:

* **GitHub** stores the source code and its history.
* **Vercel** hosts the website and runs the small API function.
* **Supabase** stores data that must survive redeployments, such as fixtures and gameplay references.

The live app is [scrabble-analyzer.vercel.app](https://scrabble-analyzer.vercel.app).

## PWA support

The frontend is also an installable Progressive Web App (PWA). Vercel publishes the
PWA assets from `dist/spa` alongside the regular SPA bundle:

* `public/manifest.webmanifest` defines the app name, start URL, theme, and install icons.
* `public/sw.js` registers the service worker that caches the app shell and static assets.
* `public/pwa-192.png` and `public/pwa-512.png` provide the install icons.

After a production deployment, users can install the app from the live HTTPS URL:

* iPhone: open the site in Safari, choose **Share**, then **Add to Home Screen**.
* Android: open the site in Chrome, choose **Install app** or **Add to Home screen**.

PWA updates are delivered when the installed app is opened or refreshed after a new
deployment. The service worker caches the frontend shell; API-backed features still
require a network connection.

## How a request works

1. A visitor opens the Vercel website.
2. The React app calls an `/api/...` endpoint on Vercel.
3. The Vercel API function reads or writes reference data in Supabase.
4. The browser receives the result.

Vercel is the website and API host. Supabase is the durable database. The production API must never rely on writing files inside the Vercel function.

## One-time setup

The Vercel project needs these server-only environment variables in **Production** and **Preview**:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

The browser also needs the public Supabase variables in **Production** and
**Preview**. These are safe to expose through the Vite bundle:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_AUTH_REDIRECT_URL=https://scrabble-analyzer.vercel.app
```

For the owner-only game features, also configure these server-only variables:

```text
OWNER_GOOGLE_EMAIL
OWNER_GOOGLE_USER_ID   # optional after the first approved login
```

After the Vercel rename, update Supabase Auth → URL Configuration so the Site
URL is `https://scrabble-analyzer.vercel.app` and the redirect allow list
contains that URL, `https://scrabble-ai-assistant.vercel.app` (the legacy
redirect alias), and `http://localhost:8080` for local development. The Google
OAuth client callback remains the Supabase callback URL
(`https://<project-ref>.supabase.co/auth/v1/callback`); the Vercel URL belongs
in Supabase's redirect allow list, not in Google's callback list.

When testing a local Vite server from an iPhone or another device, do not use
`http://localhost:8080`: on that device, `localhost` points back to the device
itself. Use the production URL, or open the dev server through the computer's
LAN address and add that exact address to Supabase's redirect allow list.

Do not prefix the server-only variables with `VITE_`. The service-role key
must never be placed in browser code or committed to GitHub.

Create the reference table by running [the migration](../supabase/migrations/20261129_reference_documents.sql) in the Supabase SQL Editor. Then seed the data from a trusted local shell:

```bash
SUPABASE_URL="https://your-project.supabase.co" \
SUPABASE_SERVICE_ROLE_KEY="your-server-only-key" \
pnpm db:seed-references
```

The seed command reads fixture and gameplay JSON from the repository and upserts it into Supabase. It is safe to run again when the files change.

Private annotated-game persistence uses [the game migration](../supabase/migrations/20261202_annotated_games.sql). Apply it after the profile migration before enabling user-game creation. If the project already has the original prototype `games`, `players`, `game_players`, or `turns` tables, apply [the compatibility migration](../supabase/migrations/20261202_annotated_games_compatibility.sql) next; it adds the missing columns and owner policies without deleting captured rows. Apply [the atomic action RPC migration](../supabase/migrations/20261202_annotated_games_action_rpc.sql) afterward; action submission depends on that function to update the game, player rack, and turn history as one guarded transaction. Game APIs are server-protected and scope records to the authenticated owner.
For projects where the compatibility migration was already applied before
20261203, also apply [the legacy FK follow-up migration](../supabase/migrations/20261203_annotated_games_legacy_fk_compatibility.sql) before enabling user-game creation; it neutralizes only the obsolete `games.current_player` default and foreign keys.

## Normal development flow

```bash
pnpm dev
pnpm typecheck
pnpm test
pnpm build
```

When those checks pass:

1. Commit the change on a feature branch.
2. Push the branch to GitHub.
3. Review the Vercel Preview deployment.
4. Merge the verified branch into `main`.
5. Vercel deploys the new `main` revision to production.

## Final smoke test

After a production deployment, check:

* `/analyzer/manual` opens.
* `/analyzer/references` opens.
* `/api/fixtures` returns fixture names.
* `/api/gameplay-references` returns gameplay records.
* A fixture or gameplay edit remains present after a refresh.

## If something fails

* **The page loads but fixtures are empty:** check `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, the migration, and the seed command.
* **The API returns a function error:** inspect the Vercel deployment logs and confirm the API function was bundled from `api/index.ts`.
* **A change is missing from production:** confirm it was merged into `main`; a feature-branch push creates a Preview deployment only.
* **A fixture is not visible in Manual mode:** it must have `"reviewed": true`. Draft fixtures remain available in Fixture Lab.
* **The install option is not visible:** confirm the live site is served over HTTPS, open it in Safari on iPhone or Chrome on Android, and check that `/manifest.webmanifest` and `/sw.js` return successfully. Browsers do not always show an automatic install prompt.

## Definition of done

The project is finished for a release when the documentation is current, checks pass, the verified commit is pushed and merged into `main`, Vercel reports a Ready production deployment, and the live API returns data from Supabase.
