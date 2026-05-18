---
id: headroom
title: Headroom
tags: [term, levels, mixing, mastering, vocabulary]
synonyms: [headroom, ceiling, room-to-breathe, peak-margin, clipping-margin, hot, too-loud, leaves-room]
intent: explain-term
related: [gain-staging, db-dbfs, ratio, threshold]
spv: []
---

## What producers mean
Headroom is the gap between the loudest peak in your signal and 0 dBFS (the digital ceiling). "More headroom" = lower peaks, more room before clipping. Producers worry about headroom on the master bus (so the mastering chain or limiter has room to work) and on individual tracks (so plugins behave). "Give it more headroom" = pull the fader/output down.

## Practical ranges
- Mix bus pre-master: -6 to -3 dBFS true peak, ~-18 to -14 dBFS RMS
- Individual tracks (analog-modeled plugins behave best here): peaks around -12 to -6 dBFS
- Per-track average level for clean summing: -18 dBFS RMS rule of thumb
- Mastered track ceiling: -1.0 dBFS true peak (streaming-safe)
- Stems for handoff: -6 dBFS peak minimum

## How it shows up in Live 12 stock devices
- Utility: Gain ±35 dB, the primary clean trim tool for gain staging
- Track meters: peak (red clip indicator at 0 dBFS) and RMS in the mixer
- Limiter: Ceiling sets your post-limiter peak target (defaults to -0.30 dB)
- Master track: meters show summed peak/RMS — watch for clipping
- Sound: each chain has Volume; useful for taming hot samples

## Common usage patterns
- Pre-master check: solo master, peaks should hover -6 to -3 dBFS before limiting
- Hot sample track clipping mixer: Utility -6 to -10 dB on the track
- Stems handoff: drop master Utility to leave -6 dBFS peak
- If plugin is distorting: lower input with Utility before it, raise after if needed

## When the user says…
- "leave some headroom" / "more room to breathe" → pull peaks down to -6 dBFS or lower
- "it's clipping" / "too hot" / "in the red" → reduce gain upstream
- "give the master room" → reduce mix bus output before the limiter
- "no headroom left" → peaks at or above 0 dBFS, mix is too hot
- "tighten the ceiling" → set limiter ceiling lower (e.g. -1.0 dBFS)
