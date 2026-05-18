---
id: simpler
title: Simpler (single-sample instrument)
tags: [instrument, sampler, one-shot]
synonyms: [simpler, one-shot, single-sample, chopper, slice-mode]
intent: pick-instrument
related: [sampler, drum-rack, design-percussive-transient]
spv: []
---

## What it is
Simpler is Live's lightweight one-sample player. A single audio file is loaded and played back pitched across the keyboard, with three modes: Classic (one-shot/sustain with envelope and filter), One-Shot (full sample plays on trigger, ideal for drums), and Slice (auto-detected transients become individual playable pads). It's the workhorse hidden inside every Drum Rack pad and is the right tool whenever a single sample is enough.

## Best for
- Drum one-shots — kicks, snares, hats, claps loaded directly onto a pad
- Vocal chops where a single phrase is sliced or played as a one-shot
- Quick sample-flip workflows — drag a loop in, hit Slice mode, play the chops
- Texture and FX one-shots — risers, impacts, foley
- Tonal one-shots that don't need multisampling — synth stabs, single piano notes treated as a hit
- Trap/hip-hop melodic chops from samples (pitched up/down via MIDI)

## Worst for
- Realistic acoustic instruments — Sampler handles velocity/zone layers; Simpler pitches a single recording up to 2 octaves before it sounds artificial
- Full drum kits — wrap multiple Simplers in a Drum Rack instead
- Long evolving multisample libraries — use Sampler

## Starting points
Simpler doesn't ship a preset browser like the synths — it's a container for samples. Typical sources:
- Core Library → Samples/Instruments → drag any drum or one-shot folder
- User-provided samples dropped into Simpler
- Sliced loops from the Sample editor → "Slice to New MIDI Track" creates a Drum Rack of Simplers

## When the user says…
- "Load this sample", "play this on a pad" → Simpler in One-Shot mode
- "Chop this loop", "slice this loop" → Simpler in Slice mode
- "Vocal chop", "single phrase pitched" → Simpler, Classic mode, with envelope
- "Make this kick play tuned" → Simpler in Classic mode, pitch via MIDI
- "Trap melody from a sample" → Simpler, Classic, transpose to taste, optional warp

## Agent workflow
1. `createMidiTrack` named for the role
2. `loadDevice` → `Simpler` (or drop the sample directly to create one)
3. Pick mode: Classic for melodic/sustained, One-Shot for drums, Slice for loops
4. `setDeviceParam` for sample Start, envelope ADSR, filter cutoff, and Voices (set to 1 + Retrigger for monophonic chops)
5. For drum use, wrap inside a Drum Rack instead — see drum-rack.md

## Simpler modes — when to pick which
- Classic: melodic playback, sustained notes, envelope/filter shaping. Default for chops and tonal one-shots.
- One-Shot: triggers full sample on note-on regardless of note length. Default for drums and FX impacts.
- Slice: auto-slices on transients (or grid). Default for loop-chopping workflows.

## Choosing Simpler vs alternatives
- Vs Sampler: Simpler for one sample; Sampler when you need many samples mapped across keys/velocities
- Vs Drum Rack: a single drum hit can live in a Simpler, but a full kit belongs in a Drum Rack (which uses Simplers internally per pad)
- Vs synth: Simpler when the source is a recording; synth when generating from scratch
- Practical default: if it's one .wav and not a full kit, start with Simpler
