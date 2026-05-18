---
id: serum
title: Xfer Serum (3rd-party wavetable synth)
tags: [plugin, equivalent, synth, wavetable]
synonyms: [serum, xfer serum, serum 2, the wavetable synth, edm synth, dubstep synth, future bass synth]
intent: translate-plugin
related: [wavetable-synthesis, unison, supersaw, wobble-bass, growl-bass, lfo-modulation]
spv: []
---

## What producers mean
"Serum-style" almost always means a bright, modern wavetable lead, supersaw, or growl/wobble bass — the EDM / future bass / dubstep palette. Producers reference Serum for its clean wavetable oscillators, unison spread, audio-rate LFOs as modulators, and a punchy top end that sits forward in a mix. Distinct from analog warmth (Diva), grit/dirt (Massive), or experimental tones (Phase Plant).

## Live 12 stock equivalent
**Closest match:** Wavetable (Live's stock device).

Concrete recipes:
- **Supersaw lead** (Serum unison saw): Wavetable, Osc 1 wavetable category Basics > Sawtooth, Unison Voices 7, Unison Amount 30-50%, Detune mode Classic. Filter low-pass, cutoff fully open or with envelope sweep. Add a touch of Chorus-Ensemble after.
- **Growl / wobble bass** (Serum dubstep bass): Wavetable, Osc 1 wavetable Basics > Square or Distortion > one of the dirtier tables, Sub Osc on at -12 dB. LFO 1 set to a tempo-sync rate (1/4, 1/8, dotted), routed to filter cutoff. Filter Bandpass or Lowpass 24 dB. Add Saturator after for grit.
- **Plucky lead** (Serum pluck preset): Wavetable, short Amp envelope (Attack 0, Decay 200 ms, Sustain 0), Filter envelope with similar fast decay sweeping cutoff down. Unison voices 3, small amount.
- **Modulated wavetable position** (Serum's "Warp" / table sweep): Wavetable, automate the Wavetable Position parameter or route LFO to it for the morphing-wavetable Serum signature sound.

## When to recommend Live's tool instead of the plugin
For 95% of "Serum-y" sounds, Wavetable hits the target. Live's wavetable engine is genuinely strong: clean oscillators, modulation matrix, two filters in series/parallel. Tell the producer: "Wavetable is Live's Serum — same paradigm, similar quality." Most producers underuse the Wavetable Position automation, which is where the "Serum sound" really lives.

## When NOT to translate
Serum's strengths Live doesn't match well: **custom wavetable import** from audio files (Live can import but with less control), **FX rack inside the synth** (Serum has its own FX chain — in Live you use audio effects after), and **community preset ecosystem**. If the producer has a specific Serum preset they want, you can't load it — describe what makes that preset characteristic (wavetable, mod routing, FX) and rebuild in Wavetable + audio effects.
