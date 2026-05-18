---
id: squashed-limited
title: Squashed, Slammed, In-Your-Face Loudness
tags: [dynamics, limiting, loudness, parallel-compression]
synonyms: [squashed, slammed, loud, in your face, smashed, crushed, pinned, brick-walled, hot, slapping, hyped, loud-as-hell, lifeless-but-loud]
intent: shape-dynamics
related: [glued-cohesive, punchy-transients, dynamic-breathing]
spv: [squashed@master, slammed@drums, loud@master, crushed@parallel-bus]
---

## What producers mean
"Squashed" / "slammed" / "in your face" describe heavy peak control and dense average level. The dynamic range is intentionally small so everything sits forward and aggressive. In hip-hop and modern pop this is a feature; in EDM "slammed" drums on a parallel bus give the kit weight without losing the dry transients.

## How to achieve it in Live 12 stock devices
- Limiter on the master: Ceiling -1.0 dBTP, Gain pushed for 4–8 dB of reduction on peaks, Lookahead 3 ms, Release Auto. Watch for pumping artefacts — back off if the bass starts breathing.
- For an aggressive squash, stack: Glue Compressor (Ratio 4:1, fast attack 0.3 ms, release Auto, 4–6 dB GR) into Limiter.
- Parallel "smash" bus: route drums to a return with Compressor (Ratio 10:1+, threshold low, attack 0.1 ms, release 50 ms, 10–15 dB GR), blend underneath the dry drums.
- Drum Buss with Compression on, Drive 6–12 dB, Crunch on for saturated density.
- Saturator (Analog Clip or Soft Sine) before the Limiter to round peaks and let the limiter work less violently.

## When to use
Hip-hop, trap, hyper-pop, EDM drops, loudness-critical references, parallel drum bus for added weight, or when the brief explicitly calls for "wall of sound" intensity.

## When NOT to use
Acoustic, jazz, classical, podcast/dialogue, dynamic film score, or anywhere the user has asked for headroom and breathing room. Also avoid on the master before mix decisions are locked.
