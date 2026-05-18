---
id: uk-garage
title: UK garage
tags: [genre, garage, electronic, dance, uk]
synonyms: [uk garage, ukg, 2-step, two-step, speed garage, garage]
intent: shape-genre
related: [house, drum-and-bass, dubstep]
spv: []
---

## What producers mean
Late-90s London club music — a syncopated, shuffled cousin of US garage. The "2-step" subset is the defining sound: kick and snare phrased across the bar with a heavy shuffle, off-grid hats, chopped soul/R&B vocals, sub bass. Key artists: MJ Cole, Todd Edwards, Artful Dodger, Wookie, more recently Conducta, Sammy Virji, Interplanetary Criminal.

## Tempo & feel
- 130 BPM, locked
- 4/4 but explicitly NOT four-on-the-floor — kick on 1, snare on 3, with syncopated kicks on the "and" of beats
- Heavy shuffle/swing (58-65%) — this is the genre's identity
- Bouncy, sensual, soulful

## Defining sonic elements
- Kick: deep, syncopated — pattern like 1, 2.5, 3.75 or 1, 1.75, 3, 3.75
- Snare: on beats 2 and 4 in 4-to-the-floor variant, OR on beat 3 only in classic 2-step
- Hats: shuffled 16ths with strong swing, ghost notes between strong hits
- Vocal chops: Todd Edwards-style micro-chopped soul/R&B vocals — granular, stuttered
- Bass: sub bass (sine, occasionally with a reese growl in speed garage), played in syncopated 8ths
- Pads/chords: jazzy 7th/9th chord stabs, Rhodes or organ

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 130
- Kick: Drum Rack with punchy kick on C1, MIDI pattern syncopated (1, 2.75, 3.5). Apply `punchy@drums`.
- Snare: Drum Rack snare on D1, hits on beat 3 only (2-step) or 2 and 4 (4-to-floor garage).
- Hats: closed hat F#1 on 16ths with applyGroove "MPC 16 Swing 62" amount 80 — this swing is the genre.
- Vocal chops: Simpler in Slice mode with soul acapella, slice to 1/16, scatter slices to make Todd Edwards-style micro-cuts. Beat Repeat for stutters.
- Bass: Operator sine + sub, 8th-note syncopated line. Sidechain Compressor keyed from kick, 5 dB GR. For speed garage: add Saturator with drive 15 + Auto Filter resonant LP for the reese.
- Chords: Wavetable Rhodes preset, jazzy stabs on off-beats. Hybrid Reverb plate, 1.5s, 25% wet.

## When to use
User says "uk garage", "ukg", "2-step", "Todd Edwards", "MJ Cole", "Sammy Virji", "shuffled garage".

## When NOT to use
If they say "deep house" — different swing pattern, four-on-the-floor (use deep-house.md). If "dubstep" — same 140 BPM region but half-time and wobble-driven.
