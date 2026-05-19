---
id: serum-to-wavetable
title: Serum to Live 12 Wavetable mapping
tags: [synth-mapping, serum, wavetable, mapping]
synonyms: [serum, xfer-serum, wavetable-equivalent, serum-port, port-from-serum]
intent: shape-synthesis
related: [wavetable, wavetable-synthesis-primer, vital-to-wavetable, massive-to-operator-or-wavetable]
spv: []
---

## Concept
Serum (Xfer Records) is the dominant third-party wavetable synth. Live 12's **Wavetable** instrument is the closest stock equivalent. Both share the same core paradigm — single-cycle waves stacked along a position axis with morphing — but Serum's deeper warp modes, advanced unison engine, and graphical wavetable editor exceed what Wavetable offers natively. This file maps the conceptual controls.

## Parameter mapping

| Serum | Wavetable (Live 12) | Notes |
|---|---|---|
| Oscillator A/B | OSC 1/2 | Wavetable has 2 oscillators; Serum has 2 wavetable + sub + noise. Use a Rack to add extra layers in Live. |
| Wavetable Position (WT Pos) | Position | 1:1 mapping. Modulate the same way. |
| Unison voices | Voices (up to 16) | Same concept, similar range. |
| Unison Detune | Detune | Same. |
| Unison Stack mode (Oct, M3, M7, etc.) | No direct equivalent | Workaround: use a MIDI Effect Rack with pitch offsets. |
| Warp mode (FM From A/B, Hard Sync, etc.) | Effect mode (FM, Classic, Modern, Sync, PW, Bend) | Wavetable has 5 Effect modes vs Serum's 12+. Most common warps are covered. |
| Sub oscillator | Use OSC2 set to Basic Sine | Slightly less convenient; no dedicated sub slot. |
| Noise oscillator | Use OSC2 Noise wavetable, or layer a Drum Sampler with noise | Wavetable doesn't have a dedicated noise generator. |
| Filters A/B with parallel/serial routing | Filter 1/2 with serial or parallel | 1:1 mapping; Wavetable has fewer filter types (no Serum-style flange/comb in the filter section but Auto Filter after the device covers most). |
| 4 envelopes + 4 LFOs + 4 macros | 3 envelopes + 2 LFOs + 8 macros (via Instrument Rack) | Serum has more modulators. Use Max for Live LFOs or Shaper if you need more. |
| Mod matrix (drag-drop) | Modulation matrix (right-click → Modulate, or in the Mod section) | Less visual but functional. |
| Effects rack (compressor, reverb, distortion, etc.) | Use Live's stock effects in an audio chain after | Serum's effects are built-in; Live's are after the synth device. |

## What Wavetable CAN match
- Supersaw leads — perfectly. 7 voices, 0.3 detune, 0.6 spread.
- Position-modulated pads — perfectly. Use Vocal/Choir wavetables and LFO on Position.
- Growl/wobble basses — yes, with LFO synced to filter or position.
- Reese basses — yes, with detuned saws and Auto Filter.
- Custom wavetables — yes, drag any .wav into Wavetable's oscillator slot.

## What Wavetable CAN'T match (be honest)
- Serum's drawing-based wavetable editor — Wavetable can import .wav, not edit graphically. Workaround: use Vital (free) or Serum to design, export as .wav, import.
- Serum's FX section depth (Hyper, Distortion modes, Multi-band compressor) — Live's stock FX cover most but not the integrated workflow.
- Serum's Chaos LFO and complex LFO shapes — Live's LFOs are simpler. Use Shaper M4L device for arbitrary shapes.
- Serum's 12+ warp modes — Wavetable has fewer.
- Serum's sub-octave / noise-osc slot convenience — needs a Rack workaround.

## Common producer recipes (Serum patch → Wavetable port)
- **"Splice supersaw lead"**: Serum's 1 OSC saw + 7 unison + detune 0.25 + spread 100% → Wavetable Basic Saw, 7 voices, Detune 0.3, Spread 0.6. Filter LP24. Identical.
- **"Cymatics growl bass"**: Serum vocal wavetable + LFO synced 1/4 → Position → Wavetable Vocal/Choir table, LFO1 sync 1/4 → Position depth 80%. Drive after.
- **"Frequent reese bass"**: Serum 2 OSC saws detuned + Auto Filter → Wavetable OSC1 saw + OSC2 saw, detune ±15 cents, Auto Filter after, LFO 1/8 sync.

## Related concepts
[[wavetable]], [[wavetable-synthesis-primer]], [[unison-and-supersaw]], [[vital-to-wavetable]]
