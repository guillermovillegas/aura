---
id: filter-fundamentals
title: Filter fundamentals
tags: [synthesis, theory, filter, primer]
synonyms: [filter, vcf, low-pass, high-pass, band-pass, notch, comb, resonance, cutoff, slope, ladder]
intent: shape-synthesis
related: [oscillator-fundamentals, subtractive-synthesis-primer, envelope-fundamentals]
spv: []
---

## Concept
A filter shapes the frequency content of a signal by attenuating some frequencies and letting others through. The **cutoff** is the frequency at which the filter starts acting; the **slope** is how steeply it cuts (12, 24, or 48 dB per octave); the **resonance** boosts frequencies near the cutoff, sometimes to the point of self-oscillation (the filter rings like a sine wave at the cutoff frequency).

## Why it matters
The filter is the single most-used sound-shaping tool in synthesis. Modulating the cutoff over time (filter envelope, filter LFO, mod wheel) is what creates 90% of the "movement" in synth patches. Filter character — Moog ladder vs SEM state-variable vs MS-20 — is what distinguishes synth flavors more than any other component. A great filter makes a mediocre oscillator sing; a flat filter makes the best oscillator sound sterile.

## How it sounds
- **Low-pass (LP)**: cuts highs, keeps lows. Closing it = sound gets darker/muddier. The default filter.
- **High-pass (HP)**: cuts lows, keeps highs. Cleans up mud, used on pads and percussion.
- **Band-pass (BP)**: passes only a narrow band around the cutoff. Telephone, wah, vocal-like effects.
- **Notch**: cuts a narrow band. Phaser-like effects, problem-frequency removal.
- **Comb**: a series of evenly spaced notches/peaks; produces metallic, flange-like resonance — the basis of Karplus-Strong physical modeling.
- **Slope**: 12 dB/oct is gentle (Juno-style softness); 24 dB/oct is the classic Moog ladder character; 48 dB/oct is surgical, sometimes sterile.
- **Resonance**: low values brighten the cutoff frequency; high values make the filter sing; self-oscillation turns the filter into a sine-wave oscillator.
- **Drive**: many filters can be overdriven at the input — adds harmonics, fattens, distorts. The "ladder filter overdrive" is half of what makes Moog basses fat.

## How to do it in Live 12
- **Drift, Analog, Wavetable, Operator** all have built-in multimode filters. Wavetable has two filters with serial or parallel routing.
- **Auto Filter** (FX): standalone filter with envelope follower, LFO, sidechain input. Use for filter movement on samples and drums.
- **EQ Eight**: technically a filter bank — its HP/LP/shelf modes act as filters with adjustable slope.
- **Drift's Cytomic filter** models several classic analog filters with selectable character.

## Common producer recipes
- **Filter sweep build**: Auto Filter LP, automate cutoff from 200 Hz → 20 kHz over 8 bars, resonance 25%. Standard build-up technique.
- **Vocal wah**: Auto Filter BP, LFO 1/8 sync, resonance 50%, on a sustained vocal.
- **Self-oscillating siren**: any filter LP, resonance maxed, automate cutoff in tempo with a LFO. The filter is the oscillator.
- **HP cleanup on pad**: HP 24 dB at 200 Hz on every pad — keeps the low-end clear for the bass.
- **Sidechain filter ducking**: Auto Filter HP, sidechain envelope follower from kick → cutoff. Pumps the high-pass open on every kick.

## Related concepts
[[oscillator-fundamentals]], [[envelope-fundamentals]], [[lfo-and-modulation-fundamentals]], [[subtractive-synthesis-primer]]
