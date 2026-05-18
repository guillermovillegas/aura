---
id: gain-staging
title: Gain staging
tags: [term, mixing, levels, vocabulary]
synonyms: [gain-staging, levels, trim, input-level, output-level, unity, calibrate, balance-levels, hot-signal, clean-signal, structure]
intent: explain-term
related: [headroom, db-dbfs, insert-vs-send]
spv: []
---

## What producers mean
Gain staging is keeping levels sane all the way through the signal chain — from clip → channel → plugins → bus → master. The goal: each stage gets a healthy signal (not buried, not clipping), plugins are hit at their sweet spot, and the master bus has headroom for mastering. "Bad gain staging" = something is too hot or too quiet for what comes next, causing distortion or noise.

## Practical ranges
- Per-track average: -18 dBFS RMS (analog "0 VU" reference)
- Per-track peaks: -12 to -6 dBFS
- Mix bus pre-master: -6 to -3 dBFS peak
- Don't trust the green-yellow-red mixer LEDs — use real meters
- After every plugin: check that I/O is roughly matched (use plugin gain-match if available)

## How it shows up in Live 12 stock devices
- Utility: the canonical clean trim, place at start (or end) of any chain to set level
- Track Volume fader: post-effects; for trim use Utility, leave fader for mix balance
- Clip Gain: per-clip gain in the sample editor for normalizing source levels
- Sound Pre/Post Mix knobs in Drum Rack chains
- Group track Volume: another stage where things can run hot
- Meters in mixer: peak + RMS; toggle in preferences

## Common usage patterns
- Drop a Utility as the first device on every track to set input level for the chain
- A/B with plugin bypass at matched loudness — many plugins flatter just by being louder
- Pull faders to roughly -10 to -6 dB area at start of mix so you have room to push up
- If master is clipping but mix sounds right: lower master with Utility, don't pull the limiter ceiling

## When the user says…
- "fix the gain staging" / "levels are off" → audit Utility / fader at each stage
- "too hot going into the comp" → Utility before the comp, drop input
- "the plugin is distorting" → check input level into it
- "leave room on the master" → headroom (see headroom term)
- "match the loudness" → use Utility Gain to A/B at the same perceived level
