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

## What the agent CANNOT do
- Cannot search Splice's online catalog (no API surface).
- Cannot trigger downloads from Splice.
- Cannot read Splice's tags/metadata — only filename/path substring matches via findSample.

## How to surface to user
If a user expects to browse Splice live and ask Aura to grab a specific Splice sample by title, clarify: "I can find samples in your downloaded Splice cache (auto-indexed at startup), but I can't browse Splice's online catalog. Drag what you want into Live first and I'll find it."
