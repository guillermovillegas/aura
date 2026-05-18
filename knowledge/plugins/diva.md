---
id: diva
title: u-he Diva (3rd-party analog-modeling synth)
tags: [plugin, equivalent, synth, analog, warmth]
synonyms: [diva, u-he diva, uhe diva, analog synth plugin, warm analog synth, minimoog plugin, jupiter plugin, the analog plugin]
intent: translate-plugin
related: [analog-warmth, saturation, drift, detune, vintage-synth, filter-character]
spv: []
---

## What producers mean
"Make it sound like Diva" or "use Diva for the bass" means warm, slightly drifty analog character — modeled after Minimoog, Juno, Jupiter, and MS-20 hardware. Producers reach for Diva when they want low-end weight, gently uneven oscillators, character-rich filters (especially the Ladder and the MS-20 emulation), and the unmistakable "this is not a clean digital synth" feel. It's the opposite end of the spectrum from Serum.

## Live 12 stock equivalent
**Closest match:** Operator (for its FM/additive precision) or Analog (for its virtual-analog signal flow), each routed through Saturator for warmth. Honest answer: no Live stock device fully captures Diva's filter character.

Concrete recipes:
- **Warm analog bass** (Diva Minimoog-style): Analog, two oscillators (Saw + Saw), detune the second osc by 5-10 cents. Filter LP24 with cutoff 200-400 Hz and resonance 20-30%. Add Saturator after with Soft Sine or Analog Clip drive at 3-6 dB.
- **Juno-style pad** (Diva HS warm pad): Analog, single Saw oscillator, slow attack on amp env (500-1500 ms), Filter LP24 cutoff around 800 Hz, slight resonance. Add Chorus-Ensemble (Ensemble mode, classic Juno chorus emulation). Saturator after at low drive.
- **Jupiter lead** (Diva JP-8 style): Operator with two operators set to sine/saw waves and slight detune, or Analog with two saw oscillators. Filter LP24, key tracked. Saturator for warmth, slight Glide / Portamento for the analog lead feel.
- **Adding drift** (Diva's signature instability): Live's oscillators are stable — add LFO modulation at very low rates (0.1-0.3 Hz, small amount) to oscillator pitch (+/- 3 cents) to mimic drift. Per-voice random LFO if available.

## When to recommend Live's tool instead of the plugin
For a generic "analog-ish" patch in a busy mix, Analog + Saturator + Chorus-Ensemble is plenty — nobody hears the difference once it sits in a track. Tell the producer: "On a solo'd part you'd hear Diva. In the mix, Analog into Saturator gets you there." Save the plugin for exposed lead lines.

## When NOT to translate
Diva's **filter character** (especially the Ladder and the MS-20 self-oscillating filter) and its **zero-delay-feedback modeling** are genuinely not reproducible in Live's stock devices. If the producer is doing something exposed where the filter character carries the sound — a solo bass, an exposed lead — be honest: "Live's filters are clean; Diva's filters have non-linear character that doesn't translate. Closest approximation is Analog's LP24 with Saturator after to add the harmonic richness." Offer it as a starting point, not as equivalence.
