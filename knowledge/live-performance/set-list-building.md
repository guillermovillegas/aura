---
id: set-list-building
title: Set list building — Live Sets vs Live Packs for performance
tags: [live-performance, set-list, organization, packs]
synonyms: [build a set list, performance set, live set vs live pack, .als, .alp, song folder, song template, set list workflow, gig prep]
intent: live-performance
related: [scene-launching-conventions, push-3-workflow, midi-mapping-live-use]
spv: []
---

## What producers mean
A "set list" in Live can mean two different things: a single large **Live Set** (`.als`) where every song is a horizontal section in Session View, or multiple Live Sets loaded back-to-back as a gig. A **Live Pack** (`.alp`) is something different — a portable bundle of samples and presets, not a performance set. Producers conflate these often. Building a set list is the prep work of deciding which structure fits your gig.

## How to do it in Live 12 Suite
Two structural choices:

### Single-Set approach (one .als, all songs as scene blocks)
1. Open one Live Set. Each song occupies a horizontal block of scenes (e.g. Song A = scenes 1–8, Song B = scenes 9–16).
2. Add a divider scene with a unique color between songs (named `--- SONG B ---`) so it's visually obvious where one song ends.
3. **Pros**: instant transitions between songs, shared FX racks and return tracks, one tempo timeline (or per-scene tempo changes), keep state across songs (filter sweep that carries over).
4. **Cons**: CPU load — every track from every song lives in one Set. Plugin instances multiply. Large Sets get slow to load and risky to crash.

### Multi-Set approach (one .als per song, swap between them)
1. Each song is its own Live Set, opened on demand. Between songs you load the next Set (Cmd+O or via a setlist-manager tool).
2. **Pros**: each song's CPU footprint is contained. Easier to develop one song without affecting others. Lighter to load.
3. **Cons**: loading time between songs (5–30 seconds depending on Set size). Tempo and audio engine restart between songs — there's a brief silence.
4. **Mitigation**: use **Hot-Swap** patterns or third-party tools like Set List Manager (Max for Live) to preload the next Set in a background process.

### Live Packs are not set lists
A `.alp` is a packaged folder of samples + presets, like a sound library. It's how Ableton distributes instruments (e.g. Drum Booth Pack). You don't perform from a Pack — you import it into a Set and perform from the Set. The confusion comes from the name.

### Scene-locator workflow for set list navigation
1. Within each song block, name scenes with the song title prefix: `[SONG A] INTRO`, `[SONG A] VERSE 1`, `[SONG A] DROP`.
2. Use **Locators** in Arrangement View (if performing from Arrangement) — Cmd+L drops a locator at the playhead. Locators show in the bar ruler and let you jump.
3. In Session View, scenes function as locators — the next-scene queue indicator shows where you're heading.
4. Pre-assign hotkeys or controller pads to "jump to song B" so you can recover from mistakes.

Template recommendation:
1. Build a **Performance Template** Live Set with: master FX rack with mapped macros, return tracks for verb + delay + filter throw, locked tempo, MIDI mappings pre-saved. Save as default Set.
2. Each new song starts from this template so muscle memory and mappings carry over.

Aura tools: file management lives outside the Live API — Aura can suggest the structure and naming conventions, then `launchScene`, `setTempo`, and `renameScene` for in-Set adjustments.

## When to use
Any time the producer is preparing for a gig, livestream, or anything more than a one-off song play. Multi-Set is right for headline tours; Single-Set is right for tight 30-minute club slots.

## When NOT to use
Studio-only work — no need for performance structure. Don't build a single mega-Set for a 90-minute set if your machine is borderline on CPU; the crash risk on stage isn't worth the seamless transition.
