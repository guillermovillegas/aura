---
id: melodic-techno
title: Melodic techno
tags: [genre, techno, electronic, dance]
synonyms: [melodic techno, afterlife, tale of us, melodic house & techno, organic house adjacent]
intent: shape-genre
related: [techno, deep-house, ambient]
spv: []
---

## What producers mean
Atmospheric, emotional techno popularized by the Afterlife label (Tale Of Us, Mathame, Mind Against, Anyma) and adjacent (Stephan Bodzin, Maceo Plex, ARTBAT, Massano). Slower than peak-time techno, melodic and harmonic where stripped techno is monochromatic. Long evolving arpeggiated synth lines, lush pads, cinematic builds, dramatic breakdowns — designed for festival main stages.

## Tempo & feel
- 120-124 BPM, sweet spot 122
- 4/4 four-on-the-floor with steady kick
- No swing — locked, hypnotic
- Patient, builds across 8 or 16-bar phrases, long tracks (7-9 minutes)

## Defining sonic elements
- Arpeggiated synths: 16th-note arpeggios with slow filter sweeps, in minor keys, evolve over 8-32 bars
- Lush pads: long evolving pads, often with stereo width and slow modulation
- Kick: punchy but warm, not as dry as standard techno
- Bass: rolling 16th-note sub or syncopated 8th, sidechained
- Risers/atmosphere: reverse cymbals, white noise sweeps, vocal pads, cinematic FX
- Breakdowns: dramatic, multi-bar, with the arpeggio filtered to silence and a slow reintroduction
- Vocals: ethereal female vocals, foreign-language phrases, sometimes spoken word

## How to evoke it with Live 12 stock devices
- Tempo: setTempo 122
- Arpeggiated lead: Wavetable with a saw + square wavetable, write 16th-note arpeggio across an octave in a minor key. Auto Filter LP cutoff automated slow (16 bars) from 200 Hz to 6 kHz. Apply `motion@filter`. Hybrid Reverb hall 3.5s 35% wet. Ping-Pong Delay 1/4 dotted 30% feedback.
- Pad: Wavetable with a vox or warm-saw wavetable, slow attack (2s), Auto Filter slow LFO 1/16 bar. Chorus + Hybrid Reverb hall 5s 40% wet.
- Kick: Drum Rack with warm punchy kick on C1, fourOnFloor. Apply `punchy@drums`. Saturator warm 3 dB.
- Bass: Operator sine + saw, 16th-note rolling pattern. Sidechain Compressor keyed from kick, 7 dB GR. Apply `rolling@bass`.
- Risers: Noise + Auto Filter envelope sweep over 8-16 bars at builds. Reverse cymbals via findSample "reverse cymbal" or reverse a sample manually.
- Breakdown: automate kick volume to silence at bar 65, leave pads + arpeggio with heavy reverb send for 16-32 bars, then drop.

## When to use
User says "melodic techno", "Afterlife", "Tale Of Us", "Anyma", "Stephan Bodzin", "ARTBAT", "cinematic techno", "emotional techno".

## When NOT to use
If they say "peak time techno" or "industrial techno" — harder, drier (use techno.md). If "ambient" — no kick (use ambient.md).
