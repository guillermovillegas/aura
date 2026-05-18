---
id: ambient-music
title: Ambient music
tags: [genre, experimental]
synonyms: [ambient music]
intent: shape-genre
related: [dark-ambient, drone-music, lowercase-music, intelligent-dance-music]
spv: []
---

## What producers mean
Ambient music is a genre of music that emphasizes tone and atmosphere over traditional musical structure or rhythm. Cultural origins: 1960s–70s, Jamaica (dub music), Japan and United Kingdom.

## Tempo & feel
- Tempo unconfirmed — start at 120 BPM and adjust to reference tracks.
- 4/4, four-on-the-floor common; swing 50-54% depending on style.

## Defining sonic elements
- Reference recordings, not formal infobox data, are the best guide for Ambient music.

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 120 (or unmetered); if removing drums, use Auto Filter low-pass to fade them out under 100 Hz
- Pads: Wavetable with slow attack (2-4s) and slow release (5-8s); two oscillators detuned ±10 cents; Chorus-Ensemble Classic 40%
- Reverb: Hybrid Reverb convolution mode, 8-15s decay, 60% wet, predelay 100 ms; apply on a send so multiple sources share the space
- Drones: Operator on pure sine + low triangle, sustained MIDI; LFO device modulating Filter cutoff at 0.05 Hz
- Texture: Simpler loaded with a field recording, looped, EQ Eight low-pass 5 kHz
- Movement: Auto Pan slow rate (0.1 Hz) on pads for stereo drift
- Saturation: Saturator Soft Sine 1-2 dB for warmth without obvious color; apply `warm@vocal` on any vocal element
- Optional grit: Erosion at very low amount for analog tape feel
- Derived from `knowledge/genres/ambient.md`; adjust to taste.

## When to use
User says "ambient music" — or names a defining artist of the style.

## When NOT to use
If the user names a specific subgenre (Dark ambient, Drone music, Lowercase (music)), pick that file instead — they carry distinct production cues.

<!-- source: https://en.wikipedia.org/wiki/Ambient_music -->
