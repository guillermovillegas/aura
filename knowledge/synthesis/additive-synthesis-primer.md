---
id: additive-synthesis-primer
title: Additive synthesis primer
tags: [synthesis, theory, additive, primer]
synonyms: [additive, harmonic-stack, partials, fourier, organ-synthesis, drawbars]
intent: shape-synthesis
related: [oscillator-fundamentals, fm-synthesis-primer, wavetable-synthesis-primer]
spv: []
---

## Concept
Additive synthesis builds a complex sound by summing many sine waves (called partials or harmonics), each with its own frequency, amplitude, and (optionally) envelope. This is the Fourier-theorem inverse of subtractive synthesis: instead of carving harmonics out of a rich waveform, you place each harmonic individually. A pure additive engine might give you 64, 128, or 256 partials, each independently controllable.

## Why it matters
Additive is the most flexible synthesis paradigm in theory — any periodic sound can be reproduced if you have enough partials. In practice it is CPU-expensive and tedious to program, so it has remained niche. But the concept is everywhere: a Hammond organ's drawbars are 9-partial additive synthesis; the harmonic editors in Razor, Loom, and Harmor are additive; even the Operator algorithm 11 (all four operators as carriers) is mini-additive.

## How it sounds
Organ-like when the partials are static and integer-related (1, 2, 3, 4 × fundamental). Bell-like when partials are spaced non-integer. Vocal/formant-like when partials cluster around formant frequencies. Additive sounds can be unnaturally "clean" — every harmonic placed deliberately — and tend to lack the chaotic noise that makes a real instrument breathe.

## How to do it in Live 12
Live has no dedicated additive synth. Workarounds:
- **Operator** Algo 11 with all 4 operators as carriers gives you 4-partial additive (useful for organ-like timbres).
- **Electric** instrument simulates a Wurlitzer/Rhodes via additive-like tine modeling.
- **Wavetable** with a custom .wav containing a specific harmonic stack — render the additive sound elsewhere (e.g., free additive synth, or hand-built in any DAW summing sines) and import as a wavetable.
- For Hammond organs, **Sampler** with multisampled Hammond drawbar settings is more practical than synthesizing from scratch.

## Common producer recipes
- **Hammond organ stab**: Operator Algo 11. Op A ratio 1 level 0 dB (fundamental), B ratio 2 level -3 dB (octave), C ratio 3 level -6 dB (fifth), D ratio 4 level -9 dB (super-octave). All envelopes: instant attack, sustain at level, fast release. Add Rotary effect (Cabinet device or 3rd-party Leslie).
- **Tubular bell (additive style)**: Operator Algo 11. Ratios 1, 2.76, 5.4, 8.93 (the real partial ratios of a tubular bell). Per-operator envelopes with progressively faster decays on the higher partials.
- **Glass pad**: Operator Algo 11 with ratios 1, 3, 5, 7 (odd harmonics → square-ish but pure). Slow attack, infinite sustain, very long release. Reverb hall.

## Related concepts
[[oscillator-fundamentals]], [[fm-synthesis-primer]], [[wavetable-synthesis-primer]]
