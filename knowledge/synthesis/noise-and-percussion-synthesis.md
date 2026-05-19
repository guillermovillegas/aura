---
id: noise-and-percussion-synthesis
title: Noise and percussion synthesis
tags: [synthesis, theory, noise, drums, kick, snare, hat, primer]
synonyms: [noise, drum-synthesis, kick-synthesis, snare-synthesis, hat-synthesis, clap-synthesis, percussion]
intent: shape-synthesis
related: [oscillator-fundamentals, envelope-fundamentals, drum-synths, program-a-kick-from-scratch, program-a-snare]
spv: []
---

## Concept
Drum sounds are almost always two layers stitched together: a **tonal body** (a pitched element with a fast pitch-dropping envelope) plus a **noise transient** (a brief burst of filtered noise that provides the "click", "snap", or "tssss"). Different drums shuffle the recipe — kicks are mostly body, hats are mostly noise, snares are 50/50. Synthesizing drums from scratch lets you tune each layer to fit the track in a way a sample can't.

## Why it matters
Every classic drum machine (TR-808, TR-909, LinnDrum, DMX) is a collection of small subtractive synths. Understanding the recipe means you can match an 808 kick to your specific song's key, design a snare that doesn't clash with the vocal, and synthesize hats that sit in genre-specific frequency pockets. Sample packs lock you into one sound; synthesis lets you tune the drum to the track.

## How it sounds
- **Punchy kick**: tight, mid-forward, audible click attack.
- **Woofy kick**: long sub tail, low click — feels lazy, can compete with bass.
- **Tight snare**: short noise tail, prominent body — sits forward.
- **Thick snare**: longer noise, layered body, often reverb tail — feels live.
- **Crispy hat**: high-passed noise, very short — sits high and dry.
- **Open hat**: longer noise tail with slight pitched resonance.
- **Clap**: multiple noise bursts in quick succession (~10 ms apart) — gives the "many people clapping" effect.

## How to do it in Live 12
- **Drum Synths** (Suite): dedicated Drum Synth Kick, Snare, Tom, Cymbal, Hi-Hat, and Clap devices. Each is a 2-3 layer synth pre-wired for the drum type — tweak click level, body pitch, decay.
- **Operator** for from-scratch synthesis: sine carrier with fast pitch envelope (kick), or noise generator with fast amp envelope (hat).
- **Drum Rack** + Drum Synths: standard modern way to assemble a synthesized kit.
- **Drum Sampler / Sampler** for sample-based layering combined with Drum Synths for transients.
- See [[program-a-kick-from-scratch]] and [[program-a-snare]] for full walkthroughs.

## Common producer recipes
- **808 kick**: Operator, A sine carrier ratio 1, pitch envelope start +24 semi → 0 over 40 ms, amp envelope decay 1.2 s, Saturator after for grit. See [[program-a-808]].
- **909-style punchy kick**: Drum Synth Kick. Body pitch around 55 Hz, click level moderate, decay 200 ms, slight distortion.
- **Snare from scratch**: body = sine at 200 Hz with pitch envelope start +8 semi → 0 over 25 ms, decay 150 ms; noise = filtered noise band-passed at 4 kHz, envelope decay 200 ms. Layer with crossfade.
- **Hi-hat**: noise generator → high-pass filter 7 kHz → amp envelope decay 40 ms (closed) or 250 ms (open). Optional metallic ring mod for clave-like sparkle.
- **808 clap**: 4 noise bursts spaced 8 ms apart (use a Drum Rack with delays), filtered band-pass 1.5 kHz, short reverb to glue.
- **Tom**: sine body at 100-180 Hz with pitch envelope drop, no noise, decay 600 ms — pure body, no transient layer.

## Related concepts
[[oscillator-fundamentals]], [[envelope-fundamentals]], [[drum-synths]], [[program-a-kick-from-scratch]], [[program-a-snare]], [[program-a-808]]
