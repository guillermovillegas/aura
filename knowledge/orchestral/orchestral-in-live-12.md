---
id: orchestral-in-live-12
title: Orchestral writing in Live 12 (stock-device approach)
tags: [orchestral, ableton, live-12, stock-devices, tension, collision]
synonyms: [orchestra in ableton, live 12 orchestra, tension orchestra, collision orchestra, stock device orchestra, no kontakt]
intent: shape-orchestral-production
related: [tension, collision, mockup-and-realism, orchestral-humanization, sample-libraries-orchestra]
spv: []
---

## Why this matters
Many Aura users don't have access to large sample libraries or Kontakt. Live 12 Suite ships with enough stock devices to build credible orchestral mockups for sketches, demos, and stylized cues. The result won't fool a film studio, but it will communicate the cue clearly and (used well) can be its own creative aesthetic.

## Stock devices that approximate orchestral instruments

### Strings
- **Tension** (physical-modeled string) with Bow excitator is the closest stock device to bowed strings. See [[tension]] for parameter starting points. For a string ensemble feel, run 3-4 Tension tracks with slight detuning (+/- 4 cents) and different pan positions.
- **Sampler** with a single string note sample (one from Spitfire LABS or any free source), stretched via Warp Complex Pro across the keyboard

### Woodwinds
- **Operator** for flute approximation — Algorithm 1, single A operator sine wave, slow attack 80 ms, vibrato 5 Hz depth 7 cents; add a low-level breath noise layer (Operator's Noise generator at -22 dB with high-pass at 2 kHz)
- **Tension** with Reed excitator (if loaded) for clarinet/oboe textures

### Brass
- **Wavetable** with saw and square waveforms is a reasonable synth-brass starting point — Filter LP 3 kHz, slight Drive +2 dB, attack 30 ms, release 200 ms
- **Operator** with high modulator levels can produce brassy bite; ratio 1:2 with C operator at high level creates the upper-harmonic richness of brass
- For low brass (Zimmer-style), layer Operator low sine + Wavetable saw + Saturator Analog Clip

### Percussion
- **Drum Rack** with orchestral percussion samples (free sources: BBC SO Discover percussion, Spitfire LABS)
- **Collision** for tuned mallets (marimba, glockenspiel, vibraphone). Mallet excitator, Beam resonator for marimba; Plate or Tube resonator for vibes/glock. Excellent results out of the box.
- **Tension** with Hammer excitator on short decay for hammered percussion approximations

### Harp
- **Tension** Plectrum excitator, Force 0.4, Damping 0.3, Decay 0.8, Body Guitar small, Inharmonicity 5%, Pickup 0.4

### Piano
- **Sampler** with a quality acoustic piano sample (LABS Felt Piano, Spitfire Soft Piano, or any free sample) — DO NOT try to synthesize piano from scratch

## A starting template
1. Track 1 — Tension (Bow) — Strings High
2. Track 2 — Tension (Bow) — Strings Mid
3. Track 3 — Sampler (LABS Cello) — Strings Low
4. Track 4 — Operator (Flute patch as above) — Solo Flute
5. Track 5 — Wavetable saw — Brass Pad
6. Track 6 — Operator (Sine + Wavetable Saw layer) — Sub Brass
7. Track 7 — Drum Rack — Percussion
8. Track 8 — Collision (Mallet/Beam) — Marimba/Glock
9. Track 9 — Sampler — Piano
10. Returns: Hybrid Reverb (convolution hall, 2.4 s decay, 30 ms pre-delay), Drum Buss for percussion glue

## Articulation switching with Live 12 stock
Live 12 added Note Modifiers and per-note expression that help: you can store multiple "patches" on separate tracks and switch between them per note clip rather than per MIDI note. For Tension specifically, automate Excitator parameters or instantiate multiple Tension presets in separate tracks per articulation (sustain, staccato, pizz).

## Key strengths and limits
- **Strong** — atmospheric, hybrid, cinematic, stylized; ambient-into-orchestral pieces; sketches
- **Weak** — pure traditional orchestral realism, fast detailed runs, large ensemble identification

For the latter, a real orchestral library (even a free one — BBC SO Discover, VSCO Community) will outperform stock devices substantially.

## When to invoke
User asks "orchestral with stock devices", "no kontakt", "live 12 orchestra", "free orchestral", "ableton orchestra".
