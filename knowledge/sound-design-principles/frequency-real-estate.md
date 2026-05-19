---
id: frequency-real-estate
title: Frequency real estate
tags: [sound-design, principle, frequency, eq, spectrum, mixing]
synonyms: [frequency real estate, spectrum, frequency carving, EQ carving, frequency space, mixing carve, frequency budget]
intent: shape-sound-design-principle
related: [layering-principles, narrative-function-of-sound, sound-design-for-sync]
spv: []
---

## The metaphor
The audible spectrum is a canvas. Every sound paints a region of that canvas. Two sounds painting the same region overlap and muddy each other. The producer's job is to assign each sound a frequency neighborhood and defend it — by writing in that range, EQ-carving overlaps, and choosing instruments whose natural ranges don't compete.

## The frequency bands
- **Sub** — 20-60 Hz. Felt more than heard on small speakers. The 808, the sub-synth, the kick fundamental.
- **Bass** — 60-200 Hz. Bass guitar body, low-strings root, kick body, the "weight" of the mix.
- **Low-mid** — 200-500 Hz. Warmth and body; also where mud accumulates. Vocal chest, snare body, lower harmonics of most instruments.
- **Mid** — 500 Hz-2 kHz. The "horn" range; vocal intelligibility, instrument identity, melodic content. The most crowded band in most mixes.
- **High-mid** — 2 kHz-6 kHz. Presence and attack; transient definition; vocal consonants; cymbal body.
- **High** — 6 kHz-12 kHz. Air, sparkle, cymbal shimmer, "ess" of vocals.
- **Air** — 12 kHz-20 kHz. Above the obvious; affects perception of "open" or "closed" mixes.

## Assigning sounds to bands
A finished mix is the sum of sounds, each occupying a primary band:
- **Sub bass** — 20-60 Hz (mono)
- **Bass synth or bass guitar** — 60-200 Hz primary, 200-1 kHz secondary for body
- **Kick** — 50-100 Hz fundamental, 4-6 kHz transient
- **Snare** — 200-500 Hz body, 4-8 kHz snap
- **Vocal** — 200 Hz-3 kHz primary
- **Lead synth** — wherever the lead is; usually 500 Hz-4 kHz
- **Pad** — usually 200-2 kHz mid-band, filtered above for warmth
- **Hi-hat** — 8-16 kHz primary, with 200 Hz body if a real hat sample
- **Cymbal crash** — broadband but 4-10 kHz dominant

## Carving rule of thumb
If two sounds share a band, decide which owns it. The non-owner gets cut by 3-6 dB in that band:
- Kick + bass clash at 60-100 Hz — sidechain compress the bass to the kick, or HP the bass at 80 Hz, or LP the kick at 100 Hz
- Vocal + lead synth clash at 1-3 kHz — cut the lead by 4 dB at 2 kHz when vocal is present
- Snare + clap clash at 4-8 kHz — pick one for "snap", cut the other

## Dynamic carving (sidechain EQ)
Some tools (Live's EQ Eight has no dynamic mode; Compressor with EQ on key input or third-party tools like Pro-Q dynamic) let one signal duck another in a specific band only when the controlling signal is present. The cleanest carving — only cuts when needed.

## The mono / stereo split
- **20-200 Hz**: mono. Stereo low-frequency content phase-cancels on club systems and reduces translation.
- **200 Hz-2 kHz**: gradually wider. Most music sits here in slight to moderate width.
- **2 kHz-20 kHz**: widest. Cymbals, air, atmosphere widen most safely.

Use Live's Utility "Bass Mono" to mono-fold below a chosen frequency.

## How to evoke in Live 12 stock devices
- **Spectrum analyzer** on the master to see the canvas; identify gaps and overlaps
- **EQ Eight on each track** to define its range — HP everything that isn't bass below 80 Hz; LP everything that isn't a top sound below 12 kHz; specifically carve overlap bands
- **Utility** with Bass Mono at 120 Hz on the master to fold lows
- **Sidechain Compressor** (key input from kick) on bass with HP filter on the sidechain to taste, 4-6 dB GR fast attack release 100 ms

## Common pitfalls
- **Boosting everywhere** — every sound boosted at its primary band leaves no headroom; CUT competing bands on neighbors rather than boost
- **No mono check** — wide-spectrum mix can sum mono into mud; check mono regularly (Utility Width 0)
- **Over-carving** — too much subtraction makes sounds thin; cut 3-6 dB usually, more only for severe clashes

## When to invoke
User asks "frequency carving", "EQ", "muddy mix", "fighting sounds", "make room", "frequency range", "spectrum".
