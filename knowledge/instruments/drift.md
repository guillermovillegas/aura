---
id: drift
title: Drift (analog-modeling synth, Live 12)
tags: [instrument, synth, analog, subtractive]
synonyms: [drift, analog-synth, vintage-synth, juno, prophet, moog-style, classic-synth, warm-synth]
intent: pick-instrument
related: [wavetable, operator, warm-vintage, design-pad, design-pluck]
spv: []
---

## What it is
Drift is the analog-modeling subtractive synth introduced in Live 12. Two oscillators (sine/triangle/saw/pulse/noise with shape and sync), a multimode filter with classic OTA and Ladder models, two envelopes, two LFOs, and intentional per-voice analog "drift" that detunes and slightly destabilises each note. It is CPU-light, designed to sit in any modern Live 12 install (it ships with Intro), and tuned for a warm, slightly imperfect classic-synth character.

## Best for
- Warm analog leads — Minimoog/Prophet-style mono lines with smooth filter sweeps
- Classic synth basses — Juno-style sub-and-saw lows that sit naturally in the mix
- Lush analog pads — saw/triangle stacks through the OTA filter, slow LFO on cutoff
- Plucks and arps that need a soft, organic edge instead of digital precision
- Quick init-to-patch sound design when the producer wants something usable in 30 seconds
- Layering under brighter Wavetable patches to add warmth and body

## Worst for
- FM bells, mallets, DX-style electric pianos — Operator is the correct tool
- Aggressive bass-music growls, wavetable-style movement, dubstep wubs — Wavetable
- Hyper-clean, super-modern synthetic leads — Drift's drift is the wrong colour; reach for Wavetable

## Starting points
From Drift's factory library in Live 12 Suite:
- Bass → "Analog Sub", "Juno Bass", "Warm Bass" for classic-synth low end
- Lead → "Mono Lead", "Fat Lead", "Soft Lead" for vintage solo sounds
- Pad → "Warm Pad", "String Pad", "Slow Pad" for analog pad work
- Keys → "Soft Keys", "Brass Keys" for poly comping
- Pluck → "Analog Pluck", "Short Pluck" for arps

## When the user says…
- "Analog", "vintage", "warm synth" → Drift, default categories
- "Juno bass" or "Prophet bass" → Drift, Bass category, saw + sub, OTA filter
- "Minimoog lead", "classic mono lead" → Drift, Lead category, mono voice, slight glide
- "Lush analog pad" → Drift, Pad category, slow attack, LFO on filter
- "Make it sound less digital" → swap Wavetable/Operator for Drift, or layer Drift under
- "80s synth" → Drift, often with chorus added

## Agent workflow
1. `createMidiTrack` with descriptive role ('Analog Lead', 'Warm Pad')
2. `loadDevice` → `Drift`
3. `listLivePresets` filtered by Drift + category, load the closest preset
4. `setDeviceParam` on macros if the preset already maps them; otherwise tweak filter cutoff, resonance, env decay directly
5. Apply a `warm-vintage` SPV variant if extra colour is needed — often pairs Drift with Saturator + tape-style EQ

## Choosing Drift vs alternatives
- Vs Wavetable: Drift when "analog/warm/classic" is the brief; Wavetable when the sound must evolve or needs unison stacks
- Vs Operator: Drift for subtractive analog tones; Operator for struck, bell, FM bass, or DX keys
- Vs Bass: Drift for vintage analog bass tones; Bass for modern 808s/growls with one-knob preset control
- Vs Analog (legacy device): Drift is the newer, lighter, better-sounding default — prefer Drift unless a specific Analog preset is requested
