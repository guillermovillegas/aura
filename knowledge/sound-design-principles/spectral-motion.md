---
id: spectral-motion
title: Spectral motion (designing sounds that evolve)
tags: [sound-design, principle, motion, modulation, lfo, automation]
synonyms: [spectral motion, evolving sound, modulation, LFO modulation, evolving pad, moving texture, dynamic sound]
intent: shape-sound-design-principle
related: [motion-design-tools, narrative-function-of-sound, layering-principles]
spv: []
---

## Why static sounds feel dead
A perfectly held note with no variation in timbre, level, or position is something the human ear processes briefly and then ignores. The brain is wired to detect CHANGE. Sounds that change over time stay interesting; sounds that don't, fade into the background. This is true at every timescale — from 10 ms vibrato to 30-second filter sweeps.

## What can move
- **Filter cutoff** — the most common motion; opens/closes brightness; the classic synthesizer move
- **FM ratio or amount** — changes harmonic content; bell to round, glassy to woody
- **Grain position or grain size** — for granular sounds; advances through source material
- **Resonance** — accentuates a frequency band; creates a "vocal" or "talking" character
- **Amplitude / panning** — volume swells; left-right movement
- **Pitch** — vibrato; portamento; chromatic drift
- **Reverb send / decay** — sound moves closer or further; tail grows or shrinks
- **Distortion drive** — clean to gritty over a phrase
- **Stereo width** — mono to wide; narrow stab to wide pad

## Motion engines

### LFO
Periodic, predictable. Good for slow filter movement, vibrato, tremolo, panning sweeps. Use slow rates (0.05-2 Hz) for atmospheric motion; faster (5-8 Hz) for vibrato.

### Envelope
Triggered by note-on; runs once. Good for attack movement (sound is bright at start, dims), and per-note evolution.

### Automation
Hand-drawn or recorded; non-repeating. Good for one-time shapes — a single filter sweep across a section, a one-off pitch drop, a transition.

### Sequenced modulation
A stepped pattern (LFO with step shape, sequenced env, MIDI clip modulating a CC). Good for rhythmic motion that's not strictly periodic — patterns of 5 or 7 steps over a 4-beat bar create polyrhythmic interest.

## Combine motion engines
The richest sounds use multiple motion engines simultaneously:
- Slow LFO on filter cutoff (atmospheric breathing)
- Fast LFO on a different parameter (vibrato)
- Hand-drawn automation on reverb send (sound moves further away then closer)
- Note-triggered envelope on amplitude (per-note shape)

Each operates on a different timescale and parameter; they don't compete.

## Designing motion within a phrase
Plan motion at two timescales: micro (within each note — vibrato, attack shape) and macro (across the bar or phrase — filter opens, reverb grows). Without macro motion the sound becomes static; without micro motion it sounds artificial.

## How to evoke in Live 12 stock devices
- **Auto Filter LFO** — set LFO depth 30%, rate 0.08 Hz for very slow filter breathing; rate 1.2 Hz for a wobble; rate 5 Hz depth small for filter tremolo
- **Wavetable internal LFOs and envelopes** — modulate position, FM amount, filter; the easiest place to design moving timbres
- **Operator Mod Source LFO** — modulate operator levels, ratios, or filter; LFO rate 0.1 Hz on modulator level for slowly evolving FM bell
- **Granulator III** — grain position automated across 16 bars; grain size LFO at 0.2 Hz adds organic motion
- **Envelope Follower (Live 12)** — drive a parameter from another signal's amplitude; e.g. drive filter cutoff from the kick drum's envelope follower
- **Note Modulators (Live 12)** — per-note random or curved modulation of velocity, length, mod wheel — adds micro-variation

## Common pitfalls
- **All motion engines on the same parameter** — three LFOs on filter cutoff fight each other; route different motion to different destinations
- **Motion too obvious** — LFO depth 90% on a pad reads as "wobble", not "evolving"; aim for 20-40% depth and let the listener barely notice
- **No silence or hold** — constant motion is as fatiguing as no motion; hold parameters steady for sections, then move

## When to invoke
User asks for "make it move", "evolving", "alive", "dynamic", "modulation", "LFO", "automation", "static", "more motion".
