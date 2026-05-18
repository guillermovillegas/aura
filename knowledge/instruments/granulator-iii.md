---
id: granulator-iii
title: Granulator III (Live 12 granular sampler)
tags: [instrument, sampler, granular, texture, sound-design]
synonyms: [granulator iii, granulator 3, granular, grain cloud, time-stretch, texture synth, sample mangler]
intent: shape-instrument
related: [sampler, simpler, meld, ambient-spacious]
spv: []
---

## What it is
Granulator III is the Live 12 evolution of Robert Henke's Granulator. It chops a sample into short grains and resynthesises them: grain size, position, spray, density, pitch and envelope are all independently controllable. The result is a granular synth that turns any sample into pads, drones, textures, time-stretched ambient washes, or glitchy stutters. Granulator III replaces earlier versions with a cleaner UI, better modulation routing, and a built-in spread/multi-grain mode.

## When to reach for it
- Pads and drones built from any audio source (vocal phrase, field recording, instrument loop)
- Ambient and cinematic textures with no clear pitch but lots of motion
- Time-stretched intros and risers where the source needs to stay at a single position
- Glitch and stutter effects through small grain sizes and randomised position
- Vocal pad design — feed in a sustained vowel sample, granulate, spread
- Sound design tasks where a sample needs to become a synth

## Key parameters that matter
- Sample (drag in any audio)
- Position (which point in the sample grains are pulled from) — automate this for sample-wide sweeps
- Grain Size (5 ms-500 ms) — small = glitch, medium = pad, large = chorus
- Spray (randomization of position) — adds movement
- Density (grains per second) — low = stuttery, high = smooth pad
- Pitch and Pitch Spray — for chord/dissonance effects
- Envelope per grain — shapes attack/release of each grain

## Signature sounds
Smooth granular pads from a single piano note, glitchy time-stretched stutters, ambient washes from vowel samples, dissonant grain clouds, choir pads from a single voice grain, slowly-evolving drones.

## Live 12 stock recipes
- Vocal Pad: load a 4 s vowel sample, Position 0.45, Grain Size 180 ms, Spray 80 ms, Density 25 grains/s, Pitch 0, Pitch Spray 5 cents, Envelope smooth attack 50% decay 50%.
- Glitch Stutter Texture: load a drum loop, Grain Size 25 ms, Spray 0, Density 40 grains/s, Position LFO rate 4 Hz square shape, Pitch Spray 0.
- Cinematic Drone: load any sustained note, Grain Size 350 ms, Spray 200 ms, Density 10 grains/s, Pitch -12 (octave down) + Pitch Spray 12 cents, plus Hybrid Reverb hall 4 s 35% wet.

## Pitfalls
- Tiny grains plus zero spray can produce harsh tonal artifacts (audible grain rate as a pitch); add Spray or randomization
- Long grains plus high density = phase smearing; lower density or shorten grains
- CPU scales with density and voice count; cap polyphony at 4-6 for pads
- Source sample dynamics carry through; normalize loud transients before loading or use the Envelope to soften

## Related instruments
- Sampler — for traditional pitched/multi-zone sample playback
- Simpler — for simple slicing and one-shot work
- Meld — the synth counterpart for sound design in Live 12
- Hybrid Reverb and Delay — pair after Granulator for full ambient depth
