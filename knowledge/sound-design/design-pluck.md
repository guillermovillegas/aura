---
id: design-pluck
title: Designing a pluck
tags: [sound-design, pluck, recipe]
synonyms: [pluck, plucky, short-synth, stab, picked-synth, marimba-pluck, koto, edm-pluck]
intent: design-sound
related: [drift, wavetable, operator, design-fm-bell, motion]
spv: [pluck@lead]
---

## What producers mean
A pluck is a short, percussive tonal sound: fast attack, fast decay, no sustain. It implies a "picked" or struck source — guitar pluck, koto, marimba, or just a short synth stab. Plucks are the workhorse melodic element in tropical house, deep house, future bass, and most modern pop drops because they leave space between notes (perfect for arps and sidechain interaction) and don't clash with vocals.

## Recipe in Live 12 Suite
1. `createMidiTrack('Pluck')`
2. `loadDevice` → `Drift` for warm analog pluck, `Wavetable` for modern processed pluck, or `Operator` for FM-style pluck
3. For Drift (default warm pluck):
   - Osc 1: Saw, Level 0 dB
   - Osc 2: Triangle one octave down, Level -10 dB (adds body)
   - Filter: Ladder, Cutoff 2.5 kHz, Resonance 20%
   - Filter envelope amount: +35%
   - Filter env: Attack 0 ms, Decay 150 ms, Sustain 0, Release 80 ms
   - Amp env: Attack 1 ms, Decay 250 ms, Sustain 0, Release 150 ms
   - Voices: 4–6, Glide off
4. Insert chain:
   - EQ Eight: high-pass at 150 Hz (plucks should leave room for bass), gentle bell -2 dB at 400 Hz to scoop mud, bell +1 dB at 3 kHz for definition
   - Ping Pong Delay: 1/8 dotted, Feedback 20%, Dry/Wet 22%
   - Reverb: Small Hall, Decay 1.5 s, Dry/Wet 18%, predelay 15 ms
5. Optional Utility before reverb: Width 110% for a slightly wider stereo image
6. `applySpv` with `pluck@lead` for polished character

## Variations
- "Tropical house marimba pluck": switch Drift to Operator with two sines (ratios 1 and 4), short Op B decay (120 ms), Op A decay (300 ms); add chorus and dotted delay
- "Future bass pluck chord": play chords instead of single notes, raise unison/voices, route to sidechain ducker keyed to the kick
- "EDM keys pluck": Wavetable saw + square, Unison 3, low-pass at 4 kHz, Reverb plate at 30% wet
- "Dark pluck": close filter cutoff to 800 Hz and disable the +1 dB 3 kHz bell
- "Glassy pluck": Operator algo 1, modulator ratio 3.5 inharmonic (essentially a short bell), Op A decay 250 ms — sits between pluck and bell

## When NOT to use this
Plucks live in the 200 Hz–5 kHz range — the same range as vocals. A busy vocal-led pop verse can't carry a foreground pluck arp on top; either duck the pluck heavily (sidechain to vocal bus), drop it an octave, or replace with a pad. Plucks also aren't a sustaining element — never use them where a pad or chord is what the section needs. For lo-fi/vintage moods, switch the Drift filter to Ladder Low Drive and add Saturator + Vinyl Distortion before the reverb, or pick a sampled instrument instead.

## Common mistakes the agent should avoid
- Long Release on Amp env — defeats the percussive character; keep Release under 250 ms
- Sustain > 0 — same problem; plucks must decay completely
- No filter envelope — without filter movement plucks sound static and synthetic
- Skipping delay/reverb — dry plucks sound small and dry; the space is part of the sound
- Pluck arp at full volume against a vocal — always duck (sidechain compressor or Auto Pan gating to vocal bus)
