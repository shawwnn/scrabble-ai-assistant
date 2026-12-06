# Scrabble Analyzer Rename Audit

Status: rename applied and externally verified.

Audit date: 2026-12-06 (Asia/Manila)

## Canonical naming

| Purpose | Canonical value |
| --- | --- |
| Display name | `Scrabble Analyzer` |
| New repository/package slug | `scrabble-analyzer` |
| Legacy display name | `Scrabble AI Assistant` |
| Legacy repository slug | `scrabble-ai-assistant` |
| Current local checkout path | `/Users/shawn/dev/scrabble-analyzer` |
| Current GitHub remote | `https://github.com/shawwnn/scrabble-analyzer` |

`AGENTS.md` records this mapping for agents and contributors. The ZIP archive
is intentionally excluded from the rename.

## Local repository state

- Working tree was clean at audit time.
- Current branch: `codex/tile-bag-ongoing-games`.
- Current `HEAD`, `origin/main`, and the current branch's remote tracking ref
  all resolved to `d4589de` during the audit.
- The GitHub repository has been renamed to `shawwnn/scrabble-analyzer`.
- The local `origin` fetch and push URLs now point to
  `https://github.com/shawwnn/scrabble-analyzer`.
- There is no active `code/` directory and no nested
  `scrabble-ai-assistant/` source directory. The stale duplicate-directory
  concern in `docs/3-inspections/analyzer-feature-inspection.md` is historical
  documentation, not a current directory found by the audit.
- The checkout directory itself still uses the legacy slug.

## Baseline validation

These checks were run after adding only the naming guardrail and this audit
document:

- `pnpm typecheck` — passed.
- `pnpm test` — passed: 29 test files and 195 tests.
- `pnpm build` — passed for both the client and server bundles.
- `git diff --check` — passed.

The first sandboxed test attempt could not bind the temporary localhost HTTP
servers used by two suites and reported `listen EPERM`. The same test command
was rerun with the required local-server permission and passed. The build also
reported existing non-blocking warnings about an old Browserslist database,
large client chunks, and npm configuration keys.

## Findings by surface

### Already using the new identity

The following surfaces already use `Scrabble Analyzer` or
`scrabble-analyzer`:

- `index.html` page title and application metadata
- `public/manifest.webmanifest`
- `public/sw.js` cache name and logo asset path
- `client/components/AppShell.tsx`
- `client/components/BrandLockup.tsx`
- `client/components/analyzer/ScrabbleTileLogo.tsx`
- analyzer home copy and branding tests
- current logo, favicon, and PWA asset filenames
- analyzer-focused planning and implementation documents

The brand-lockup layout is governed by `AGENTS.md` and must remain unchanged
while text or metadata is renamed.

### Legacy text that needs a decision or update

The repository contains 14 tracked files with 25 text matches for the legacy
name/slug, excluding dictionary data, deprecated raster assets, and generated
build output:

- `docs/README.MD`
- `docs/API.md`
- `docs/Architecture.md`
- `docs/DEPLOYMENT.md`
- `docs/PRD.md`
- `docs/Roadmap.md`
- `docs/DatabaseSchema.md`
- `docs/FrontendUI.md`
- `docs/BackendStatusBeforeRefactor.md`
- `docs/case-studies/board-aware-scrabble-analysis.md`
- `docs/real-gemini-analyzer.md`
- `docs/2-changes/quick-place-sticky-mobile.md`
- `docs/3-inspections/analyzer-feature-inspection.md`
- `package-lock.json`

There is also a tracked archived file whose filename contains the legacy
display name:

`docs/2-changes/reset-board-and-tile-replenishment/Scrabble AI Assistant.zip`

That archive should not be renamed or rewritten automatically until its role is
confirmed. It may be historical evidence rather than an active project
artifact.

### Package metadata inconsistency

`package.json` currently identifies the package as `fusion-starter`, while:

- `package-lock.json` has the root package name `scrabble-ai-assistant`;
- `pnpm-lock.yaml` is the active lockfile and does not currently expose the
  legacy root name in its header;
- the repository instructions prefer pnpm.

This is not a simple string replacement. Before implementation, decide whether
the package name should become `scrabble-analyzer`, remain `fusion-starter`, or
be treated as private starter metadata. If it changes, regenerate the
appropriate lockfile using the package manager that the repository will
standardize on, and decide whether the unused `package-lock.json` should be
removed or retained.

### Deployment and hosting

- `vercel.json` contains no legacy project slug or hard-coded host.
- `netlify.toml` contains no legacy project slug or hard-coded host.
- Documentation currently names the Vercel host
  `scrabble-ai-assistant.vercel.app` in `docs/README.MD`,
  `docs/DEPLOYMENT.md`, and `docs/2-changes/quick-place-sticky-mobile.md`.
- The repository contains both Vercel and Netlify deployment targets.
- The Vercel project has been renamed from `scrabble-ai-assistant` to
  `scrabble-analyzer`.
- Production commit `212e225` deployed successfully.
- `scrabble-analyzer.vercel.app` is attached to Production and loads the app.
- The legacy `scrabble-ai-assistant.vercel.app` alias now returns a 307
  redirect to `scrabble-analyzer.vercel.app`, preserving existing links.
- Vercel warns that the project-name change affects OpenID Connect token
  claims. This repository does not show a Vercel OIDC federation config, but
  that warning is recorded for follow-up.

### Git and remote

- Remote name: `origin`.
- Fetch and push URL: `https://github.com/shawwnn/scrabble-analyzer`.
- Existing local branch names do not contain the legacy slug.
- Git history naturally contains the old identity; history should not be
  rewritten as part of an ordinary repository rename.
- Updating `origin` is a local metadata change; renaming the GitHub repository
  is an external remote change and must be the final gated operation.

### CI and documentation automation

The local repository contains no `.github/workflows` directory, tracked GitHub
Actions workflow, or documented CI job that detects `docs/case-studies`.

- `docs/case-studies/` contains ordinary tracked Markdown documents.
- `docs/README.MD` links to the board-aware case study as project
  documentation.
- Git history shows normal documentation commits for the case studies, not an
  automated detector.
- `.builder/rules/deploy-app.mdc` documents deployment through connected
  Netlify or Vercel MCP integrations; it is not a CI workflow.

If GitHub Actions or another CI service is enabled in repository settings,
that configuration is external to this checkout and must be checked during the
remote preflight. No local evidence currently identifies a case-study CI job.

## Recommended implementation sequence

### Gate 1 — approve the naming policy

Confirm the display name, slug, package name policy, treatment of historical
documents, archived ZIP, local checkout directory, and deployment hostname.

### Gate 2 — update local source and documentation

Update active documentation, metadata, tests, and package metadata as
approved. Keep historical references only where they explain the migration or
identify an archived artifact, and annotate those exceptions here.

### Gate 3 — validate locally

Run the repository checks:

```text
pnpm typecheck
pnpm test
pnpm build
```

Then search tracked files for unintended legacy references and smoke-test the
development app, PWA metadata, page titles, and responsive brand lockup.

### Gate 4 — remote preflight

Before changing GitHub or hosting:

1. Confirm the intended GitHub repository and organization/team destination.
2. Confirm whether the Vercel project and hostname should also change.
3. Check CI, deployment hooks, badges, bookmarks, webhooks, and collaborator
   instructions for the old URL.
4. Confirm that GitHub's old URL redirect is acceptable for existing links.

### Gate 5 — rename the remote last

The GitHub repository and local `origin` have now been renamed. The remaining
remote work is to verify the Vercel production alias and any external
integration links, followed by a final pull/push/CI/deployment check.

## Decisions and remote findings

The owner approved the following:

1. Team hub means the GitHub repository `shawwnn/scrabble-analyzer`.
2. The local checkout directory should become
   `/Users/shawn/dev/scrabble-analyzer`.
3. `package.json` should use `scrabble-analyzer`.
4. `package-lock.json` should be updated.
5. The Vercel hostname should become `scrabble-analyzer.vercel.app`.
6. The archived ZIP should be ignored.
7. The GitHub destination owner and slug are `shawwnn/scrabble-analyzer`.

The owner initially reported no external consumers, then identified a possible
GitHub Actions/CI relationship. The remote audit found no GitHub Actions
workflows, but did find one Builder.io webhook subscribed to pull-request,
review, issue-comment, and check-run events; it has never been triggered.

Final state: the local checkout folder, GitHub repository, Git remote, Vercel
project, production hostname, package metadata, active documentation, and
agent instructions all use the new identity. The Builder.io webhook remains
installed and was never triggered during this rename; it should be retained
unless the owner later decides to remove that integration.

Until these answers are settled, the safest scope is local documentation and
active-code cleanup only; no GitHub, hosting, database, or destructive archive
operation should occur.
