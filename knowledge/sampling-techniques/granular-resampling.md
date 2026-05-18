---
id: granular-resampling
title: Granular resampling
tags: [sampling-technique, granular, resampling, sound-design]
synonyms: [bounce and granulate, freeze and chop, grain print, beat repeat freeze, capture a stutter, granular bounce, render-and-mangle]
intent: sampling-technique
related: [granular-freeze, resampling, chop-and-flip]
spv: []
---

## What producers mean
"Granular resampling" is a two-stage workflow: render a chain (or a section of arrangement) to audio, then mangle that audio with grain-style effects — Beat Repeat freezes, Simpler in loop mode, reverse + stutter chains, tiny-window time-stretching. The result is a new texture that no live device chain could produce in one pass, because the granular pass depends on having a fixed audio file to chop. Producers reach for this when a synth performance sounds "fine" but they want it to sound *alien* — a sustained pad becomes a cloud of glints; a vocal phrase becomes a shimmering bed.

## How to do it in Live 12 stock
- Step 1 — render to audio:
  - On the source track, right-click header → **Freeze Track**, then **Flatten** (fastest path). Or create a new audio track, set its Audio From to the source post-FX, arm, and record one pass.
  - Leave 6 dB of headroom — granular processing amplifies any clipping in the source.
- Step 2 — granular treatment with stock devices:
  - **Beat Repeat freeze**: insert on the rendered audio. Set **Grid** 1/32, **Interval** 1 bar, **Variation** 0, **Chance** 100%. Automate **Repeat** on at specific moments to capture a sustained grain. Modulate **Grid** down to 1/64 → 1/128 for a pitch-up stutter riser.
  - **Simpler in Slice mode**: drop the rendered audio onto Simpler, **Slice by Transient**. Each slice becomes a playable pad — write a randomized MIDI clip with **generatePattern('randomSlices')** or hand-write 1/16 notes hitting different slices.
  - **Simpler in Classic with short Loop**: see granular-freeze.md — Loop length 30–120 ms, crossfade 60%, sustains a frozen grain you can pitch via MIDI.
  - **Grain Delay** (stock device) — Frequency 50 Hz, Pitch +12 to +24, Spray 100 ms, Random Pitch 5. Slap on the rendered audio for a cloud of detuned grains.
- Step 3 — resample *again* to commit the granular pass. The double-render is the secret: by the time the audio is on its third generation, the grain artifacts are baked in and you can layer it as a single stable texture.
- Layer the granular print under the original at -12 to -18 dB as a "texture send" — adds shimmer without replacing the source. Use **Utility** to widen to 130–150% and HPF below 200 Hz so the cloud sits above the mids.
- Iterate: every render-and-mangle pass adds character. Stop when the result has detached from the source enough to feel like a new instrument.

## When to use
Ambient, cinematic, glitch, IDM, experimental pop, transition design. Any time you need a one-of-one texture that supports the main parts without competing with them.

## When NOT to use
Skip on percussion or rhythm-critical material — granular passes blur timing and destroy groove. Also skip when a session is CPU-tight without a clear vision; granular workflows multiply file count quickly and can derail focus.
