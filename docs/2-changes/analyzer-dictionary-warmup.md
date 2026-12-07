# Analyzer Dictionary Warm-up

Status: implemented 2026-12-07 on `codex/analyzer-dictionary-warmup`

## Purpose

Analyzer-capable board pages now warm the server-side Scrabble dictionaries in
the background after a usable rack is available. The first Analyze action can
therefore reuse a dictionary that has already been read and parsed by the
server instance.

This is a bounded performance phase. It is not a browser download, an offline
dictionary, or a guarantee that a Vercel serverless instance will stay warm.

## What warm-up does

`GET /api/analyzer/warm` calls the existing dictionary loader for the requested
configured dictionaries. The loader reads the complete dictionary file, parses
every word, builds the full trie, and stores it in the existing module-level
cache. The response contains only readiness metadata; dictionary contents are
never sent to the browser.

The endpoint defaults to both configured dictionaries:

```text
/api/analyzer/warm?dictionaries=CSW2024,NWL2023
```

It reports `Server-Timing` so production cold-start and warm-cache behavior can
be measured independently from move generation.

## Client behavior

The shared `useAnalyzerWarmup` hook is enabled only where an Analyze or
Reanalyze action is available:

- ongoing-game analysis when a rack is available;
- Manual Analyzer when rack input is available;
- Analyzer Results when a reanalysis rack is available.

The hook deduplicates repeated warm-up requests for the same dictionary set in
the current page session. Analyze waits for an in-flight warm-up, but a warm-up
failure is ignored and the normal analysis request still runs. This keeps
warm-up best-effort and prevents it from becoming a new single point of
failure.

The board does not wait for warm-up to render. Desktop, tablet, and mobile use
the same API and hook behavior; there is no viewport-specific dictionary copy.

## Cache lifecycle and limitations

The cache is server-side. It is shared by requests handled by the same warm
Node/Vercel function instance, but it can disappear on a cold start, deployment,
instance replacement, or scale-out. A browser refresh may reuse it, but this is
not guaranteed. Closing or force-quitting an iPhone app does not control the
server cache.

The production service worker intentionally excludes `/api/` requests, so this
phase does not claim offline API support or persistent on-device dictionary
storage. Moving the trie into the browser would be a separate architecture
phase with different mobile memory, storage, and bundle-size tradeoffs.

## Verification

Required checks for this phase:

1. Warm-up returns HTTP 200 and `ready: true` for one or both configured dictionaries.
2. Invalid dictionary names return HTTP 400.
3. Missing dictionary files return HTTP 503.
4. Analyze still works when warm-up fails.
5. One warm-up request is shared by repeated renders in the same page session.
6. Ongoing Game, Manual Analyzer, and Results Reanalyze retain their existing
   desktop, tablet, and mobile actions.
7. `Server-Timing` is inspected on a cold and warm production request before
   claiming that dictionary warm-up solved a timeout.

## Out of scope

- Moving dictionary files into the Vite browser bundle.
- Persisting the trie in IndexedDB or Cache Storage.
- Changing dictionary contents or ranking behavior.
- Removing request timeout, retry, or user-facing error handling.
- Guaranteeing server-instance affinity on Vercel.
