---
id: oscillator-fundamentals
title: Oscillator fundamentals
tags: [synthesis, theory, oscillator, primer]
synonyms: [vco, oscillator, waveforms, saw, square, triangle, sine, noise, pwm, hard-sync, suboscillator]
intent: shape-synthesis
related: [filter-fundamentals, subtractive-synthesis-primer, pwm-and-classic-waveform-tricks, unison-and-supersaw]
spv: []
---

## Concept
An oscillator is the sound source of a synthesizer. It produces a periodic waveform at an audio-rate frequency. The waveform's shape determines its harmonic content (timbre); the frequency determines its pitch. The four classic shapes — sine, sawtooth, square, triangle — each have a distinct harmonic signature, and most synthesis builds on combinations and modulations of these.

## Why it matters
Picking the right starting waveform saves the filter from doing work it can't do. A sawtooth has every harmonic — you can subtract anything from it. A sine has only the fundamental — you can't make it brighter without distortion or FM. Beginners often default to saw for everything; experienced producers pick the waveform that already implies the timbre they want, then let the filter refine.

## How it sounds
- **Sine**: pure fundamental, no harmonics. Sub bass, FM operators, whistles, flute fundamentals. Sounds "round" and bass-heavy on its own; "thin" in solo melody contexts unless layered.
- **Triangle**: fundamental + odd harmonics, but heavily attenuated. Soft, mellow, slightly hollow. Flute-like leads, gentle basses.
- **Square / pulse (50% duty)**: odd harmonics only. Hollow, woody, clarinet-like at 50% pulse width.
- **Pulse (narrower duty, e.g. 25%)**: thinner, nasal, more harmonics. Bagpipes, Oberheim leads.
- **Sawtooth**: every harmonic, decreasing 1/N amplitude. Bright, buzzy, the canonical synth waveform. Strings, brass, leads.
- **Noise**: all frequencies at random amplitude. White noise (flat), pink noise (-3 dB/oct, more bass), used for hi-hats, snares, wind, breath.

## How to do it in Live 12
**Drift**, **Analog**, **Wavetable**, and **Operator** all expose waveform selectors. In Wavetable, the "Basic" wavetable category gives you the four classic shapes. In Operator, you pick a waveform per operator (sine + a handful of harmonic options). In Drift, you mix between waveforms continuously. In Analog, OSC1 and OSC2 each have shape selectors plus a sub-oscillator at -12 or -24 semitones.

Hard sync: one oscillator's phase is reset by another's cycle — produces aggressive, screaming harmonics. Available in Wavetable via the Sync Effect mode.

## Common producer recipes
- **Bright lead (saw)**: Drift, OSC saw, filter wide open, slight unison. Cuts through any mix.
- **Warm bass (saw + sub triangle)**: Analog, OSC1 saw, OSC2 triangle -12 semi, filter LP 200 Hz.
- **Hollow PWM pad**: Analog, OSC1 pulse, slow LFO modulating pulse width 30%. See [[pwm-and-classic-waveform-tricks]].
- **Hat from noise**: Drum Synth Hi-hat or Operator with noise generator, fast envelope, HP filter 6 kHz.
- **Sync lead**: Wavetable, OSC Sync effect mode, envelope on sync amount.

## Related concepts
[[filter-fundamentals]], [[unison-and-supersaw]], [[pwm-and-classic-waveform-tricks]], [[noise-and-percussion-synthesis]]
