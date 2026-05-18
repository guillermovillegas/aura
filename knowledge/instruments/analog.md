---
id: analog
title: Analog (legacy subtractive synth)
tags: [instrument, synth, analog, subtractive, legacy]
synonyms: [analog, legacy analog, sem, prophet-style, two-oscillator, classic subtractive]
intent: shape-instrument
related: [drift, wavetable, operator, bass, warm-vintage]
spv: []
---

## What it is
Analog is Live's original analog-modeling synth: two oscillators (sine/saw/square/triangle/noise), two multimode filters with discrete OTA and SEM-style flavours, two amp envelopes, two LFOs, and a routing matrix that can feed oscillators or noise into either filter in series or parallel. Compared to Drift it is older, denser-feeling, and has a slightly grittier filter character. The reason to pick Analog over Drift is filter colour — Analog's filter is rougher and resonates harder, which suits aggressive analog leads and acid lines.

## When to reach for it
- Classic 2-oscillator analog basses with a SEM-like filter bite
- Acid lines where the filter needs to scream — Analog's resonance self-oscillates more usefully
- Aggressive analog leads with a touch more grit than Drift provides
- Polysynth pads when the producer wants a denser, slightly less "clean" pad than Drift
- Filter FM and audio-rate filter modulation (Analog's filter responds well to fast modulation)
- Patches where parallel filter routing matters (high/low split, or two flavours of filter at once)

## Key parameters that matter
- OSC1/OSC2 Shape, Sub, Sync, PWM — basic timbre
- Filter Type per filter (LP12/LP24/HP/BP/Notch) and Slope
- Filter Drive — the OTA model gets aggressive here; pushing past 0.5 changes the colour considerably
- Filter Routing (Serial, Parallel, Split) — Parallel is rare and powerful for stacked timbres
- LFO destinations — Analog's matrix is more rigid than Drift's, plan routing first
- Vibrato section — separate from LFO, useful for analog-style pitch wobble

## Signature sounds
Acid 303-style filter screams, gritty SEM lead, dense Prophet-5 pad, parallel-filter dub bass, aggressive resonant lead with fast envelope on cutoff.

## Live 12 stock recipes
- Acid 303 Line: OSC1 Saw level 0 dB, OSC2 off, Filter 1 LP24 Cutoff 400 Hz Res 0.85 Drive 0.3, Env 1 to cutoff +40%, Decay 200 ms, Glide 60 ms, mono voice.
- SEM Lead: OSC1 Saw, OSC2 Saw detuned -7 cents, both into Filter 1 LP12 Cutoff 1.8 kHz Res 0.4 Drive 0.4, Env 1 attack 5 ms decay 600 ms sustain 0.6.
- Dense Prophet Pad: OSC1 Saw, OSC2 Square PWM 0.45, parallel filter routing — Filter 1 LP24 Cutoff 1.2 kHz, Filter 2 HP Cutoff 250 Hz, Unison 4 detune 12 cents, Amp env attack 400 ms release 1.4 s.

## Pitfalls
- Drift is usually the better default in Live 12 — only pick Analog when its filter character is specifically wanted
- The matrix is less flexible than Wavetable's drag-and-drop; complex modulation routings can hit limits
- Higher polyphony is CPU-heavier than Drift; cap voices for pads
- Filter Drive past 0.7 introduces audible clipping artifacts that can be intentional or unwanted

## Related instruments
- Drift — the modern default for analog-modeling work; lighter, cleaner, ships with Intro
- Wavetable — when modulation depth or wavetable movement is the point
- Bass — for one-knob preset-driven analog bass when you don't need full synth control
