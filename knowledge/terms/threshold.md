---
id: threshold
title: Threshold
tags: [term, dynamics, compression, vocabulary]
synonyms: [threshold, trigger-level, kick-in, engage, comp-threshold, gate-threshold, limit-level]
intent: explain-term
related: [compression-basics, ratio, gain-staging]
spv: []
---

## What producers mean
The threshold is the dB level where the dynamics processor wakes up. Below it, signal passes untouched; above it, the comp/limiter clamps or the gate opens. "Lower the threshold" = the comp is working more of the time (more gain reduction). "Raise the threshold" = only the loudest peaks get caught.

## Practical ranges
Threshold is relative to incoming signal — values depend on gain staging. Aim for these gain-reduction targets and let threshold land where it lands:
- Bus glue: 1-3 dB GR on peaks
- Vocal leveling: 3-6 dB GR average
- Drum control: 4-8 dB GR
- Parallel smash: 10-20 dB GR
- Gate (drums, vocal noise floor): threshold just above the bleed/noise, often -40 to -25 dB

## How it shows up in Live 12 stock devices
- Compressor: Threshold in dB, typical range -60 to 0 dB
- Glue Compressor: Threshold knob, watch GR meter, target 1-4 dB
- Gate: Threshold for open level + Floor for closed attenuation
- Limiter: Ceiling sets the output cap, Gain pushes signal into it (gain functions as inverse threshold)
- Multiband Dynamics: per-band Above/Below thresholds (T)

## Common usage patterns
- Set ratio first, then drop threshold until GR meter shows the target amount
- Vocal: 3:1 ratio, lower threshold until peaks pull 4-6 dB
- Gate drum bleed: threshold just above bleed peaks, fast attack, medium release
- Mastering limiter: ceiling -1.0 dBFS, raise gain (lowering effective threshold) for desired loudness

## When the user says…
- "more compression" / "hit it harder" → lower threshold
- "back off" / "less compression" / "transparent" → raise threshold
- "it's not catching the peaks" → lower threshold OR faster attack
- "the gate is chattering" → raise threshold OR add hold/longer release
- "barely touching it" / "just kissing" → threshold set for 1-2 dB GR
