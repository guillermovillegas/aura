---
id: jersey-house
title: Jersey house (club-house overlap)
tags: [genre, house, club, electronic, dance]
synonyms: [jersey house, club house, jersey club house, dance hall house]
intent: shape-genre
related: [jersey-club, house, baltimore-club]
spv: []
---

## What producers mean
A hybrid: 4/4 house chassis (120-128 BPM steady kick, hat groove, bass-and-chord arrangement) layered with jersey-club drum DNA — bed-squeak fills, triplet snare rolls, sliced vocal stutters. NOT a fully separate genre in most producer parlance; it's typically described as either "house with jersey-club drum fills" or "jersey club slowed to house tempo". Use this file when the user explicitly says "jersey house" or "club house" — otherwise default to jersey-club.md (135 BPM, full club rhythm) or house.md (clean 4/4).

## Tempo & feel
- 124-128 BPM (when leaning house) or 128-132 (when leaning club)
- 4/4 four-on-the-floor with jersey-club fills every 4 or 8 bars
- The kick is constant quarter-notes (unlike pure jersey-club's bed-squeak pattern)

## Defining sonic elements
- Kick: house-style 4-on-the-floor, punchy
- Fills: jersey-club bed-squeak pattern or triplet snare roll as the transition into every 8 or 16 bars
- Vocal chops: same sliced-rap approach as jersey-club, but sitting over a steadier groove
- Chords: simple house chord stabs (Rhodes, organ, or pluck synth) on the off-beat
- Bass: rolling 8th or 16th sub
- Horns/one-shots: same culture-coded one-shots as jersey-club (air horn, gun cock) but used sparingly

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 128
- Kick: Drum Rack with house kick on C1, pattern fourOnFloor. Apply `punchy@drums`.
- Fills: Every 8 bars, swap last beat to bed-squeak pattern (kick on 4 + 4.5). Beat Repeat 1/16 grid for snare roll into bar 9, 17, etc.
- Vocal chops: Simpler Slice mode on rap acapella, looped over the groove. Apply `chopped@vocals`.
- Bass: Bass device, 16th-note pattern, sidechain Compressor keyed from kick, 6 dB GR.
- Chords: Wavetable or Operator pluck, stabs on off-beats. Hybrid Reverb plate, 1.2s, 25% wet.

## When to use
User says "jersey house", "club house", "house with jersey club fills", "uptempo house with vocal chops".

## When NOT to use
If pure jersey-club bed-squeak throughout — use jersey-club.md. If straight 4/4 house with no club fills — use house.md.
