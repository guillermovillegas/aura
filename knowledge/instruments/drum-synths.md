---
id: drum-synths
title: Drum Synths and Drum Buss (synthesised drum voices)
tags: [instrument, drums, synth, drum-buss]
synonyms: [drum-synths, drum-synth, kick-synth, snare-synth, hat-synth, drum-buss, electronic-drums, tr-style]
intent: pick-instrument
related: [drum-rack, simpler, design-percussive-transient, aggressive-distorted]
spv: []
---

## What it is
"Drum Synths" refers to two related things in Live 12 Suite: (1) the dedicated single-voice drum-synthesis devices — Drum Synth Kick, Snare, Tom, Cymbal, Hat, Clap (the "Drum Synths" pack, included in Suite) — each tweakable in real time with no sample dependency, and (2) Drum Buss, the bus-level drum processor (transient, drive, boom). Drum Synth devices typically sit on individual Drum Rack pads; Drum Buss sits on the kit bus to glue and weight the whole drum group.

## Best for
- 100% synthesised electronic kits — every voice is shaped, not sampled
- Tweakable kicks where Tone, Click, Decay, Pitch are macros you ride per song
- Designing kicks that need to perfectly match the project key (tune the kick to the root)
- 909/606/808-style emulation without committing to a sample
- Layering a synthesised sub-kick under a sampled top-end click
- Drum Buss on any drum bus to add weight (Boom), edge (Transient), and glue (Drive, Comp)

## Worst for
- Acoustic / live-feel kits — Drum Rack with sampled hits is the right tool
- Long sampled vocal or break loops — that's Simpler/Sampler territory
- Heavily processed, character-led one-shots that already sound right — don't replace, just play the sample

## Starting points
Per-device factory presets in Live 12 Suite:
- Drum Synth Kick → "808 Kick", "909 Kick", "Sub Kick", "Punchy Kick"
- Drum Synth Snare → "Classic Snare", "Clap Snare", "Trap Snare"
- Drum Synth Hat → "Closed 909", "Open 808", "Metallic Hat"
- Drum Synth Tom → "Roto Tom", "Deep Tom"
- Drum Synth Cymbal / Clap → genre-tagged presets

Drum Buss factory presets:
- "Glue & Weight", "Trap Buss", "House Drums", "Aggressive Buss"

## When the user says…
- "Make the kick punchier and tune it to F" → Drum Synth Kick, set pitch to F, raise Click
- "I want a 909 kick / 808 kick / TR-style hat" → Drum Synth equivalent device
- "Snappy electronic snare" → Drum Synth Snare with high Tone, short Decay
- "Glue the drum bus", "make the drums hit harder together" → Drum Buss on the drum group
- "Drum bus boom / sub on kick" → Drum Buss Boom parameter
- "Saturate the whole kit" → Drum Buss Drive (or move to a Saturator if more control is needed)

## Agent workflow
1. Build a `Drum Rack` first (see drum-rack.md), or work on an existing one
2. On individual pads: `loadDevice` → `Drum Synth Kick` (or Snare/Hat/Tom/Cymbal/Clap)
3. `setDeviceParam` for the per-voice controls: Tone, Decay, Click/Snap, Pitch, Noise
4. On the Drum Rack bus: `loadDevice` → `Drum Buss`. Set Transient (-1 softer, +1 punchier), Drive type and amount, Boom freq+amount, Crunch for grit
5. Tune the kick to the song key — this single move resolves more "the kick clashes" complaints than any EQ

## Drum Buss parameter quick guide
- Transient: shapes attack (negative = softer, positive = punchier). Often +0.3 on house, +0.6 on trap.
- Drive: input saturation. Soft for warmth, Medium for body, Hard for distortion.
- Crunch: high-frequency distortion. Tiny amounts (5–15%) add edge to hats.
- Damp: low-pass on the saturated signal — controls how much top end the drive adds.
- Boom: tuned resonator at the kick frequency. Provides sub-sustain that small speakers can't deliver but big systems will.

## Choosing Drum Synths vs alternatives
- Vs Simpler on a Drum Rack pad: Drum Synth when you want to tune/tweak in real time; Simpler when a specific sample's character is the point
- Vs sampled drum kits: Drum Synths for electronic genres (techno, house, trap, DnB) where everything should be tunable; sampled for acoustic, vintage, character-led work
- Drum Buss is almost always worth trying on any drum bus — it costs nothing and usually improves cohesion
