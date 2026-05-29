---
id: chord-progressions-by-genre
title: Chord progressions by genre
tags: [theory, harmony, genre, progression]
synonyms: [pop progression, edm progression, hip-hop chords, jazz changes, common progressions, four chord song]
intent: music-theory
related: [chord-functions, keys-and-modes, voicings-and-inversions]
spv: []
---

## What producers mean
Producers asking for "a pop progression" or "give me jazz chords" want the harmonic vocabulary of a specific genre — the patterns listeners associate with it. These aren't rules, they're tendencies, but tendencies are what make a track read as house, lo-fi, or trap inside two bars.

## In practice

**Pop (major key, vocal-led)**
- I–V–vi–IV (C–G–Am–F) — the "axis" progression. Endless catalog of hits.
- vi–IV–I–V (Am–F–C–G) — same chords, minor-feeling start. Adele "Someone Like You".
- I–vi–IV–V — 50s doo-wop, still used in throwback pop.
- Loop length: 4 or 8 bars, one chord per bar.

**Pop / ballad (minor)**
- i–VI–III–VII (Am–F–C–G) — minor flip of the axis. Default sad-pop.
- i–VII–VI–VII (Am–G–F–G) — Andalusian feel.
- i–v–VI–IV (Am–Em–F–Dm) — emotional, melancholic.

**EDM / house / progressive**
- vi–IV–I–V or i–VI–III–VII in minor — same axis chords, four-on-the-floor underneath.
- ii–IV–I–V — common deep house variant.
- Single static minor 9 chord under a melodic riff — minimal / melodic techno.
- Loop length: 8 bars typical, sometimes 16 for prog house.

**Trap / hip-hop (minor, dark)**
- i–VI–VII (Am–F–G) — three-chord loop, default trap.
- i–v–VI (Am–Em–F) — moody, RnB-trap.
- Two-chord vamps: i–VI or i–VII. Often just a riff over a single minor key center.
- Phrygian flavor (i–bII–i, Am–Bb–Am) for dark / Spanish trap.

**Lo-fi hip-hop**
- ii7–V7–Imaj7–vi7 (Dm7–G7–Cmaj7–Am7) — jazzy turnaround, the lo-fi staple.
- Imaj7–vi7–ii7–V7 — Tin Pan Alley loop dusted with vinyl crackle.
- Modal Dorian vamps: i7–IV7 (Am7–D7) — Dorian groove.

**RnB / neo-soul**
- ii7–V7–Imaj7 with extensions (9ths, 11ths, 13ths).
- Imaj9–IVmaj9 vamps with smooth voicings.
- Chromatic passing chords between diatonic chords — D'Angelo, Robert Glasper voicing logic.

**Jazz**
- ii–V–I and its variants (the foundation).
- I–vi–ii–V — rhythm changes turnaround (Gershwin "I Got Rhythm").
- 12-bar blues with substitutions (tritone subs on the V7).
- Modal: one chord for 8 or 16 bars, melodic movement over static harmony (Miles "So What").

**Rock / indie**
- I–IV–V or I–V–vi–IV — classic.
- I–bVII–IV (C–Bb–F) — Mixolydian rock cadence (The Beatles, Oasis).
- i–bVII–bVI–bVII (Am–G–F–G) — minor rock loop.

**Country**
- I–IV–V with the occasional V/V (secondary dominant).
- I–vi–IV–V — same as pop.

## Aura tools
`writeChordProgression(trackIndex, progression, key?, bars, voicing?)` writes a genre-appropriate, voice-led loop in the chosen key. Pick the `progression` slug that matches the brief: `pop-axis` (I–V–vi–IV) or `pop-minor` for pop, `trap` for two/three-chord minor loops, `lofi` for jazz-flavored ii7–V7–Imaj7–vi7 turnarounds, `edm-minor` for axis-style minor house loops, `neosoul`/`jazz-251`/`minor-251` for extended jazz changes, `rock-mixo`, `andalusian`, `50s`, or `canon`. Call `listChordProgressions()` first if unsure which slug fits. The agent should default to 8-bar length unless told otherwise.

## When to use
Use genre templates as starting points, not destinations. They get the producer to a recognizable vibe in seconds, which makes it easier to then deviate intentionally — change one chord, add a secondary dominant, swap inversions.

## When NOT to use
Don't paste a generic axis progression onto a brief that already has a melodic hook in mind — the existing melody implies its own harmony, and forcing the standard four chords often clashes with the writer's instinct. Capture the melody first, harmonize second.
