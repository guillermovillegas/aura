---
id: sample-resample-as-source
title: Starting sound design from a complex sample, not a synth
tags: [sound-design, sampling, workflow, bass]
synonyms: [sample-first design, vocoder-bass trick, alien bass, sample chops as source, sample-based synthesis]
intent: shape-sound-design
related: [resampling, design-reese-bass, design-pluck]
spv: []
source_channel: "Multiplier"
source_video_url: "https://www.youtube.com/watch?v=gfzNp0dzpjU"
source_video_title: "How-to Make Alien Bass from a Vocal"
---

## What this teaches
When you want a bass or lead that already feels "alive" — with movement, pitch wobble, formant motion — starting from a synth means programming modulation manually. Starting from an already-complex sample (a vocoded vocal phrase, a field recording, a vocal "ahh") and pitch-shifting it down gives you most of that motion for free. The remaining work is shaping, not generating.

## Why it matters
Modulation programming to mimic vocal formant motion is enormous. A vocoded or melodic vocal sample already contains that motion baked in. Pitch-shifting it into the bass register transposes the motion to where you want it — fast, with character that's hard to fabricate from oscillators alone.

## How to do it in Live 12 stock devices
1. Load a vocoded or otherwise spectrally-rich vocal phrase into **Simpler** or **Sampler** on a MIDI track. Vocoder phrases work especially well because the carrier-modulator interaction is already complex.
2. Set warp mode to **Complex** or **Complex Pro** (preserves formant content better than Beats during downshift).
3. Transpose -12 to -24 semitones via Simpler's Transpose. Listen — you should already hear "alien bass" character.
4. Verify low-end content with **Spectrum** — a useful sample contains real energy in the 50-200 Hz range after pitchdown. If not, the sample is too thin; pick another.
5. Insert distortion: **Saturator** in Analog Clip or Soft Sine mode, Drive 6-12 dB. Stack two Saturators in series with different modes for richer dirt — cheaper than buying a multistage distortion plugin.
6. Insert short **Reverb** (Convolution-style, decay 0.2-0.4 s) for body, then a longer Reverb (1.5-3 s) sent in parallel and printed to its own audio track for tail control.
7. Build a riff in MIDI; let Simpler do the pitch work.
8. Optional: reverse individual notes in the clip for surprise variations.

## When to use
When the brief is "weird and bass-y", "alieny", "vocal-y bass", or any genre where character matters more than perfect tuning — electro, glitch hop, neuro bass, experimental house.

## Pitfalls
- Sample has nothing below 100 Hz after pitchdown → bass body is hollow. Layer with a clean sub via design-sub-bass.
- Distortion stage on a vocal-derived sample can collapse formants if pushed too hard; back off Drive if the sample loses its character.
- Reverb baked into the source plus reverb at the master = mud. Print the long tail to its own track so you can carve and automate it.

## Source
Multiplier — Alien Bass from a Vocal. https://www.youtube.com/watch?v=gfzNp0dzpjU
