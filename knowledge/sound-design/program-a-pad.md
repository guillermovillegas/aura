---
id: program-a-pad
title: Program a pad from scratch
tags: [sound-design, pad, walkthrough, wavetable]
synonyms: [pad, evolving-pad, lush-pad, ambient-pad, atmosphere, wash, soundscape]
intent: shape-sound-design
related: [wavetable, design-pad, wavetable-synthesis-primer, lfo-and-modulation-fundamentals]
spv: []
---

## Target sound (what we're after)
A slow-attack, sustained, harmonically rich sound that fills the background of a track — the harmonic glue under leads, vocals, and rhythm. Modern pads breathe: their timbre evolves slowly over multiple bars via wavetable position or filter modulation, not just sit as a static drone. Reverb and stereo width are essential — pads should feel wide, deep, and three-dimensional.

## Reference tracks
- Future bass: Flume, ODESZA — animated wavetable pads under drops
- Ambient: Brian Eno, Stars of the Lid — slow-evolving textures
- Synthwave: The Midnight, FM-84 — classic warm analog pads
- House: deep-house chord pads in any Larry Heard production

## Step-by-step in Live 12
1. `createMidiTrack('Pad')`
2. `loadDevice` → **Wavetable**
3. OSC 1:
   - Wavetable: pick from **Collection → Vocal/Choir** category (e.g., "Choir Vox") for an evolving table. For warmer/simpler, use Basic Saw.
   - Position: 0.3 (starting position; LFO will move it)
   - Effect mode: Bend, amount 20% (gentle formant motion)
4. OSC 1 Unison:
   - Voices: 5
   - Detune: 0.2
   - Spread: 0.7
5. OSC 2:
   - Wavetable: Basic Saw
   - Coarse: -12 semitones (one octave below)
   - Level: -6 dB (sub layer for warmth)
   - Unison: 2 voices, detune 0.1, spread 0.0 (mono sub)
6. Filter 1:
   - Type: LP24
   - Cutoff: 4 kHz
   - Resonance: 5%
7. LFO 1:
   - Shape: Triangle
   - Rate: **0.1 Hz** (very slow — about 10 seconds per cycle)
   - Routing: OSC 1 Position, depth 50%
8. LFO 2:
   - Shape: Sine
   - Rate: 0.15 Hz
   - Routing: Filter cutoff, depth 30%
9. Amp envelope:
   - Attack: **800 ms** (slow swell in)
   - Decay: 0 ms
   - Sustain: 100%
   - Release: **3000 ms** (long tail)
10. Add **EQ Eight**: HP 12 dB at 120 Hz (pads occupy mid-to-high range; let bass handle low end), gentle low-shelf -2 dB at 250 Hz to reduce mud, bell +1 dB at 8 kHz for air.
11. Add **Chorus-Ensemble**: rate 0.4 Hz, amount 30%, dry/wet 25% — adds further movement and width.
12. Add **Hybrid Reverb**: Hall, decay **4.5 s**, dry/wet **40%**, predelay 40 ms.
13. Add **Ping Pong Delay**: 1/2 sync, feedback 35%, dry/wet 20%, filter HP at 400 Hz on the delay return so the delays don't muddy the low end.
14. Optional **Utility**: Width 110% (slight extra widening via M/S processing).

## Why this works (the synthesis principle)
A pad needs three things: a slow attack envelope (so the sound fades in instead of striking), harmonic richness (multiple oscillators with detune so the sound has body, not a thin sine), and continuous modulation (the LFO on Position keeps the timbre evolving — without this, pads die in the mix after a few bars). The 800 ms attack is the canonical pad attack — slow enough to feel like a swell, fast enough to be musical at moderate tempos. The 3-second release lets pads bloom into the reverb on note-off, creating that "still ringing after the chord changes" feel. Wavetable position modulation by a slow LFO is the modern signature: every 10 seconds, the harmonic content of the pad shifts subtly. See [[wavetable-synthesis-primer]] and [[lfo-and-modulation-fundamentals]] for the underlying motion theory.

## Variations
- **Warm analog pad (Juno-style)**: replace Wavetable with **Analog**, OSC1 saw, OSC2 saw +5 cents, slow attack, built-in chorus on. Less evolution, more warmth. See [[diva-to-analog]].
- **Cinematic frozen pad**: replace OSC1 with **Granulator III** loaded with a vocal "ahhh" sample. Grain size 150 ms, density 30, slow position drift. See [[granular-synthesis-primer]].
- **Bright shimmer pad**: add a second pitched +12 semi or +19 semi pad layer in an Instrument Rack — gives the "shimmer reverb" sparkle without an external shimmer.
- **Dark drone pad**: lower filter cutoff to 1.5 kHz, remove the higher OSC1 LFO depth, longer release 6 s.
- **Pluck-pad hybrid**: amp attack 50 ms with decay 800 ms to sustain 60% — has a slight initial pluck then sustains as a pad.

## Related concepts
[[wavetable-synthesis-primer]], [[lfo-and-modulation-fundamentals]], [[wavetable]], [[design-pad]]
