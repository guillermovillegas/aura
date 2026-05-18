---
id: db-dbfs
title: dB / dBFS — units of loudness
tags: [term, levels, metering, vocabulary]
synonyms: [db, dbfs, decibels, dbu, dbv, lufs, rms, peak, true-peak, units, loudness, level, gain-units]
intent: explain-term
related: [headroom, gain-staging]
spv: []
---

## What producers mean
dB is a ratio — always relative to something. In a DAW, the meters and faders show dBFS (dB Full Scale): 0 dBFS is the digital ceiling, everything else is negative. dBFS is not the same as LUFS (perceptual loudness) or dBu (analog gear reference). When a producer says "drop it 3 dB", they mean a 3 dB attenuation in level — usually on the fader or Utility. "Peak" = instantaneous highest sample value; "RMS" = average over a window; "LUFS" = how loud humans actually hear it.

## Practical ranges
- 0 dBFS = digital clipping ceiling
- -1 dBFS = streaming-safe true-peak target
- -3 dB change ≈ noticeably quieter but not half
- -6 dB ≈ half the perceived loudness, ¼ the power
- -10 to -14 LUFS-I = typical streaming mastered loudness (Spotify/Apple normalize to ~-14)
- -18 dBFS RMS = classic analog "0 VU" reference for per-track levels
- A 1 dB change is usually the smallest mix tweak worth doing

## How it shows up in Live 12 stock devices
- All faders, meters, and gain knobs use dBFS
- Utility Gain: ±35 dB
- Track / Master meters: peak + RMS in dBFS
- Limiter Ceiling: dBFS (default -0.30)
- EQ Eight gain per band: ±15 dB
- Compressor Threshold / Output Gain: dBFS / dB
- Live does not show LUFS natively — use third-party meter for LUFS (or estimate from RMS)

## Common usage patterns
- "Bump it 2 dB" → fader or Utility +2.0
- Mastering loudness check: aim for ~-14 LUFS-I for streaming, true peak ≤ -1.0 dBFS
- A/B at matched loudness: use Utility to compensate for plugin volume bump
- Don't confuse peak meter and RMS — a track at -6 dB peak can be -18 dB RMS

## When the user says…
- "drop it 3 dB" / "down a couple dB" → fader or Utility, negative dB
- "how loud is it?" → ambiguous; clarify peak vs LUFS vs RMS
- "0 dB" / "unity" → 0.0 dB change (Utility 0, fader at unity mark)
- "trim" / "level" → typically dB attenuation via Utility
- "LUFS" → perceptual loudness, not on Live's native meters; map to RMS roughly (LUFS ≈ RMS for mixes within a few dB)
