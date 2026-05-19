---
id: program-a-supersaw-lead
title: Program a supersaw lead from scratch
tags: [sound-design, lead, supersaw, walkthrough, wavetable]
synonyms: [supersaw, super-saw, trance-lead, edm-lead, jp-8000, festival-lead]
intent: shape-sound-design
related: [wavetable, design-supersaw-lead, wavetable-synthesis-primer, unison-and-supersaw]
spv: []
---

## Target sound (what we're after)
A wide, lush, anthemic lead built from 7 detuned sawtooth voices spread across the stereo field — the JP-8000 supersaw popularized in late-90s trance and now ubiquitous in EDM, future bass, hands-up, and festival big-room. Bright, slightly chorused without an actual chorus effect, sits up top, cuts through the mix.

## Reference tracks
- Trance: Tiësto - Adagio for Strings, ATB - 9 PM
- EDM big-room: Hardwell, Martin Garrix - Animals lead
- Future bass: Flume, San Holo, Illenium leads
- Hands-up / modern dance pop

## Step-by-step in Live 12
1. `createMidiTrack('Supersaw Lead')`
2. `loadDevice` → **Wavetable**
3. OSC 1:
   - Wavetable category: Basic
   - Wavetable: **Saw**
   - Position: 0 (just the saw, no morph)
   - Effect mode: off
4. OSC 1 Unison:
   - Voices: **7**
   - Mode: **Classic**
   - Detune: **0.3** (lights up the beating without going out of tune)
   - Spread: **0.6** (wide but not max — leaves some center)
5. OSC 2: off (single supersaw is canonical; layer if needed in a Rack).
6. Filter 1:
   - Type: LP24, Clean
   - Cutoff: 8 kHz (open enough to be bright)
   - Resonance: 10%
   - Envelope amount: +20% from filter envelope
7. Filter Envelope (Env 2):
   - Attack: 5 ms
   - Decay: 400 ms
   - Sustain: 60%
   - Release: 300 ms
8. Amp envelope:
   - Attack: 10 ms (small ramp to soften the start)
   - Decay: 0 ms
   - Sustain: 100%
   - Release: 400 ms
9. Add **EQ Eight** after Wavetable: HP 12 dB at 80 Hz (clean up low-mid mud that 7 detuned voices generate).
10. Add **Chorus-Ensemble** (subtle, 20% wet) to add motion without doubling the unison artifacts.
11. Add **Hybrid Reverb**: Hall, decay 2.5 s, dry/wet 25%, predelay 20 ms.
12. Add **Ping Pong Delay**: 1/4 dotted, feedback 30%, dry/wet 18%.
13. Optional: **Glue Compressor** after, ratio 2:1, threshold -12 dBFS, fast attack — glues the unison voices.

## Why this works (the synthesis principle)
Seven detuned saws at ±0.3 cents each produce beating frequencies (the slight pitch differences create amplitude modulation between voices) that the ear interprets as chorus, lushness, and width. Spread 0.6 distributes the 7 voices across the stereo field — pan positions roughly -100%, -67%, -33%, 0%, +33%, +67%, +100%. The detune amount matters: too little (0.1) sounds like a flat saw; too much (0.7+) sounds drunk and out of tune. The 80 Hz high-pass after the synth removes the low-mid pile-up that unison creates — sub frequencies on a wide unison patch phase-cancel in mono. See [[unison-and-supersaw]] and [[wavetable-synthesis-primer]] for the underlying theory.

## Variations
- **Hyperpop wash**: voices 16, detune 0.7, spread 1.0, unison Shimmer mode. Almost noise.
- **Trance lead with sync sweep**: change Effect mode to Sync, automate Effect amount from 0 → 0.6 over 2 bars for the classic "rising lead" sweep.
- **Future-bass detuned**: add a second Wavetable in a Rack pitched +7 semitones (perfect fifth) and -5 semitones, balance to taste.
- **Big-room stab**: shorten amp release to 120 ms, decay 100 ms sustain 0% — short stabby version.
- **Soft pluck supersaw**: amp attack 5 ms, decay 250 ms, sustain 0%, release 250 ms.

## Related concepts
[[wavetable-synthesis-primer]], [[unison-and-supersaw]], [[wavetable]], [[design-supersaw-lead]]
