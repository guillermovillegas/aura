---
id: parameter-modulation
title: Parameter modulation (LFO, envelope follower, macros)
tags: [automation, modulation, lfo, motion]
synonyms: [lfo modulation, modulate parameters, envelope follower, mod source, lfo rack, max for live lfo, mod matrix, modulating macros]
intent: apply-automation
related: [filter-sweep-design, macro-controls, automation-curves]
spv: []
---

## What producers mean
Parameter modulation is continuous, source-driven movement of a parameter — not hand-drawn automation, but a signal (LFO, envelope follower, audio amplitude, MIDI velocity, macro) driving the parameter automatically. Adds life and motion that hand-drawing never matches because the modulation runs every bar, every play, perfectly in sync. Producers use modulation for evolving pads (slow LFO on filter), envelope-followed compression-style effects (kick triggers reverb send drop), and macro-driven multi-parameter "performance knobs".

## How to do it in Live 12 stock
- **LFO device** (Live 12 Suite, found in Audio Effects → Modulators):
  - Drop **LFO** onto any track.
  - Click the **Map** button → click any device parameter → LFO now modulates that parameter.
  - **Rate**: free (Hz) or synced (1/16 to 8 bars). Slow rates (1/2 bar, 1 bar, 2 bar) for evolving pads; fast rates (1/16, 1/8) for tremolo or wobble.
  - **Depth**: 0–100% controls modulation amount.
  - **Shape**: sine, triangle, saw up/down, square, random, sample-and-hold. Custom shape drawable in Live 12.
  - **Offset / Phase**: shifts the LFO's starting position.
  - **Smooth**: rounds off shape transitions — softer modulation.
- **Envelope Follower** (Live 12 stock):
  - Insert **Envelope Follower** on a track. Set **Audio From** to a sidechain source (e.g., the kick).
  - Map output to any parameter — closing the filter on the bass every time the kick hits, ducking a reverb send when the vocal speaks, opening a delay feedback only during quiet moments.
  - **Gain**, **Rise**, **Fall** shape how the follower tracks the audio. Fast Rise / slow Fall for ducks; slow Rise / fast Fall for swell effects.
- **Modulating macros via LFO**:
  - In an **Instrument Rack** or **Audio Effect Rack**, the 16 macro knobs (Live 12) can be modulated by the LFO device just like any parameter. Slow LFO on a macro that controls 3–4 parameters at once = orchestrated movement across multiple sound dimensions in one source.
- **Max for Live LFO rack** (LFO MIDI device in Suite):
  - For modulating MIDI parameters (velocity, CC values) instead of audio device parameters. Multiple LFOs in parallel possible.
- **Layering modulation**:
  - Two LFOs at different rates on the same parameter (LFO 1 at 4 bars depth 60%, LFO 2 at 1/8 depth 10%) — the parameter has both slow drift and fast detail.
  - LFO + envelope follower on the same parameter (e.g., filter cutoff has a slow LFO drift plus a kick-triggered duck).
- **Common modulation recipes**:
  - **Evolving pad**: slow LFO (4 bars, sine, depth 30%) on Wavetable position; second LFO (1 bar, triangle, depth 15%) on filter cutoff. Pad never sounds the same twice.
  - **Auto-pan effect**: LFO at 1 bar, sine, mapped to Utility → Pan. Depth 80% for hard pan, 30% for subtle drift.
  - **Audio-rate FM**: LFO at audio rate (200+ Hz, free mode) mapped to Operator's frequency. Adds metallic harmonics.
  - **Sidechain duck without compressor**: Envelope Follower sourced from kick, mapped to bass track's Utility Gain with -6 dB depth and fast Fall. Cleaner than compressor sidechain for some material.

## When to use
Pads, leads, drones, evolving textures, any time hand-drawing automation would be tedious or imprecise. Also any time you want modulation to scale with the source (envelope follower) instead of being timeline-locked.

## When NOT to use
Skip for one-off arrangement moves — those are easier as hand-drawn arrangement automation. Don't pile on LFOs when you can't hear them; modulation that's inaudible is just CPU cost.
