---
id: wavetable-synthesis-primer
title: Wavetable synthesis primer
tags: [synthesis, theory, wavetable, primer]
synonyms: [wavetable, position-modulation, single-cycle, ppg, serum, vital, massive]
intent: shape-synthesis
related: [wavetable, oscillator-fundamentals, serum-to-wavetable, vital-to-wavetable]
spv: []
---

## Concept
A wavetable is a stack (or "table") of short single-cycle waveforms arranged along a position axis. The oscillator reads one waveform at a time, but you can sweep — or modulate — the read position to morph between them continuously. The result is an oscillator that can sound like a saw at position 0, a square at position 0.5, and a vocal formant at position 1, with smooth transitions between. Add unison (multiple detuned voices) and you get the modern hyperpop/EDM lead palette.

## Why it matters
Wavetable is the dominant modern synthesis paradigm. Serum (2014), Vital, Massive, and Live's Wavetable instrument are all wavetable engines. Their flexibility — any waveshape, animated by an LFO or envelope — makes them the first reach for evolving pads, supersaws, growl basses, and movement-heavy leads. If a track sounds modern, it probably has a wavetable somewhere.

## How it sounds
Animated, evolving, plastic, glassy, or aggressive — depends entirely on the table and the modulation. Wavetables sit between subtractive (when the position is static) and granular (when the position scrubs fast). Their signature is **motion**: a wavetable held still is just a static waveform; a wavetable with the position automated is a living thing.

## How to do it in Live 12
**Wavetable** is the dedicated device. Each oscillator has a wavetable selector (Basic, Collection, or user-imported .wav), a Position knob, and an Effect (FM, Sync, PW, Bend, Warp) that further shapes the wave. Two oscillators, two LFOs, two envelopes, a mod matrix, and dual filters. Unison: up to 16 voices with Detune, Spread, and several modes (Classic, Shimmer, Noise, Phase Sync).

Modulate Position with an LFO (slow, 0.2 Hz) for evolving pads, with an envelope for plucky timbral attacks, or with the mod wheel for live expression.

## Common producer recipes
- **Supersaw lead**: Wavetable, OSC1 Basic > Saw, voices 7, Detune 0.3, Spread 0.6, Effect off, filter LP24 cutoff 8 kHz, slight filter envelope. See [[program-a-supersaw-lead]].
- **Evolving pad**: Wavetable, OSC1 a complex table (e.g., Collection > Choir Vox), LFO1 triangle 0.1 Hz → Position depth 50%, slow attack 800 ms, big reverb.
- **Growl bass**: Wavetable, OSC1 a vocal/formant table, LFO triangle synced 1/4 → Position depth 80%, filter LP with envelope, distortion after.
- **Reese bass**: Two saw oscillators detuned, slight Position drift, Auto Filter with LFO, saturator. See [[program-a-reese-bass]].

## Related concepts
[[oscillator-fundamentals]], [[unison-and-supersaw]], [[lfo-and-modulation-fundamentals]], [[wavetable]]
