---
id: humanization
title: MIDI humanization
tags: [midi, groove, humanization, feel]
synonyms: [humanize, randomize velocity, random timing, loosen the grid, played feel, live feel, anti-quantize, breathe, less robotic]
intent: midi-feel
related: [swing-microtiming, velocity-layering, quantize-and-feel]
spv: []
---

## What producers mean
Humanization is the process of nudging perfectly quantized MIDI off the grid in small, random amounts so the result feels played rather than programmed. The three knobs are **velocity** (loudness variation per note), **timing** (microscopic forward/back placement), and **length** (varying note duration). A robot plays every hat at velocity 100 exactly on the 16th-grid; a human varies velocity ±20, timing ±5 ms, and length ±10%. Producers humanize anything that's supposed to sound performed — drum loops, basslines, arpeggios, piano parts — and leave rigid quantization on parts that are supposed to sound machine-tight (techno hats, trap hi-hats, modern pop snares).

## How to do it in Live 12 stock
- **Velocity randomization** on a MIDI clip:
  - Select all notes in the clip, open the **Note Velocity** lane at the bottom.
  - Use **MIDI Transform → Randomize** (Live 12) — set **Velocity Range** ±15 to ±25. Apply.
  - Or place a **Velocity** MIDI effect device on the track, set **Random** 10–30%. This randomizes at playback time without altering the clip.
- **Timing humanization**:
  - **MIDI Transform → Time Warp / Humanize** with **Time** randomization 5–15 ms. Live 12 also has **Strum** and **Time Span** transforms for more controlled timing moves.
  - Manual nudge — select a note and press Shift+Arrow to nudge by grid; hold Cmd/Ctrl+Arrow for finer.
  - Use **writeMidiNotes** with explicit per-note time offsets if humanizing programmatically.
- **Note length variation**:
  - Select all, **MIDI Transform → Length** with Random 5–15%. Notes get slightly shorter/longer, mimicking finger release variation.
- **Per-instrument humanization recipes**:
  - **Drum hats**: velocity ±15, accent every 4th note +10, timing ±3 ms. Strong-beat hats should consistently be louder than off-beat hats — humans don't randomize accent placement, only intensity within an accent pattern.
  - **Bassline**: velocity ±10, timing ±5 ms, length ±10%. Keep root notes on accented beats louder.
  - **Piano / Rhodes**: velocity ±20, timing ±8 ms. Chord notes should not all be identical velocity — that's a synth, not a piano. Use **Velocity Random** + **Velocity Chance** in MIDI Transform to vary by note position.
  - **Arpeggio**: velocity contour (high-low-high-low pattern) + random ±10. A flat-velocity arp sounds plastic.
- Apply **Live's Groove Pool** swing grooves on top of humanization to add a consistent rhythmic feel layered over the random variation.
- Don't over-humanize — ±30 ms timing destroys the groove and starts to sound drunk. Stay within ±10 ms for most parts.

## When to use
Any MIDI part that's meant to sound played — drums, bass, keys, guitars, arpeggios in genres that prize human feel (hip-hop, R&B, indie, jazz, neo-soul, lo-fi, organic pop).

## When NOT to use
Skip on techno hi-hats, trap rolls, modern pop snare, drill drums, and any rhythm where the aesthetic is machine-perfect timing. Humanizing these makes them sound amateur, not authentic.
