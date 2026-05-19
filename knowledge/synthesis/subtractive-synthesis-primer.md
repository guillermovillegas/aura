---
id: subtractive-synthesis-primer
title: Subtractive synthesis primer
tags: [synthesis, theory, subtractive, primer]
synonyms: [subtractive, analog-synthesis, vca, vcf, vco, moog-style, ms20-style, juno-style]
intent: shape-synthesis
related: [oscillator-fundamentals, filter-fundamentals, envelope-fundamentals, analog, drift, subtractive-vs-fm-decision]
spv: []
---

## Concept
Subtractive synthesis starts with a harmonically rich waveform — usually a sawtooth, square, or pulse — and removes (subtracts) frequencies with a filter to sculpt the timbre. The classic signal path is: oscillator(s) → mixer → filter → amplifier, with envelopes and LFOs modulating the filter cutoff, amplifier level, and pitch. Everything you hear is shaped by what the filter lets through.

## Why it matters
This is the lingua franca of analog synthesis. Moog, ARP, Sequential, Roland Juno/Jupiter, Korg MS-20 — all subtractive. Most "warm", "fat", "vintage", or "analog" sounds come from this topology. If a producer says "warm pad", "fat bass", or "classic synth lead", they almost always mean a subtractive patch. Understanding it is the prerequisite to understanding every other engine, because FM, wavetable, and physical modeling all borrow the filter/envelope/amp stage.

## How it sounds
Warm, smooth, harmonically continuous. A sawtooth through a resonant low-pass filter is the iconic synth sound — buzzy when open, woody and muted when closed, vocal and singing when the resonance is high near self-oscillation. Subtractive sounds tend to be stable, predictable, and musically forgiving: they sit easily in mixes and respond to filter automation in a way the ear has been trained on for 60 years.

## How to do it in Live 12
Reach for **Analog** (the dedicated two-oscillator analog model) or **Drift** (lighter, more modern subtractive). Both have OSC1 + OSC2, a multimode filter, ADSR envelopes for filter and amp, and LFO modulation. **Wavetable** can also do subtractive if you pick a Basic waveform and ignore the wavetable position. **Operator** is a poor choice for subtractive — its sines lack the harmonics to subtract from.

Path in Drift: Oscillator → Filter (Ladder, LP, 24 dB) → Amp envelope. Mod filter cutoff with the filter envelope (positive amount) for the classic "filter sweep on each note" character.

## Common producer recipes
- **Juno-style pad**: Analog, OSC1 saw, OSC2 saw detuned +7 cents, filter LP24 cutoff 1.2 kHz, resonance 15%, amp attack 600 ms, release 1.5 s, chorus on. Slow LFO (0.3 Hz, triangle) modulating OSC2 pitch by 3 cents for drift.
- **Moog-style bass**: Analog, OSC1 saw, OSC2 square -12 semitones (sub), filter LP24 cutoff 250 Hz, resonance 25%, filter envelope amount 40%, decay 200 ms — gives the classic "wow" pluck.
- **MS-20 acid lead**: Drift, OSC saw, filter HP+LP combo (or LP with high resonance ~70%), filter envelope decay 300 ms, lots of glide, automate cutoff with the mod wheel.

## Related concepts
[[oscillator-fundamentals]], [[filter-fundamentals]], [[envelope-fundamentals]], [[lfo-and-modulation-fundamentals]], [[subtractive-vs-fm-decision]]
