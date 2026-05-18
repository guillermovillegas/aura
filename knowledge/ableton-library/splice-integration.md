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
Live 12 added a built-in Splice browser pane (Splice is Ableton's sample subscription partner). Users browse Splice's catalog inside Live and drag samples directly into clips/Drum Racks. Downloaded samples land in a local folder, typically:

- macOS: `~/Splice/` or `~/Splice/sounds/` (user-configurable in Splice desktop app)
- Windows: `~/Splice/` or wherever the Splice desktop app is configured

## How Aura accesses it
Aura cannot drive the in-Live Splice browser via OSC — Live's API doesn't expose that UI. But the LOCAL Splice samples folder is just a directory on disk, so:

1. **Index the Splice folder via `indexFolders(["/Users/<name>/Splice"])`** at first-run setup (or via Settings). The path is stable per user; ask once.
2. Once indexed, `findSample(query)` searches Splice samples alongside User Library samples. The user gets unified search across everything they own.
3. Splice's filename conventions are useful — most Splice samples have descriptive names like "trap_kick_punchy_808_C.wav", "house_clap_dry.wav". `findSample` substring matching works well against these.

## Practical patterns
- "find me a trap snare from Splice" → `findSample("trap snare", 10)` returns hits including the Splice/ folder.
- If a user has Splice but findSample returns 0 hits, the Splice folder isn't indexed. Tell them: "Run indexFolders with your Splice path (usually ~/Splice) so I can search it."
- If Splice is NOT installed, fallback is User Library samples + factory pack samples + freesound_search (last resort).

## What the agent CANNOT do
- Cannot search Splice's online catalog (no API surface).
- Cannot trigger downloads from Splice.
- Cannot read Splice's tags/metadata — only filename/path substring matches via findSample.

## How to surface to user
If a user expects to browse Splice live and ask Aura to grab a specific Splice sample by title, clarify: "I can find samples in your downloaded Splice folder once it's indexed, but I can't browse Splice's online catalog. Drag what you want into Live first, or share the path."
