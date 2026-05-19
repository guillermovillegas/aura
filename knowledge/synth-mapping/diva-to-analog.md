---
id: diva-to-analog
title: Diva to Live 12 Analog mapping
tags: [synth-mapping, diva, u-he, analog, mapping]
synonyms: [diva, u-he-diva, analog-modeling, juno-port, moog-port, jp-port]
intent: shape-synthesis
related: [analog, drift, subtractive-synthesis-primer]
spv: []
---

## Concept
U-he Diva is the gold standard for analog modeling — it emulates circuit behavior (oscillator drift, filter saturation, envelope curves) of classic Minimoog, Juno, Jupiter, Roland SH, and MS-20 hardware. Live 12's **Analog** instrument is a more general two-oscillator analog model; it covers the same conceptual territory but with less faithful circuit emulation. **Drift** is a lighter modern analog that nails the analog feel for many tasks too. Map by patch intent.

## Parameter mapping

| Diva | Analog (Live 12) | Notes |
|---|---|---|
| OSC model select (Triple VCO, Dual VCO, DCO, etc.) | Fixed: 2 OSCs, classic shapes | Diva models the specific circuit; Analog is generic. |
| OSC1/2 shape (saw, square, triangle, sine, noise) | OSC1/2 shape | 1:1. |
| Sub oscillator | Sub osc in Analog (-12 or -24 semi) | 1:1. |
| Filter model (Ladder, Cascade, Multimode, Bite, Uhbie) | Filter type select (LP12/LP24/HP/BP/Notch) + selectable character | Less variety; Drift's Cytomic models are closer to circuit-modeled. |
| Envelopes (Analog, Digital, AHD modes) | ADSR envelopes | Single envelope style, no AHD mode. |
| 2 LFOs | 1-2 LFOs (Analog has 2) | 1:1. |
| Effects (Chorus, Phaser, Plate, Delay) | Live stock effects post-synth | Equivalent, just separate devices. |
| Drift / circuit instability | Slight detune + LFO on pitch + Drift instrument | Workaround for vintage instability. |
| Voice modes (Mono, Poly Legato, Unison) | Polyphony settings | Standard. |
| Trim / output saturation | Add Saturator after | Manual. |

## What Analog (or Drift) CAN match
- Juno-style polysynth pad — yes, Analog with chorus or Drift with built-in chorus emulation. Very close.
- Moog-style bass — yes, Analog 2 OSC saw + sub triangle, filter LP24 with resonance.
- Jupiter-style brass — yes, 2 OSCs detuned, filter envelope, slight chorus.
- MS-20 lead — yes, Analog HP+LP filter combo, high resonance.
- Classic analog warmth and movement — close, but not bit-identical to Diva.

## What Analog/Drift CAN'T match
- Diva's circuit-level detail (filter nonlinearities, oscillator zero-delay feedback, exact envelope curves) — Live's models are simpler. The sounds are close, not identical.
- Diva's per-OSC PWM with audio-rate modulation depth — Analog's PWM is more limited.
- Diva's "Trimmers" page that lets you adjust component drift — no equivalent.
- The intangible "this sounds like the real hardware" — Diva is genuinely closer to a Juno than Analog is.

## Common producer recipes (Diva patch → Analog/Drift)
- **Juno-style pad**: Diva HS-N model + chorus → Analog, OSC1 saw, OSC2 saw +5 cents, filter LP24 cutoff 2 kHz, slow attack 600 ms, Chorus device after. Or Drift with built-in analog chorus.
- **Moog Model D bass**: Diva Minimoog model → Analog, OSC1 saw, OSC2 square -12 semi, OSC3 sub, filter LP24 cutoff 280 Hz, resonance 25%, filter envelope decay 200 ms amount 40%.
- **Jupiter-8 brass pad**: Diva JP-style → Analog, OSC1 saw, OSC2 saw +7 cents, filter LP24 with slow envelope (attack 200 ms, decay 1 s), Chorus.
- **MS-20 acid lead**: Drift, OSC saw, HP+LP filter, resonance high (~70%), filter envelope decay 300 ms, glide on, mod wheel → cutoff.

## Honest disclaimer
For producers who need the exact Diva sound, no Live stock instrument will hit it bit-for-bit. Analog and Drift get you 80-90% of the way there. For the last 10%, either keep Diva or accept the trade-off for a stock-only workflow.

## Related concepts
[[analog]], [[drift]], [[subtractive-synthesis-primer]]
