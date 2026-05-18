---
id: footwork
title: Footwork
tags: [genre, juke, chicago, electronic, dance]
synonyms: [footwork, juke, chicago footwork, ghetto house adjacent, 160]
intent: shape-genre
related: [jersey-club, baltimore-club, breakbeat]
spv: []
---

## What producers mean
Chicago-born dance music, evolved from juke and ghetto house in the mid-2000s. 160 BPM, frenetic chopped vocal samples, syncopated kicks, sparse arrangement designed to soundtrack the rapid footwork dance battles it accompanies. Polyrhythmic, hypnotic, often built around 1-2 vocal samples repeated and re-arranged. Key artists: DJ Rashad (RIP), DJ Spinn, Traxman, RP Boo, Jlin (experimental). Label: Teklife.

## Tempo & feel
- 160 BPM, locked
- 4/4 nominally but the kick patterns are heavily syncopated and polyrhythmic — often grouping in 3s against 4s
- Straight, mechanical, mantra-like
- Minimal arrangement: a loop, often 4-8 bars, with subtle variations

## Defining sonic elements
- Kick patterns: 808-style kicks in syncopated, polyrhythmic patterns — often 3-against-4 or triplet clusters
- Vocal chops: a single vocal phrase chopped into syllables, re-arranged frenetically, pitched-shifted on individual slices. Often a rap or R&B sample.
- Snare/clap: sparse, on the "and of 3" or unexpected positions
- Hi-hats: 1/16 or 1/32 rolls, often skipping beats
- Bass: 808 sub following the kick pattern exactly
- No melody / minimal harmonic content — vocal chops and rhythm carry the track

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 160
- Kick/808: Drum Rack with 808 kick on C1. MIDI pattern syncopated, e.g., 1, 1.75, 2.5, 3, 3.5, 4.5 — or a 3-against-4 pattern (hits every 3 sixteenths). Apply `punchy@drums`. Saturator drive 6.
- Snare/clap: Drum Rack snare on D1, hits on unexpected positions (e.g., 3.5 only). Dry.
- Vocal chops: Simpler in Slice mode with a rap acapella, slice to transients, map to pads E1-B1. Write frenetic 16th-note re-arrangement that loops every 2-4 bars. Apply Pitch (Live's pitch shifter) varied per slice. Apply `chopped@vocals` if defined.
- Bass: Operator pure sine, follows kick pattern exactly with glide on. EQ Eight HP at 30 Hz.
- Hats: Drum Rack closed hat F#1, 1/16 pattern with random skips. Beat Repeat 1/32 occasional.
- Arrangement: loop a 4-8 bar pattern, vary subtly every 16 bars. No traditional buildup/drop.

## When to use
User says "footwork", "juke", "DJ Rashad", "Teklife", "Chicago footwork", "160 BPM dance".

## When NOT to use
If they say "jersey club" — 135 BPM, bed-squeak (use jersey-club.md). If "drum and bass" — 174 BPM with Amen breaks (use drum-and-bass.md).
