---
id: fm-synthesis-primer
title: FM synthesis primer
tags: [synthesis, theory, fm, primer]
synonyms: [fm, frequency-modulation, phase-modulation, dx7, operator-synthesis, algorithm, ratio]
intent: shape-synthesis
related: [operator, oscillator-fundamentals, subtractive-vs-fm-decision, design-fm-bell]
spv: []
---

## Concept
FM synthesis (frequency modulation, technically phase modulation in most digital implementations) generates harmonics by using one oscillator (the modulator) to vary the pitch of another oscillator (the carrier) at audio rate. The modulator's frequency relative to the carrier (the **ratio**) determines which harmonics appear; the modulator's amplitude (the **modulation index**) determines how many. An **algorithm** is the wiring diagram showing which operators are carriers (heard), which are modulators (felt), and how they stack.

## Why it matters
FM produces harmonic content that subtractive synthesis simply cannot. Inharmonic ratios (1:1.41, 1:3.5) make bells, mallets, and metallic textures; integer ratios (1:2, 1:3) make brass, electric pianos, and bass with bite. The Yamaha DX7 (1983) defined 80s pop with FM electric pianos, basses, and stabs that still permeate modern lo-fi, R&B, and pop. Operator in Live 12 inherits this lineage directly.

## How it sounds
Glassy, struck, metallic, percussive, digital. FM excels at sounds with a clear attack transient and a fast harmonic decay — anything that feels hit, plucked, or rung. It struggles with the "fat warm pad" territory unless heavily layered with reverb and chorus. Modulation index automation (mod wheel → modulator level) gives FM patches a vocal, expressive quality that subtractive synths can only approximate with filter movement.

## How to do it in Live 12
**Operator** is the dedicated FM synth: 4 operators (A, B, C, D), 11 algorithms, sine + harmonic waveforms per operator, per-operator envelopes. Each operator has Coarse (integer ratio) and Fine (cent offset) controls. Modulator level (the "Level" knob on a non-carrier operator) controls the modulation index — this is the brightness knob in disguise.

Algorithm 1: D → C → B → A serial stack (deep, evolving sounds). Algorithm 4: B and D both modulate A (parallel modulators, classic bell). Algorithm 11: all four operators are carriers (organ-like additive behavior).

## Common producer recipes
- **DX-7 electric piano (Rhodes-style)**: Algo 1, A carrier sine ratio 1, B modulator sine ratio 14 with low level (-20 dB) and fast decay (50 ms) — gives the bell-tine attack. C and D off. Amp envelope decay 1.5 s.
- **FM bass with bite**: Algo 5 (A and C carriers in parallel), A sine ratio 1, B sine ratio 1 (harmonic) level -8 dB decay 100 ms — the modulator decay creates the "click" attack. Sub-octave optional on C.
- **Metallic bell**: Algo 4, A carrier sine, B modulator ratio 3.5 (inharmonic), D modulator ratio 11. B level -10 dB decay 400 ms, D level -18 dB decay 200 ms. A decay 3 s.
- **Inharmonic riser**: Algo 1, all ratios non-integer (1, 1.41, 2.76, 4.13), slow LFO on modulator levels, long open release.

## Related concepts
[[oscillator-fundamentals]], [[envelope-fundamentals]], [[subtractive-vs-fm-decision]], [[operator]]
