---
id: vital-to-wavetable
title: Vital to Live 12 Wavetable mapping
tags: [synth-mapping, vital, wavetable, mapping]
synonyms: [vital, vital-audio, vital-synth, vital-port, matt-tytel]
intent: shape-synthesis
related: [wavetable, wavetable-synthesis-primer, serum-to-wavetable]
spv: []
---

## Concept
Vital (Matt Tytel) is a modern, free wavetable synth that competes feature-for-feature with Serum and exceeds it in modulation flexibility and text-to-wavetable generation. Live 12's **Wavetable** covers the basics of Vital's signal flow but lacks several signature Vital features (text-to-wavetable, randomization, deep modulator-on-modulator routing). Map by intent, not patch-for-patch.

## Parameter mapping

| Vital | Wavetable (Live 12) | Notes |
|---|---|---|
| 3 OSCs + Sampler + 2 noise + Sub | 2 OSCs | Use Instrument Rack with multiple Wavetables to match the layer count. |
| Wavetable Frame | Position | 1:1. |
| Spectral/Phase/Transpose warp | Effect mode (FM, Sync, PW, Bend, Classic, Modern) | Vital's warps are wider than Wavetable's; pick the closest mode. |
| Unison (up to 16 voices, multiple modes) | Unison (up to 16 voices, Classic/Shimmer/Noise/Phase Sync) | Close match. |
| 2 filters with many models (Ladder, Diode, Phaser, Comb, Formant) | Wavetable 2 filters (Clean, OSR, MS2, SMP, PRD; Lowpass/Highpass/Bandpass) | Less variety; Comb and Formant not directly available — use Auto Filter or post-fx. |
| 8 LFOs + 6 envelopes + macros + random + step seq | 2 LFOs + 3 envelopes + macros | Fewer modulators. Compensate with Max for Live LFOs. |
| Modulation routing (drag-drop, depth, morph) | Right-click → Modulate | Less flexible visually but functional. |
| Text-to-wavetable | Not available | No equivalent. Generate in Vital, export .wav, import. |
| Randomization (random patch / random wavetable) | Not available | Manual. |
| Effects (Chorus, Compressor, Distortion, EQ, Filter, Flanger, Phaser, Reverb, Delay) | Live stock effects post-synth | All available, separate devices. |

## What Wavetable CAN match
- Wavetable position modulation pads — yes.
- Supersaw and detuned lead — yes.
- Wavetable bass with LFO on Position — yes.
- Filter sweep leads — yes.
- Most genre-typical sounds (lo-fi, EDM, hyperpop, ambient) — yes.

## What Wavetable CAN'T match
- **Text-to-wavetable**: you type "robotic vocal" and Vital generates a table. No Live equivalent. Workaround: generate in Vital (free), export as .wav, import into Wavetable.
- **Step sequencer as modulator**: Vital has a step LFO; Live needs Shaper M4L or drawn automation.
- **Random modulators**: Vital's Random source has no direct Live counterpart — use S&H LFO as approximation.
- **Spectral warp depth**: Vital's spectral morph has more nuance than Wavetable's Effect modes.
- **Deep modulator-on-modulator routing**: Vital lets you modulate a modulator's depth easily; Live's mod matrix supports this less elegantly.

## Common producer recipes (Vital patch → Wavetable)
- **Vital ambient pad**: complex wavetable + LFO on Frame + Reverb → Wavetable, custom .wav imported from Vital, LFO1 triangle 0.1 Hz → Position depth 60%. Hybrid Reverb hall.
- **Vital hyperpop lead**: 16 voices, max detune, position automation → Wavetable 16 voices, Detune 0.7, Spread 1.0, Unison Shimmer. Automate Position in clip envelope.
- **Vital text-to-wavetable "robot voice" lead**: generate the table in Vital, export, import into Wavetable. Match.

## Related concepts
[[wavetable]], [[wavetable-synthesis-primer]], [[serum-to-wavetable]]
