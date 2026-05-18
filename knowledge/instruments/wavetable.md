---
id: wavetable
title: Wavetable (wavetable synth)
tags: [instrument, synth, wavetable]
synonyms: [wavetable, wt, supersaw, serum-style, growl-bass, modern-synth, position-mod]
intent: pick-instrument
related: [operator, drift, bass, design-supersaw-lead, design-reese-bass, aggressive-distorted]
spv: []
---

## What it is
Wavetable is Ableton's flagship modern synth: two wavetable oscillators (each able to sweep "Position" through a multi-frame table), a sub oscillator, dual filters in series/parallel, three envelopes, two LFOs, and an unusually flexible modulation matrix accessed by drag-and-drop. The Position parameter is the hook — moving through a wavetable produces evolving timbres no static oscillator can.

## Best for
- Big modern EDM and pop leads — supersaw stacks, unison detune, chord-style stabs
- Dubstep / bass-music growls — Position automation + audio-rate modulation + Drive/Bandpass shaping
- Modern bass that needs harmonic richness (Reese, neuro, future-bass chords)
- Evolving pads where the producer wants slow Position drift over 8–16 bars
- Plucks and chord stabs with movement (Position envelope = "talking" stab)
- Hybrid sound design — formant tables, vowel sweeps, vocal-textured leads

## Worst for
- True analog warmth — Drift sounds more "real" for vintage subtractive duties; Wavetable can lean clinical
- DX-7 electric piano or FM bells — Operator is purpose-built and easier
- Pure sub with zero harmonics — use a Sine in Operator or the Sub oscillator alone; full Wavetable is overkill

## Starting points
From Wavetable's factory library in Live 12 Suite:
- Bass → "Reese Bass", "Growl Bass", "Future Bass Chord" for movement-heavy lows
- Lead → "Supersaw Lead", "Wide Lead", "Pluck Lead" for unison detune leads
- Pad → "Evolving Pad", "Vowel Pad" when Position automation is the point
- Keys → "Soft Keys", "Chord Stab" for layered chord work
- Mod → effects/movement presets when the producer asks for "weird" or "alien"

## When the user says…
- "Supersaw", "big lead", "festival lead" → Wavetable, Lead category, Unison Voices 5–8, Detune ~25
- "Reese", "neuro bass", "DnB bass" → Wavetable, Bass category, two detuned saw tables
- "Growl", "dubstep bass", "wub" → Wavetable with LFO/envelope on Position + filter cutoff
- "Future bass chord", "Flume chord" → Wavetable, multi-voice chord with Position envelope
- "Evolving pad with movement" → Wavetable pad with slow Env 2 on Position
- "Vocal-y synth", "vowel pad" → Wavetable with a formant/vowel table
- "Talkbox-style stab" → Wavetable with Position automation per note

## Agent workflow
1. `createMidiTrack` named for the role ('Lead', 'Bass', etc.)
2. `loadDevice` → `Wavetable`
3. `listLivePresets` filtered by Wavetable + category, pick nearest match, load it
4. `setDeviceParam` on the macros — most factory presets map Macro 1 = Position A, Macro 2 = Filter, Macro 3 = Unison/Detune, Macro 4 = FX amount
5. Layer with SPVs (e.g. `design-supersaw-lead`, `design-reese-bass`) rather than building from init when speed matters

## Choosing Wavetable vs alternatives
- Vs Operator: Wavetable when the sound evolves or needs unison; Operator when it's struck, plucked, or bell-like
- Vs Drift: Wavetable for modern/processed/movement-driven; Drift for classic/warm/static
- Vs Bass: Wavetable when the producer wants deep control over modulation and Position; Bass when they want a fast, preset-driven 808/growl with macro-style knobs
