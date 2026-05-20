---
id: gain-staging
title: Gain staging through a chain
tags: [engineering, mixing, levels, headroom]
synonyms: [gain-stage, level-staging, unity-gain, set-levels, trim, input-level]
intent: shape-engineering
related: [headroom-and-leveling, mastering-chain-anatomy, compression-strategies, gain-staging]
spv: []
---

## What gain staging actually is
Every device in a chain has an internal operating point where it sounds right and behaves predictably. Gain staging is the act of feeding each device a level that lands in that window, then trimming output so the next device sees the same window. It is not "make it quieter"; it is "match the signal to the tools."

## Target levels at each stage
- Clip / sample level: peaks around -12 dBFS, RMS near -18 dBFS. That mirrors the analog "0 VU = -18 dBFS" convention most plugins emulate.
- Per-track post-fader: peaks -10 to -6 dBFS. Above -6 dBFS you start clipping analog-modeled plugins downstream.
- Group bus: peaks -6 dBFS or lower. Summing four hot tracks lifts the sum 6 dB.
- Mix bus pre-master: -6 to -3 dBFS true peak, -18 to -14 LUFS short-term.
- Mastering chain input: trim with Utility so the first comp/EQ sees -6 dBFS peaks; downstream limiter does the loudness lift.

## Why -6 dBFS headroom matters
Limiters, saturators, and tape emulations are non-linear. Their response curve is calibrated against a reference level. If the input is 6 dB too hot, the limiter is no longer "gentle" — it is hammering, smearing transients and pumping the low end. Leaving -6 dBFS of headroom on the mix bus also gives mastering a real budget: 6 dB of loudness lift without intersample peaks slamming the converter.

## How to do it in Live 12
1. Put a Utility as the first device on each track. Trim so peaks land at -10 to -6 dBFS before any processing.
2. Use the Compressor's gain-match toggle (or output knob) to null perceived loudness when bypassing.
3. On the master, a Utility before the chain pulls the mix down to leave headroom; a Utility (or the Limiter ceiling) at the very end sets the print level.
4. Check the master meter in peak + RMS mode. If RMS sits above -10 dBFS pre-limit, the mix is too dense before mastering.

## Common mistakes
- Trimming with the channel fader instead of Utility: fader is post-FX, so plugins see the original hot signal.
- Compensating per-plugin makeup instead of staging: stacks of "+3 dB makeup" pile up into 0 dBFS at the bus.
- Ignoring intersample peaks: a -0.1 dBFS peak meter can still reconstruct as +1.5 dBTP after the DAC.
