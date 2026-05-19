---
id: program-a-reese-bass
title: Program a Reese bass from scratch
tags: [sound-design, bass, reese, walkthrough, wavetable]
synonyms: [reese, reese-bass, dnb-bass, neurofunk-bass, dubstep-reese, kevin-saunderson, detuned-bass]
intent: shape-sound-design
related: [wavetable, design-reese-bass, wavetable-synthesis-primer, lfo-and-modulation-fundamentals]
spv: []
---

## Target sound (what we're after)
A growling, evolving bass with audible movement — two slightly detuned sawtooth oscillators producing a beating "wobble" inside the timbre, often shaped by filter modulation and distortion. Named after Kevin Saunderson's 1988 track "Reese" (under his Reese alias), the sound became the defining bass of jungle, drum and bass, neurofunk, and modern dubstep.

## Reference tracks
- Original: Reese - Just Want Another Chance (1988)
- Jungle / DnB: Photek, Goldie, Calibre — almost any classic DnB bass roll
- Neurofunk: Noisia, Black Sun Empire, Mefjus
- Dubstep: Skream early work, modern Excision drops

## Step-by-step in Live 12
1. `createMidiTrack('Reese Bass')`
2. `loadDevice` → **Wavetable**
3. OSC 1:
   - Wavetable category: Basic, **Saw**
   - Position: 0
   - Coarse: 0, Fine: **-8 cents**
4. OSC 2:
   - Wavetable category: Basic, **Saw**
   - Position: 0
   - Coarse: 0, Fine: **+12 cents** (intentional asymmetric detune — Reese trademark)
   - Level: equal to OSC 1
5. Sub: optional Sub on (-12 semi, sine, level -6 dB) for low-end glue.
6. Unison: voices 2, detune 0.1, spread 0.2 (subtle — the inter-OSC detune is doing the heavy lifting).
7. Filter 1:
   - Type: LP24
   - Cutoff: 800 Hz
   - Resonance: 20%
   - Envelope amount: +15%
8. LFO 1:
   - Shape: Triangle
   - Rate: 1/8 sync (or free 3 Hz)
   - Routing: Filter 1 cutoff, depth 50%
9. Amp envelope:
   - Attack: 0 ms
   - Decay: 0 ms
   - Sustain: 100%
   - Release: 100 ms (short — keep the bass rhythmic)
10. Add **Saturator** after: Type Soft Sine, Drive 8 dB, Dry/Wet 100% — distortion is essential to the Reese.
11. Add **EQ Eight**: HP 12 dB at 35 Hz, low-shelf +2 dB at 80 Hz, narrow notch -3 dB at 300 Hz to clean mud.
12. Add **Auto Filter** (post-saturation): BP, cutoff 1.2 kHz, resonance 25%, LFO triangle 1/4 sync depth 30% — second layer of movement on top of synth's filter LFO.
13. Add **Utility**: Width 60% (slight stereo, never fully wide — bass must remain mostly mono).
14. Add **Multiband Dynamics** for low-band control: low band compressor ratio 3:1 to keep sub stable.

## Why this works (the synthesis principle)
Two saws detuned by 20 cents apart produce a beating frequency at the difference between them — roughly 1-2 Hz at typical bass pitches. That beat is what you hear as the "wobble inside the bass". Adding LFO modulation on the filter cutoff layers a faster, audible modulation on top, giving the Reese its characteristic growl. Saturation adds the upper harmonics that let the bass be heard on small speakers (without distortion, a Reese sounds anemic on phones and laptops). See [[wavetable-synthesis-primer]] for wavetable theory, [[lfo-and-modulation-fundamentals]] for the filter LFO motion, and [[oscillator-fundamentals]] for why saws are the right base waveform (every harmonic present, ready to be filtered and distorted).

## Variations
- **Classic jungle Reese**: less LFO depth (15%), more sub, no Auto Filter — pure detune wobble.
- **Modern neuro Reese**: heavy Saturator (15 dB drive), Auto Filter with deep LFO modulation, Multiband Dynamics aggressive on mids.
- **Dubstep "Reese growl"**: replace OSCs with a vocal wavetable, LFO 1/4 sync on Position depth 80%, heavy Drive.
- **Reese with movement automation**: clip envelope automating filter cutoff bar-by-bar so each bar has slightly different motion.

## Related concepts
[[wavetable-synthesis-primer]], [[lfo-and-modulation-fundamentals]], [[wavetable]], [[design-reese-bass]]
