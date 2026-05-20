---
id: mid-side-processing
title: Mid-side processing — when and how
tags: [engineering, m-s, stereo, mastering, eq]
synonyms: [m-s, mid-side, ms-processing, sum-difference, stereo-eq]
intent: shape-engineering
related: [mono-compatibility, mid-side-eq, m-s-processing, phase-coherence, wide-stereo]
spv: []
---

## What M/S actually is
M/S is a coordinate change, not a new format. Stereo L and R are recombined into Mid (L+R) and Side (L-R). The Mid contains everything that is identical between channels (vocal, kick, bass). The Side contains everything that differs (reverb tails, stereo synths, room mics). Process either independently, then matrix back to L/R.

## When to reach for M/S
- Tighten low end without losing stereo width: high-pass the Sides at 120-200 Hz; the Mid keeps the bass.
- Add air to reverb without brightening the vocal: high-shelf the Sides at 10 kHz.
- De-ess a mix-bus before mastering when the sibilance is mostly in the center: dynamic EQ on Mid at 6 kHz.
- Glue a stereo bus by compressing the Mid harder than the Sides: vocal-up effect.

## When not to use M/S
- Mono sources: M/S is degenerate; the Side channel is silent.
- Phase-correlated stereo (chorused doubles): the Side already contains useful tonal info, not "room"; processing the Side aggressively will narrow the source.
- As a fix for a bad mix: M/S is a finishing tool, not a corrective one.

## Live 12 stock M/S
- EQ Eight: switch the Edit mode to L/R or M/S in the bottom-left dropdown. Each band can target Mid or Side independently.
- Utility: the Width knob is a Side-channel attenuator. 0% = mono, 100% = original, 200% = doubled Side.
- Compressor: no native M/S routing; build it with an Audio Effect Rack splitting Mid and Side onto two chains via Utility (Width 0 / Width 200 then phase-invert one channel).

## Phase pitfalls
- Phase-inverting one channel of a stereo source turns Mid energy into Side energy: a vocal that was centered now disappears in mono playback.
- Heavy Side compression with a fast attack pumps the stereo image audibly.
- M/S limiting on the master is usually too aggressive — limit L/R, M/S the EQ.

## Practical recipe: tighten the master low end
EQ Eight on master, M/S mode. Band 1 on Sides: low-cut 24 dB/oct at 150 Hz. Band 1 on Mid: bell -1 dB at 250 Hz to clean any sum buildup. A/B with bypass; lows should feel tighter, image unchanged above 200 Hz.
