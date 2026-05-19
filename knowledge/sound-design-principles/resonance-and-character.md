---
id: resonance-and-character
title: Resonance and character
tags: [sound-design, principle, resonance, formant, filter, character]
synonyms: [resonance, formant, resonant peak, filter resonance, character, vocal formant, body resonance]
intent: shape-sound-design-principle
related: [harmonic-series-fundamentals, subtractive-vs-additive-philosophy, foley-approach-to-electronic]
spv: []
---

## What resonance is
A resonance is a frequency or narrow band where a system naturally amplifies. Every physical object has resonances determined by its size and material — a guitar body resonates around 100-200 Hz, a violin around 400-500 Hz, a human voice has multiple resonances (formants) determined by mouth shape. The collection of resonant peaks defines an instrument's identity.

## Why this matters for design
- **Realism** — synthesizing a recognizable acoustic instrument requires placing resonances roughly where the real one has them
- **Character without realism** — adding even one defined resonance to a synth sound gives it a "voice" or "body"; without resonance, synth sounds feel anonymous
- **Vocal-like quality** — formants (resonances of the human vocal tract) are what make a sound feel like speech; even on a non-vocal instrument, formant-style resonances make it feel expressive

## Formants of the human voice
- **F1** — first formant, around 250-1000 Hz; vowel openness (low for "oo", high for "ah")
- **F2** — second formant, around 500-2500 Hz; vowel frontness (low for "oo" and "oh", high for "ee")
- **F3-F5** — higher formants, around 2-5 kHz; speaker identity, consonant clarity

To make a synth feel "vocal", boost narrow bands at typical formant positions while cutting between them.

## Filter resonance vs natural resonance
- **Filter resonance** in a synthesizer adds a peak at the filter cutoff frequency. Increasing resonance turns a smooth low-pass filter into a band-emphasis filter. At extreme settings, the filter self-oscillates and produces a sine wave at the cutoff frequency.
- **Natural resonance** in an acoustic source is a fixed frequency peak that doesn't move with pitch (until the body is physically changed).

For instrument-realistic design, you want resonances that ARE fixed in frequency (formants) regardless of which note is played. For synth-character design, you want resonance tracking the cutoff or filter envelope.

## Common resonance ranges by instrument
- **Bass drum body** — 60-80 Hz
- **Snare drum** — 200 Hz body + 400-500 Hz snare-side resonance
- **Guitar body (acoustic)** — 100-150 Hz main, 200 Hz secondary
- **Violin body** — 280 Hz, 400-500 Hz
- **Cello body** — 100 Hz, 200 Hz
- **Brass instruments** — varies by length; a trumpet has a resonance around 200 Hz, a tuba around 50 Hz
- **Voice (adult, neutral vowel)** — 500 Hz, 1500 Hz, 2500 Hz

## How to evoke in Live 12 stock devices
- **EQ Eight bell boost** — to add a fixed resonance, bell +6 dB at the target frequency, Q 4-8 (narrow). Multiple bells at formant frequencies create a vocal-like quality.
- **Auto Filter resonance** — increase Res to 30-60% on Auto Filter to emphasize the cutoff frequency; at 80%+ the filter starts to self-oscillate or whistle
- **Tension Body section** — adds a second resonance stage; Body Type and Size shape the resonance frequencies; this is where Tension's character largely lives
- **Operator filter resonance** — set filter Res and apply to a single operator, or use the filter to shape a noise generator into a resonant pitched whisper
- **Collision Resonator** — physical-modeled resonance; choose Beam (marimba-like), Membrane (drumhead-like), Plate (vibraphone-like), Tube (kalimba-like), Pipe — different resonator types have different overtone structures
- **Vocoder** — applies the formant structure of one signal (modulator) to another (carrier); the cleanest way to add vocal-like resonance to any sustained signal

## Resonance as transition tool
A filter sweep with high resonance produces the classic "rising whistle" of EDM and trap transitions. Set Auto Filter to LP24, resonance 70%, automate cutoff from 80 Hz to 18 kHz across 4 bars; the resonant peak creates a moving tone that ascends with the cutoff.

## Common pitfalls
- **Resonance everywhere** — too many resonant peaks across many tracks summing creates piercing hot spots; check the spectrum
- **Resonance at the same frequency on multiple tracks** — multiple sounds with peaks at 1.2 kHz makes that frequency painful; spread peaks across the spectrum
- **High resonance with high level** — resonant peaks at the cutoff can clip; reduce level when increasing resonance

## When to invoke
User asks "more character", "more vocal", "resonance", "formant", "body of the sound", "tube-y", "give it identity".
