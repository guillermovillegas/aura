---
id: drum-sampler
title: Drum Sampler (Live 12)
tags: [instrument, drum, sampler, percussion]
synonyms: [drum sampler, pad sampler, one-shot pad, drag-and-drop drum, simple pad, single-pad sampler]
intent: shape-instrument
related: [simpler, sampler, drum-rack, drum-synths]
spv: []
---

## What it is
Drum Sampler is a Live 12 addition: a single-pad sample player optimized for one-shot drums. It is essentially Simpler with the workflow stripped down for pad-centric use — drag a sample on, it auto-warps to one-shot, basic Pitch, Start, Length, Filter, Decay/Amp envelope controls are surfaced front-and-centre. Unlike Simpler it doesn't try to be a full instrument; it is purpose-built to live inside a Drum Rack pad and respond fast to a producer's "shape this kick" instinct.

## When to reach for it
- Loading kick/snare/clap/hat one-shots into Drum Rack cells without the overhead of Simpler
- Quick pitch and decay shaping of layered drum samples
- Drag-and-drop sampling workflows where the producer is auditioning many samples rapidly
- Replacing the default Simpler in Drum Rack templates when the user explicitly wants Live 12's newer drum workflow
- Macro-friendly drum pad design — surfaced parameters map cleanly to Drum Rack macros

## Key parameters that matter
- Pitch (semitones + cents) — tune kicks and snares to song key
- Start and Length — chop off pre-roll or trim tails
- Filter (LP/HP/BP) Cutoff and Resonance — quick tone shaping per pad
- Decay/Release of the amp envelope — controls tail length, the most-used parameter
- Pan (per pad), Volume, Velocity sensitivity

## Signature sounds
Tight tuned 808 kicks, snappy claps with controlled tail, dark filtered hats, tuned percussive one-shots layered into a kit.

## Live 12 stock recipes
- Tuned 808 Kick: load 808 sample, Pitch -3 semitones, Start 5 ms, Decay 600 ms, Filter LP 200 Hz Res 0.2, Saturator (after rack) drive 3 dB digital clip.
- Snappy Clap Layer: load clap sample, Pitch +2 semitones, Start 0 ms, Length trimmed to 180 ms, Filter HP 250 Hz, Decay 150 ms; layer two pads detuned by 5 cents for width.
- Dark Closed Hat: load hat sample, Pitch -5 semitones, Filter LP 6 kHz Res 0.15, Decay 80 ms, Velocity sensitivity 0.6.

## Pitfalls
- Drum Sampler is intentionally less flexible than Simpler — if you need warping, slicing, or LFO routing, use Simpler or Sampler
- Multiple Drum Sampler instances inside a single rack add up CPU-wise; freeze the rack when finished
- The fast workflow tempts producers to skip gain-staging; check per-pad output level before the kit Drum Buss
- Velocity curve defaults are steep; flatten for consistent loops

## Related instruments
- Simpler — when you need warp modes, slicing, classic LFO routing
- Sampler — for full sample-instrument design across keymaps
- Drum Rack — the container Drum Sampler is designed to live inside
- Drum Synths — when you want a fully synthesised drum rather than a sample
