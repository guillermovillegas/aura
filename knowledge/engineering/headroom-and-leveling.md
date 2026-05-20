---
id: headroom-and-leveling
title: Headroom and leveling for mix and master
tags: [engineering, headroom, dynamics, mastering]
synonyms: [dynamic-range-budget, peak-margin, mix-ceiling, leveling, RMS-target]
intent: shape-engineering
related: [gain-staging, mastering-chain-anatomy, loudness-targets, dynamic-range]
spv: []
---

## Headroom as a budget
Headroom is the spread between the loudest peak and the digital ceiling. Treat it as a budget you allocate to four things, in order: transient peaks, processor non-linearity, mastering loudness lift, and intersample peak safety. Spend it all in one place and the other three suffer.

## Typical budget on the mix bus
- Transient peaks vs RMS: a healthy mix has 10 to 14 dB of crest factor. Drums and percussion want the high end of that range; pads and basses sit lower.
- Pre-mastering peak: -6 to -3 dBFS true peak.
- Pre-mastering RMS: -18 to -14 dBFS, depending on density. Anything denser leaves no room for the master to glue.
- After mastering: -1.0 dBTP ceiling for streaming, -0.3 dBTP for CD or render-to-render handoff.

## Where to leave room for transients
Drums (kick, snare, claps) are the loudest peaks in most mixes. If you compress them flat into the body, you lose the snap that defines the genre. Instead, leave 4 to 6 dB of transient overshoot above the body level. The limiter at the end can clip that overshoot intentionally for loudness, but only if it is there to start with.

## Master ceiling and intersample peaks
A peak meter reads samples. The analog signal between samples can reconstruct higher — by up to 3 dB in pathological cases. A true-peak limiter (Live's Limiter with True Peak on, or Pro-L 2) catches the reconstructed peaks. Set ceiling -1.0 dBTP for Spotify / Apple, -0.3 dBTP if you are sure the next stage will not re-encode.

## Leveling vs limiting
Leveling is slow, low-ratio gain reduction (a comp at 2:1 with 100 ms attack, 300 ms release) that rides the mix into a tighter dynamic window without changing transient character. Limiting is fast, infinite-ratio clamping at the ceiling. A good chain levels first, limits last; one cannot replace the other.

## Practical levels worksheet
- Kick peak vs mix bus: -8 dBFS kick peak when bus reads -6 dBFS peak.
- Vocal RMS vs instrumental RMS: vocal 3 to 6 dB above instrumental average.
- Sub bass RMS vs kick RMS: similar, with the kick winning the transient.
