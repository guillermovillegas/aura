---
id: harmonic-series-fundamentals
title: Harmonic series fundamentals
tags: [sound-design, principle, harmonics, overtone, synthesis-theory]
synonyms: [harmonic series, overtones, partials, fundamental, even harmonics, odd harmonics, harmonic content]
intent: shape-sound-design-principle
related: [subtractive-vs-additive-philosophy, resonance-and-character, harmonic-series-fundamentals]
spv: []
---

## What it is
Every pitched sound contains a fundamental frequency plus overtones at integer multiples (2x, 3x, 4x, etc. of the fundamental). The pattern of overtone levels defines timbre — why a flute and a violin playing the same pitch sound completely different.

## The harmonic series for a fundamental at A2 (110 Hz)
- 1st (fundamental) — 110 Hz (A2)
- 2nd — 220 Hz (A3) — octave above
- 3rd — 330 Hz (E4) — perfect fifth above the second
- 4th — 440 Hz (A4) — two octaves above fundamental
- 5th — 550 Hz (~C#5) — major third above the fourth
- 6th — 660 Hz (E5)
- 7th — 770 Hz (~G5, slightly flat) — the "blue note"
- 8th — 880 Hz (A5)

Higher harmonics get progressively closer in pitch and define the brightness of a sound.

## Even vs odd harmonics
- **Even harmonics** (2nd, 4th, 6th, 8th) — fall on octaves and their compound intervals. Sound "warm", "musical", "filling out". Sources rich in even harmonics: tube amps, transformer saturation, certain saturations.
- **Odd harmonics** (3rd, 5th, 7th, 9th) — fall on fifths, thirds, and their compounds. Sound "buzzy", "bright", "edgy". Sources rich in odd harmonics: square waves, clipping distortion, hard clipping.

A waveform's character is largely determined by which harmonics dominate:
- **Sine wave** — fundamental only; no harmonics; pure
- **Triangle wave** — odd harmonics only, falling off quickly (1/n²); soft, hollow
- **Square wave** — odd harmonics only, falling off slowly (1/n); bright, hollow
- **Sawtooth wave** — all harmonics, both even and odd, 1/n falloff; rich, buzzy, full

## Why this matters for design
- Want warmth? Add even harmonics — Saturator Soft Sine, Drum Buss tube mode, gentle Glue Compressor saturation, parallel tube-emulation
- Want bite or edge? Add odd harmonics — Saturator Hard mode, square-wave layer, hard clipping
- Want clarity in a busy mix? Boost specific harmonics with EQ — a 2nd-harmonic boost (an octave above the fundamental) makes a bass clearer on small speakers without raising the fundamental
- Want a unique timbre? Choose a synthesis method that lets you control harmonics individually (Operator FM, Wavetable, additive synthesis)

## Inharmonic content
Not every overtone falls on the integer harmonic series. Bells, gongs, drums, and many physical sounds have **inharmonic** partials — overtones at non-integer ratios to the fundamental. Inharmonic content is what distinguishes a bell from a struck string. Tension and Operator both let you produce inharmonic content via Inharmonicity parameters or non-integer FM ratios.

## How to evoke in Live 12 stock devices
- **Saturator** — choose mode by harmonic content needed: Soft Sine (predominantly even, warm), Analog Clip (mixed harmonics, warm-to-bright), Soft Clip (mixed, smooth), Hard Curve (predominantly odd, aggressive), Sinoid Fold (waveshaping; new harmonics)
- **Drum Buss Drive** — adds tube-style harmonics; up to 3-5 dB drive for character
- **Operator** — set up specific harmonic ratios; A:1, B:2, C:3, D:4 with carefully balanced levels gives additive control
- **Wavetable** — sweep the wavetable position; many factory wavetables map position to harmonic content (low position = sine-like, high = full saw or square)
- **EQ Eight** — boost specific harmonics by reading where they fall (for A2 fundamental: 220 Hz, 330 Hz, 440 Hz etc.) and bell-boosting selectively

## Practical applications
- A weak bass on small speakers: boost the 2nd or 3rd harmonic with EQ Eight (bell at 220 Hz or 330 Hz for an A2 bass); the laptop speaker can't reproduce 110 Hz, but it CAN reproduce 220 Hz; the brain reconstructs the missing fundamental
- A bright lead with no body: boost the 4th harmonic (one octave above the lead's center note) for fullness
- A bell that's too pure: add a slight inharmonic detuning (Operator B operator at ratio 2.76 instead of 2.0) for character

## When to invoke
User asks "harmonics", "overtones", "warmth", "brightness", "rich", "buzzy", "metallic", "saturation type", "harmonic content".
