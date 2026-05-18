---
id: sampler
title: Sampler (multi-sample instrument)
tags: [instrument, sampler, multisample]
synonyms: [sampler, multisampler, multisample, kontakt-style, sfz, orchestral-library, vocal-sampler]
intent: pick-instrument
related: [simpler, drum-rack, design-pluck]
spv: []
---

## What it is
Sampler is Live's full-featured multisample playback instrument: per-zone key/velocity mapping, sample-start/loop/crossfade controls, modulation matrix, filter, multiple LFOs, MIDI mod sources, and zone-level pitch and volume control. It plays multisampled libraries (one sample per pitch/velocity zone), supports SFZ-style mapping, and is the right tool when one Simpler sample won't represent the instrument convincingly across the keyboard.

## Best for
- Orchestral instruments — strings, brass, woodwinds where each note is a real recorded sample
- Multi-velocity pianos and keys (loud and soft layers crossfaded)
- Vocal chops and full vocal samplers — phrases mapped across the keyboard
- Construction kits where each MIDI key triggers a different loop or sustained sample
- Realistic guitar/bass libraries with round-robin and velocity layers
- Foley and SFX libraries that need key zones (e.g. footsteps, doors, risers)

## Worst for
- A single drum hit per pad — Drum Rack hosts those (which uses Simplers internally)
- One-shot textures or quick chops — Simpler is faster and simpler
- Pure synthesis — use a synth (Wavetable, Drift, Operator, Bass)
- CPU-constrained projects with many voices — Sampler is heavier than Simpler

## Starting points
From Sampler's factory + Suite libraries:
- Strings → "Orchestral Strings", "Solo Cello", "Chamber Strings"
- Piano → "Grand Piano", "Upright", "Felt Piano"
- Brass / Woodwind → "Section Horns", "Solo Flute", "Clarinet"
- Vocal → "Female Ahh", "Male Ohh", "Choir Pad"
- Ethnic / World → "Erhu", "Sitar", "Kalimba"
- Synth multisamples → "Vintage Synth", "Mellotron"

## When the user says…
- "Add strings", "real strings", "orchestral" → Sampler with Strings preset
- "Acoustic piano", "grand piano", "felt piano" → Sampler, Piano preset
- "Vocal chops", "vocal sampler", "Splice vocal pack" → Sampler with the chop folder dropped on a key range
- "Mellotron", "old keyboard sample" → Sampler with Mellotron/vintage multisample
- "Realistic brass" → Sampler, never an FM brass patch
- "Construction kit playback across the keyboard" → Sampler, one sample per key

## Agent workflow
1. `createMidiTrack` named for the role ('Strings', 'Piano', 'Vocal Chops')
2. `loadDevice` → `Sampler`
3. `listLivePresets` filtered by Sampler + category, load nearest multisample
4. For user-provided samples: load them into a Drum Rack chain or directly into Sampler via drag-and-drop equivalent
5. `setDeviceParam` for envelope (Attack/Release for bowed strings, Sample Start for tighter triggers) and filter cutoff for tonal shaping

## Sampler vs Simpler
- Sampler: many samples mapped across keys/velocities. Use when one sample wouldn't represent the instrument convincingly (a piano sounds different at C1 vs C7).
- Simpler: one sample, pitched up and down. Use for drum hits, one-shots, single textures, quick chops.
- Practical rule: if a vendor labels it a "library" or "multisample", load it in Sampler. If it's a single .wav, load it in Simpler.

## Choosing Sampler vs alternatives
- Vs synth instruments: pick Sampler whenever the producer says "real", "acoustic", "live recording", "library"
- Vs Drum Rack: Drum Rack is for one-shot-per-pad drum kits. Sampler is for melodic/tonal multisamples
- Vs third-party Kontakt: Sampler covers most needs inside Live 12 Suite without an external host
