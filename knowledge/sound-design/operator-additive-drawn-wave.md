---
id: operator-additive-drawn-wave
title: Operator's user-drawn oscillator for additive synthesis
tags: [sound-design, operator, additive, synthesis]
synonyms: [operator user wave, draw a waveform, additive synth in operator, custom harmonics operator, partials editor]
intent: shape-sound-design
related: [operator-fm-fixed-vs-ratio, operator-modulator-envelopes, program-a-fm-bell]
spv: []
source_channel: "SadowickProduction"
source_video_url: "https://www.youtube.com/watch?v=uu_fDZcfg3s"
source_video_title: "Ableton Live Ultimate Course 25 - Operator"
---

## What this teaches
Operator's oscillator wave selector includes a **user** option that lets you draw a custom harmonic spectrum — choose the level of each partial individually. Combined with FM routing, this turns Operator into a hybrid additive+FM synth: the carrier can already have rich, non-sine harmonics before modulation, opening sound spaces a pure sine carrier can't reach.

## Why it matters
Most FM patches start from sine carriers because that's where FM theory was developed. But Operator gives you free additive shaping on each oscillator. A carrier with the 1st, 3rd, and 5th partials drawn in starts "hollow" or "square-ish" before any FM is applied; modulating that with another oscillator produces timbres unattainable from a sine carrier in the same modulation depth.

## How to do it in Live 12 stock devices
1. In Operator, click an oscillator's waveform dropdown. Choose **User**.
2. The waveform display becomes a partial editor — each vertical bar is a harmonic, height is its amplitude.
3. Draw a pattern: emphasize odd harmonics for a square-ish base, emphasize the 3rd and 7th for a hollow timbre, taper from low to high for a saw-like response, scatter random levels for atonal beds.
4. Route a sine modulator into this carrier at moderate index (30-50%). The interaction between the drawn partials and the FM produces sidebands you can't get from a pure sine.
5. For best mileage: keep the drawn wave on the *carrier* and use a sine modulator. Drawing the modulator instead creates very dense, often noisy results that need careful index.
6. The same oscillator-config menu offers **Phase**, **Retrigger**, and **Spread** (a unison-like detune) — combine them with the drawn wave for stereo width on the carrier.

## When to use
- Designing patches that need a unique starting timbre — synthwave leads, digital pads, atonal textures, video-game-style bell tones.
- Replacing a sine carrier in an existing FM patch when the result feels "too clean".
- Building noise or atmospheric instruments where the wave shape is part of the identity.

## Pitfalls
- Drawing too many partials at full amplitude → aliasing and harsh top end. Taper the higher harmonics.
- Combining drawn wave + high feedback on the same oscillator collapses fast into noise. Tame feedback.
- The drawn wave is per-preset; saving and recalling matters. Name presets descriptively (e.g. "hollow-3-7" or "additive-bell").

## Source
Sadowick Production — Operator tutorial. https://www.youtube.com/watch?v=uu_fDZcfg3s
