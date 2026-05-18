---
id: harmonic-mixing-camelot
title: Harmonic mixing and the Camelot wheel
tags: [dj-mixing, key, harmonic, camelot]
synonyms: [harmonic mixing, mix in key, camelot wheel, camelot notation, key compatible, mixed in key, key match, 8A 8B, energy boost mix]
intent: dj-mixing
related: [key-tagging-tracks, beatmatching-conventions, eq-swap-mixing]
spv: []
---

## What producers mean
Harmonic mixing is choosing the next track based on key compatibility, not just tempo. The Camelot wheel is the DJ-friendly notation system that maps musical keys to a clock face (1A through 12A for minor keys, 1B through 12B for major keys), where adjacent positions are harmonically compatible. "Mix in key" means picking a follow-up track that's the same Camelot number, ±1 number (up or down a fifth), or A↔B at the same number (relative major/minor).

## How to do it in Live 12 Suite
**Live has no built-in Camelot wheel feature.** It detects key on warped clips (Live 11+) but exposes it as a standard musical key (e.g. "A minor"), not a Camelot number. DJs using Live for harmonic mixing typically pre-analyze their library in **Mixed In Key** (third-party app) and store the Camelot number in the filename, tag, or color.

The manual workflow:

1. **Tag the library** — run tracks through Mixed In Key (or rekordbox's key analysis, or Serato) once. Result: each file has an authoritative key + Camelot code.
2. **Encode it in Live** — there's no key metadata field exposed by Live. Workarounds:
   - **Filename prefix**: `[8A] track-name.wav`. Visible in the browser.
   - **Color code**: 1A red, 2A orange... cycling through colors mapped to Camelot positions. Fast visual scanning.
   - **Folder structure**: organize the library into folders per key. Slower to browse but unambiguous.
3. **Pick the next track** using Camelot rules:
   - Same number, same letter (e.g. 8A → 8A): identical key, safest blend.
   - Same number, opposite letter (8A → 8B): relative major/minor swap, lifts the energy.
   - ±1 number, same letter (8A → 7A or 9A): perfect fifth move, classic energy progression.
   - +2 numbers, same letter (8A → 10A): the "energy boost" jump — DJs use this to inject lift mid-set.
4. Stay within the wheel rules to avoid dissonant key clashes. Two tracks playing in clashing keys during a 16-bar overlap sounds wrong even at matched tempo.

Live's native key detection:
1. Right-click a clip → Show in Browser → the Info pane shows the detected key, if Live successfully analyzed it.
2. The key is read-only from a user-input standpoint; you can't override Live's detection inside the file metadata.
3. Live's algorithm is decent on tonal music but unreliable on heavily layered electronic mixes — Mixed In Key remains more accurate for DJ purposes.

When key tags lie:
- Some tracks change key mid-song (verse minor, chorus major). The Camelot tag reflects only the dominant key. Use ears, not just the wheel, on transitions through key-changing tracks.

Aura tools: `searchKnowledge` for matching by key tag if Aura ingests a tagged library. No native key-mapping MCP tool exists for Camelot — Aura should suggest the manual color/filename workflow when the producer asks "how do I mix in key in Live?".

## When to use
House, techno, trance, melodic bass, anywhere extended blends (16+ bars) of two tracks overlap. Harmonic mixing matters most when keys collide; cut sets in hip-hop or short transitions in DnB are less affected.

## When NOT to use
Cut sets, scratching, mashups where the second track is layered against an a-cappella (key is dictated by the vocal). Don't be religious about the wheel — a great selection sometimes breaks the rules and the energy lift covers the tension.
