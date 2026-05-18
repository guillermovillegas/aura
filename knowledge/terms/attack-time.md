---
id: attack-time
title: Attack time
tags: [term, dynamics, compression, vocabulary]
synonyms: [attack, attack-time, fast-attack, slow-attack, transient-attack, snap, pluck, punch, clamp-speed]
intent: explain-term
related: [compression-basics, release-time, ratio, threshold]
spv: []
---

## What producers mean
Attack is how quickly the compressor clamps down once signal crosses the threshold. Fast attack catches the transient (kills snap, tames peaks). Slow attack lets the transient through and only squeezes the body. "Faster attack" = more controlled, less punchy. "Slower attack" = more snap, more punch, more dynamic feel.

## Practical ranges
- Ultra-fast (peak/transient catching, limiting): 0.01-1 ms
- Fast (vocal de-essing, controlling spikes): 1-5 ms
- Medium (general vocal/instrument leveling): 5-20 ms
- Slow (preserve drum punch, glue): 20-50 ms
- Very slow (let transients pop, parallel): 30-100 ms

## How it shows up in Live 12 stock devices
- Compressor: Attack 0.01 ms to 300 ms
- Glue Compressor: Attack stepped — 0.01, 0.1, 0.3, 1, 3, 10, 30 ms (slowest = 30 ms is its slow setting)
- Multiband Dynamics: per-band attack
- Limiter: lookahead-based, no user attack (auto-fastest); Lookahead control sets 1.5/3/6 ms
- Gate: Attack controls how fast the gate opens

## Common usage patterns
- Drum bus glue with snap intact: slow attack 10-30 ms, slow release, 2-4 dB GR
- Vocal evenness: medium attack 5-10 ms, fast release
- Kill a peaky transient: 0.1-1 ms attack
- Parallel "smash" preserving punch on dry side: slow attack 30+ ms on the comp, blend wet
- If kick loses thump under comp: slow the attack so the initial click passes

## When the user says…
- "more punch" / "more snap" / "let the transients through" → slower attack (20+ ms)
- "tame the peaks" / "control transients" / "tighter" → faster attack (1-5 ms)
- "softer" / "less clicky" → faster attack
- "it's killing the punch" → slow the attack
- "snappier kick / snare" → slow the attack OR reduce GR
