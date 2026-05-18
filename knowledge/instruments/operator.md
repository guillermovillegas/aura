---
id: operator
title: Operator (FM synth)
tags: [instrument, synth, fm]
synonyms: [operator, fm-synth, sine-synth, frequency-modulation, dx, dx7, fm-bass, fm-bell]
intent: pick-instrument
related: [wavetable, drift, design-fm-bell, ethereal-shimmery, metallic-cold]
spv: []
---

## What it is
Operator is Ableton's 4-operator FM synth. Each operator is a sine (or other simple waveform) that can act as a carrier (heard) or modulator (changes another operator's pitch to create harmonics). It also includes a noise generator, an LFO, a multimode filter, and 11 selectable algorithms (carrier/modulator routings). FM math gives Operator a glassy, metallic, often slightly digital character that subtractive synths cannot reproduce.

## Best for
- FM electric piano in the DX-7 lineage — Rhodes/Wurli hybrid keys with bell-like top end
- Tight, percussive FM basses with audible attack "click" and harmonic bite
- Glassy bells, mallets, kalimbas, music-box tines
- Plucked-string and koto-style timbres (short-decay modulator excites a carrier)
- Sharp, harmonically rich stab patches and short brass-like hits
- Inharmonic metallic textures (ratios like 1:1.41, 1:2.76) for tense FX and risers

## Worst for
- Wide, lush analog pads — Drift or Wavetable handle these warmly without the metallic edge Operator introduces
- Supersaw-style EDM leads — Wavetable's unison is the right tool; Operator can't produce stacked sawtooth easily
- Sub-only 808s — Operator can do it, but a single Sine in Bass or a Wavetable basic sine is simpler and lower-CPU

## Starting points
From Operator's factory library in Live 12 Suite:
- Bass → "FM Bass", "Sub Punch", "Click Bass" for tight FM basses with attack transients
- Keys → "Classic E-Piano", "Bell Piano" for DX-style electric pianos
- Mallet → "Glass Bell", "Soft Mallet" for tuned percussion
- Lead → "FM Lead", "Reso Lead" for cutting solo lines
- Pad → "Metallic Pad" when you specifically want shimmery, non-analog pad colour

## When the user says…
- "FM bass" or "DX-style bass" → Operator, Bass category
- "Rhodes / DX piano / electric piano with bell" → Operator, Keys category
- "Bell", "mallet", "glockenspiel", "music box" → Operator, Mallet category
- "Make it more metallic / glassy / digital" → switch from Drift/Wavetable to Operator
- "Plucky FM stab" → Operator with short modulator envelope on B→A
- "Inharmonic riser texture" → Operator with non-integer ratios, slow LFO on modulator level
- "Kalimba" or "thumb piano" → Operator, Mallet category, short decay

## Agent workflow
1. `createMidiTrack('FM Keys')`
2. `loadDevice` → `Operator`
3. Pick a preset close to the target via `listLivePresets` filtered by category (Bass, Keys, Mallet, etc.) before tweaking
4. `setDeviceParam` on Operator macros: typically Macro 1 = Tone/Brightness (often mapped to modulator B level), Macro 2 = Decay, Macro 3 = FM amount
5. Apply character SPV (e.g. `ethereal-shimmery@keys`, `metallic-cold@stab`) instead of fighting Operator's native tone with EQ

## Choosing Operator vs alternatives
- Vs Wavetable: pick Operator when the sound should feel struck, plucked, or bell-like; pick Wavetable for evolving timbres, supersaws, or formant-style morphs
- Vs Drift: pick Operator for digital/metallic textures; pick Drift when the producer says "analog", "warm", "vintage", "classic synth"
- Vs Bass: pick Operator when the bass needs an audible click/attack transient; pick Bass when the producer wants a modern preset-driven 808 or growl with one-knob control
