---
id: splice-integration
title: Splice integration
tags: [ableton-library, library, splice, samples]
synonyms: [splice, splice browser, splice samples, sample subscription]
intent: reference-library
related: [user-library, search-strategy, factory-packs]
spv: []
---

## What you should know
Live 12 added a built-in Splice browser pane (Splice is Ableton's sample subscription partner). Users browse Splice's catalog inside Live and drag samples directly into clips/Drum Racks. Downloaded samples land in a local cache, primarily:

- macOS (Live 12 native pane): `~/Library/Caches/SpliceAbletonLive` — the canonical Live 12 Splice cache
- macOS (Splice desktop app, optional): `~/Splice/`, `~/Documents/Splice`, or `~/Music/Splice`
- Windows: `~/Splice/` or wherever the Splice desktop app is configured

## How Aura accesses it (auto-indexed)
Aura cannot drive the in-Live Splice browser via OSC — Live's API doesn't expose that UI. But the local Splice cache is just a directory on disk, and **Aura auto-indexes it at startup**:

1. On boot, Aura calls `detect_sample_libraries` (Rust command), which probes the Splice cache path and the common `~/Splice` variants (Documents/Music). Every path that exists is handed to `index_folders` automatically — no Settings step required.
2. Once indexed, `findSample(query)` searches Splice content alongside User Library samples and any other indexed roots. The user gets unified search across everything they own.
3. Splice's filename conventions are useful — most Splice samples have descriptive names like `trap_kick_punchy_808_C.wav`, `house_clap_dry.wav`. `findSample` substring matching works well against these.
4. Agents do NOT need to ask the user to manually index Splice. If Splice is installed, it's already indexed.

## Practical patterns
- "find me a trap snare from Splice" → `findSample("trap snare", 10)` — Splice cache is in the search corpus automatically.
- If unsure what's indexed, call `listIndexedFolders` first to confirm — it returns parent folders with sample counts and a `sources` label (e.g. `"Splice"`, `"Ableton User Library"`).
- If Splice is NOT installed, `findSample` falls back to User Library + factory pack samples + freesound_search (last resort).
- The agent does NOT need a separate "Splice tool" — `findSample` IS the Splice tool when the cache is present.

## Catalog search via splice_search tool
As of v0.2, Aura ships a `splice_search` agent tool that queries Splice's public catalog (anonymous, no key required) and returns metadata for any sample on the platform — not just the ones the user has already downloaded. This complements `findSample`; it does NOT replace it.

**What it returns:** `{ name, bpm, key, tags, sample_url, provider: 'splice' }` per hit. Sample-page URLs link to `https://splice.com/sounds/sample/<uuid>`.

**What it intentionally does NOT return:** preview audio URLs. Splice exposes presigned S3 audition MP3s on the same endpoint, but those are the paid-product audition tier; re-distributing them via Aura would be ToS-risky. The tool is metadata + link-out only.

**User workflow (the happy path):**
1. Agent calls `splice_search("amapiano log drum")` and surfaces 5-10 hits with name + BPM + key + tags.
2. Agent renders the `sample_url` for each as a clickable checklist in chat.
3. User clicks a link → opens in Live's Splice browser → previews + downloads in Live.
4. The Splice cache filesystem watcher detects the new file within ~1.5s and indexes it.
5. Next `findSample` call (or the agent retrying the same flow) returns the now-local sample with an absolute path → `dropSample` / `loadSampleIntoDrumPad` works as usual.

**When to call it (decision tree position):** step 5, after `findSample` returns nothing even with a broadened query. Before `freesound_search`, because Splice's catalog is far more production-grade for music samples than Freesound's mixed corpus.

**When NOT to call it:** routine sample lookups. `findSample` against the local index is faster, free, and returns samples the user can drop into Live immediately. `splice_search` is the "I don't have this locally yet" escape hatch.

## What the agent CANNOT do
- Cannot trigger downloads from Splice (no auth, no programmatic download).
- Cannot stream preview audio inline — Aura's surface is metadata + link-out only (ToS).
- Cannot read fields like favorited/owned status — requires the user's Splice session cookie, which Aura does not collect.

## How to surface to user
If a user expects to browse Splice live and ask Aura to grab a specific Splice sample by title, clarify: "I can find samples in your downloaded Splice cache (auto-indexed at startup), but I can't browse Splice's online catalog. Drag what you want into Live first and I'll find it."
