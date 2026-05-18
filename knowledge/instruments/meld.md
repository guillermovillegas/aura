---
id: meld
title: Meld (Live 12 bi-timbral MPE synth)
tags: [instrument, synth, mpe, bi-timbral, generative]
synonyms: [meld, mpe synth, bi-timbral, dual engine, generative synth, modulation synth]
intent: shape-instrument
related: [wavetable, drift, operator, granulator-iii]
spv: []
---

## What it is
Meld is Live 12's new bi-timbral, MPE-ready synth. It has two parallel oscillator engines (each selectable from a menu of categories: Analog, Wavetable, Noise, Bell, FM, Pluck, Voice, etc.) running through a shared filter and a deep modulation matrix. The engine selection is the key — picking two different engine types (e.g. Analog + Bell) gives Meld a hybrid character that Drift or Wavetable can't replicate. It is MPE-native, so per-note pressure, slide, and lift map directly to oscillator and filter parameters.

## When to reach for it
- MPE controllers (Push 3, Linnstrument, Seaboard) where per-note expression is the point
- Hybrid sounds combining two timbral families in one patch (analog warmth + FM bell sparkle)
- Generative and evolving patches where the modulation matrix carries the sound
- Modern atmospheric leads with dynamic per-note articulation
- Pads that need two distinct layers but should remain a single CPU-efficient instrument
- Sound design for textures, drones, evolving keys

## Key parameters that matter
- Engine A and Engine B Type — biggest single decision; defines the hybrid character
- Engine balance (mix between A and B)
- Filter Type and Cutoff (shared) — colours both engines
- Modulation matrix slots — Meld's matrix is wide; map MPE pressure to filter, slide to engine balance, velocity to env
- LFO and Envelope sources — multiple, with sync and shape options
- MPE settings (per-note glide, pressure depth)

## Signature sounds
Bi-timbral pads that move between analog warmth and bell shimmer per note, MPE-expressive leads that sweep filter on slide, generative arps where each note has a unique timbre.

## Live 12 stock recipes
- Hybrid MPE Lead: Engine A = Analog Saw, Engine B = FM Bell ratio 2.5, Balance 0.4 (more A), Filter LP24 Cutoff 2.4 kHz Res 0.3, MPE pressure → Filter Cutoff +50%, MPE slide → Engine Balance.
- Generative Evolving Pad: Engine A = Wavetable Vox table, Engine B = Noise Tuned, Balance LFO modulated rate 0.08 Hz, Filter LP12 Cutoff 1.8 kHz, Env attack 800 ms release 2.5 s, mod matrix routes LFO 2 to Position A (start at).
- Plucked Hybrid Key: Engine A = Pluck soft, Engine B = Analog Triangle, Balance 0.6, Filter Cutoff 3.2 kHz, fast amp envelope decay 350 ms, MPE pressure adds sustain.

## Pitfalls
- On non-MPE controllers most of Meld's expression is wasted; consider Drift or Wavetable instead
- The modulation matrix is deep — easy to over-modulate and lose musical control
- Two engines doubles CPU vs a single-engine synth; balance with voice count
- Engine names overlap with other instruments (Wavetable, FM) but the implementations are simpler; don't expect Operator-grade FM here

## Related instruments
- Wavetable — when you need full wavetable depth or supersaw stacks
- Drift — when MPE isn't needed and you want lighter analog work
- Granulator III — sibling Live 12 sound-design instrument focused on granular textures
- Operator — for deeper FM than Meld's FM engine offers
