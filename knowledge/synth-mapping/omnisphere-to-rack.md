---
id: omnisphere-to-rack
title: Omnisphere to Live 12 Instrument Rack mapping
tags: [synth-mapping, omnisphere, spectrasonics, rack, mapping]
synonyms: [omnisphere, spectrasonics-omnisphere, omnisphere-port, multi-engine-synth]
intent: shape-synthesis
related: [instrument-rack, granulator-iii, sampler, wavetable, operator]
spv: []
---

## Concept
Spectrasonics Omnisphere is a multi-engine instrument: it combines a vast sample library (~14,000 sounds), wavetable synthesis, granular synthesis, FM, and a wide effects rack into a single plugin. There is no single Live 12 device that maps to it. Instead, map **by intent**: identify what Omnisphere patch type the user wants (pad, cinematic, ethnic texture, bass, lead), and assemble a matching **Instrument Rack** from Live's stock devices.

## Mapping by patch type

| Omnisphere patch type | Live 12 Rack recipe |
|---|---|
| Lush evolving pad | Wavetable (vocal/choir table, LFO on Position) → Hybrid Reverb hall 4 s → optional Drift layer for warmth |
| Cinematic / trailer texture | Granulator III (load a long sample) → Hybrid Reverb convolution → Delay → automation on position/density |
| Ethnic / world texture (sitar, koto, gamelan) | Sampler (load instrument multisample) → Tuning device for microtonal → light Reverb |
| Vintage analog bass | Analog OSC saw + sub → Saturator → optional Drum Sampler kick layer |
| Hybrid pad-with-pluck attack | Rack: Wavetable pad chain + Operator pluck chain, balance with chain volumes |
| Granular textural bass | Granulator III on a bass sample, slow scrub → LP filter → Drive |
| Organic / breathy lead | Tension bowed model → light Reverb → EQ for air |
| Big EDM lead | Wavetable supersaw → Multiband Dynamics → Hybrid Reverb |
| Drone / ambient bed | Wavetable static with slow LFO → Drift layer for harmonic richness → long Reverb |

## Building the Rack — workflow
1. Create MIDI track.
2. Drop an **Instrument Rack** on the track.
3. Add chains: one per layer Omnisphere would have used (e.g., Pad chain + Pluck chain + Sub chain).
4. Each chain gets the appropriate stock instrument (Wavetable, Operator, Granulator III, Sampler, etc.).
5. Add post-effects per chain (filter, drive, EQ).
6. Add Macros to control cross-chain parameters (Filter on all chains, Reverb mix, Layer balance).
7. Apply send-style master reverb after the Rack output for cohesion.

## What a Rack CAN match
- The *layering depth* of Omnisphere — yes, by stacking chains.
- The *spectral richness* — close, with thoughtful Wavetable + Granulator combinations.
- The *modulation flexibility* — Live's per-device modulators are good enough for most pads and textures.

## What a Rack CAN'T match
- Omnisphere's sample library scale — 14,000 patches is not replicable. Sample libraries (e.g., Splice, Spitfire LABS) extend the palette.
- Omnisphere's "Steam Engine" granular re-synthesis depth — Granulator III is competent but simpler.
- The instant gratification of preset browsing — Live's preset count is smaller per device.
- Omnisphere's unified effects routing — multi-chain Racks get complex; Omnisphere keeps it tidy in one window.

## Common producer recipes (Omnisphere patch → Rack)
- **"Cinematic Trailer Pad"**: Rack with two chains. Chain 1: Wavetable, Vocal/Choir table, Position LFO 0.05 Hz depth 70%. Chain 2: Granulator III on an orchestral sustain sample, grain size 200 ms, density 40, slow position drift. Post: Hybrid Reverb hall 6 s 35% wet, Saturator soft sine.
- **"Ethnic Sitar Texture"**: Sampler with a sitar multisample → Tuning device set to a raga scale → Reverb plate.
- **"Hybrid Bass with Attack"**: Rack. Chain 1: Operator pluck (algo 1, short modulator decay). Chain 2: Wavetable sub sine. Macro balances chain volumes. Saturator after.
- **"Ambient Drone"**: Rack. Chain 1: Wavetable static complex wavetable. Chain 2: Drift with detuned oscillators for warmth. Post: Hybrid Reverb 8 s, Delay 1/2 with feedback, EQ HP at 80 Hz.

## Related concepts
[[instrument-rack]], [[granulator-iii]], [[sampler]], [[wavetable]], [[operator]], [[granular-synthesis-primer]]
