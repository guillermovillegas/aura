---
id: ambient
title: Ambient
tags: [genre, ambient, electronic, atmospheric]
synonyms: [ambient, drone, textural, atmospheric, beatless, Eno-style, soundscape, generative, dark ambient, ambient pad]
intent: shape-genre
related: [lo-fi-beats, indie-electronic]
spv: []
---

## What producers mean
Slow, evolving, often beatless music built on sustained tones, pads, drones, and field recordings. The focus is texture and space rather than rhythm or hook. When the user says "more ambient", they typically want: drums pulled back or removed, more reverb, slower evolution, more atmospheric layers. Compared to lo-fi-beats, ambient strips the beat; compared to indie-electronic, it removes the song structure.

## Tempo & feel
- 50-80 BPM if metered; often free-time / no tempo grid
- No fixed time signature requirement; drones don't need beats
- If beats exist, they're sparse — single kick every 2 bars, soft pulse, or generative

## Defining sonic elements
- Pads: long-attack, long-release evolving timbres; multi-octave layered
- Drones: sustained low/mid tones, slowly modulated, often the bedrock
- Field recordings: rain, wind, birds, room tone, water, processed reversed sounds
- Reverb-as-instrument: huge tails, sometimes longer than the source, blurring everything together
- Movement: slow LFOs on filter cutoff, pitch, panning — change measured in 30s+ intervals
- Arrangement: 4-10+ minute pieces, gradual layer additions, no drops, no hook

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 60 (or unmetered); if removing drums, use Auto Filter low-pass to fade them out under 100 Hz
- Pads: Wavetable with slow attack (2-4s) and slow release (5-8s); two oscillators detuned ±10 cents; Chorus-Ensemble Classic 40%
- Reverb: Hybrid Reverb convolution mode, 8-15s decay, 60% wet, predelay 100 ms; apply on a send so multiple sources share the space
- Drones: Operator on pure sine + low triangle, sustained MIDI; LFO device modulating Filter cutoff at 0.05 Hz
- Texture: Simpler loaded with a field recording, looped, EQ Eight low-pass 5 kHz
- Movement: Auto Pan slow rate (0.1 Hz) on pads for stereo drift
- Saturation: Saturator Soft Sine 1-2 dB for warmth without obvious color; apply `warm@vocal` on any vocal element
- Optional grit: Erosion at very low amount for analog tape feel

## When to use
User says "ambient", "more atmospheric", "less drums", "drone", "soundscape", "Eno", "background", "more space".

## When NOT to use
If they still want a beat — that's lo-fi-beats or indie-electronic. If they want "dark and heavy" with drums — that's not ambient even if atmospheric.
