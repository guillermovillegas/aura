---
id: dynamic-range
title: Dynamic range (PLR / PSR / crest factor)
tags: [mastering, dynamics, term, metering]
synonyms: [dynamic-range, DR, PLR, PSR, crest-factor, squashed, punch, transients, loudness-war, over-compressed]
intent: mastering-vocab
related: [lufs-targets, mastering-chain, true-peak, tonal-balance]
spv: []
---

## What producers mean
"It sounds squashed", "lost the punch after limiting", "it's loud but flat", "needs more dynamics" — these are all complaints about **dynamic range** at the master stage. The track has been compressed/limited so heavily that the difference between loud peaks and average level has collapsed, and the listener perceives it as fatiguing rather than energetic.

Three related measurements:

- **PLR (Peak-to-Loudness Ratio):** true peak (or sample peak) **minus** integrated LUFS. A song peaking at -1 dBTP with -10 LUFS integrated has PLR = 9. Lower PLR = more squashed.
- **PSR (Peak-to-Short-term Ratio):** same idea but using short-term loudness (3 s window) — measures **moment-to-moment** dynamics. PSR ~9 dB on a chorus means transients still pop; PSR ~3 dB means they've been crushed.
- **Crest factor:** peak ÷ RMS, expressed in dB. Older measurement, similar concept to PLR.

## Typical PLR by genre/era
- **Classical, acoustic jazz:** PLR 15–25 (huge dynamics, soft passages)
- **Singer-songwriter, indie folk:** PLR 12–16
- **Modern rock / pop:** PLR 8–11
- **Hip-hop / R&B (modern):** PLR 7–10
- **EDM / festival / hard dance:** PLR 5–8 (deliberately squashed for energy)
- **1980s pop reissue / 1990s rock:** PLR 14–18 (pre-loudness-war)
- **2008-era loudness-war pop:** PLR 4–6 (notoriously bad)

The streaming-normalization era is rewinding this. Because Spotify, Apple, and YouTube turn loud tracks down to a fixed LUFS target, **a track with PLR 12 sounds bigger after normalization than the same track squashed to PLR 6 at the same integrated LUFS.** The transients have room to pop.

## Preserving vs squashing — when to do which
**Preserve dynamics when:**
- The track needs to breathe (ballad, acoustic, cinematic, ambient).
- The arrangement is dynamic by design (quiet verse / loud chorus pop, prog rock, classical crossover).
- Target platform is streaming with normalization on — squashing past -14 LUFS is wasted effort.
- The mix already has heavy bus compression and saturation — adding limiter squash on top double-compresses.

**Squash harder when:**
- Club / festival master where the system limiter at the venue will squash it anyway, and you want headroom to be defined by you, not the FOH.
- Loudness-normalization is off (some YouTube uses, some standalone playback, advertising spots).
- Genre convention demands it (modern hard-style EDM, aggressive hip-hop, hyperpop — the squash is part of the aesthetic).

## Reading PLR/PSR in Live 12 stock
Live 12 has **no PLR or PSR meter** and no LUFS meter, so you cannot read these values natively. Workarounds:
- **Limiter gain reduction** is a proxy: 1–3 dB GR = preserving dynamics, 4–6 dB GR = compressing dynamics noticeably, 7+ dB GR = squashing aggressively.
- **By ear:** A/B with limiter bypassed vs engaged. If the bypass sounds dramatically punchier on transients and the limited version sounds flat/tired, you're past the useful range.
- **External meter:** import the bounce into a free LUFS+TP meter and subtract integrated LUFS from peak — that's PLR.

## How to spot squashed material in a session
- Master Limiter showing 6+ dB of constant gain reduction during entire choruses.
- Transients (kick, snare) all hitting the ceiling identically — the **shape** of the waveform looks like a brick.
- Glue Compressor pulling 4+ dB GR in addition to the limiter — over-compressed before the limiter even gets the signal.
- The mix loses kick punch when limiter is engaged.

## How to act
When the user says "more punch", "more dynamics", "less squashed": reduce Limiter Gain by 1–3 dB and reduce Glue Compressor input/threshold so GR stays under 2 dB, then re-evaluate. When they say "too dynamic" or "feels weak" on a streaming target, verify the integrated LUFS (external meter) before adding more limiting — if the track is already at -14, the answer is mix-level density, not more limiting. Communicate that PLR/PSR cannot be measured stock in Live 12; gain-reduction readouts are the only in-DAW proxy.
