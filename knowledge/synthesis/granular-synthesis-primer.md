---
id: granular-synthesis-primer
title: Granular synthesis primer
tags: [synthesis, theory, granular, primer]
synonyms: [granular, grains, granulator, texture-synthesis, scrubbing, time-stretch]
intent: shape-synthesis
related: [granulator-iii, sampler, physical-modeling-primer, oscillator-fundamentals]
spv: []
---

## Concept
Granular synthesis chops a source audio file into tiny pieces called **grains** (typically 5-200 ms each) and plays many of them at once at controllable positions, pitches, densities, and pan locations. Each grain has its own little amplitude envelope (a window) so the seams don't click. By controlling how grains are picked from the source and how they overlap, you can stretch a 1-second sample into a 30-second pad, scrub through it slowly to reveal hidden harmonics, or pitch-shift without changing length.

## Why it matters
Granular synthesis is the bridge between sampling and synthesis. It turns any audio — a vocal, a field recording, a single piano note — into raw material for sound design. It is the dominant engine for modern cinematic textures, ambient pads, evolving drones, and the "frozen / hyper-real" sound design heard in soundtracks, dubstep, and ambient. Granulators give samples the modulation-rich behavior of synthesizers.

## How it sounds
Smeared, suspended, dreamlike when grains are large and dense. Crackly and rhythmic when grains are short and sparse. Pitch-shifted granular sounds preserve the source's character but stretch its time, which is why granular pads feel "frozen" — you're hearing a single instant of audio held forever. Add randomization to grain pitch and position and the sound becomes chaotic and organic.

## How to do it in Live 12
- **Granulator III** (Max for Live, ships with Suite): the canonical Live granular. Load any sample, set grain size, density, position, position spray (randomization), pitch, and pitch spray. LFOs and envelopes can modulate any parameter. Lets you turn a 1-second vocal "ahh" into a 60-second pad.
- **Simpler/Sampler** in Granular mode: lighter-weight granular for basic time-stretch and pitch-shift behavior.
- **Hybrid Reverb** (Convolution mode) is granular-adjacent — it scrubs through impulse responses.
- For grain-based percussion or rhythmic effects, **Beat Repeat** at small grain sizes can stand in.

## Common producer recipes
- **Frozen vocal pad**: load a sustained vocal "ahh" into Granulator III. Grain size 150 ms, density 30 grains/sec, position fixed at 50%, position spray 20 ms, pitch spray 5 cents. Slow LFO on position. Reverb hall, 4 s decay.
- **Cinematic riser**: any source, grain size automated 200 ms → 20 ms over 8 bars, density 60, pitch automated +12 semi over the same bars. Filter HP sweep underneath.
- **Glitchy texture**: drum loop into Granulator, grain size 30 ms, position spray 500 ms (full randomization), density 80. Comes out as a chaotic percussive cloud.
- **Time-stretched pad from a piano note**: piano sample into Granulator III, grain size 100 ms, density 50, position slowly scrubbing 1% per second. Pitch fixed. The piano note becomes a continuously evolving pad.

## Related concepts
[[granulator-iii]], [[sampler]], [[physical-modeling-primer]]
