---
id: dynamic-eq
title: Dynamic EQ
tags: [technique, eq, dynamics]
synonyms: [dynamic equalization, dyn EQ, frequency-dependent compression, smart EQ, resonance taming]
intent: apply-technique
related: [multiband-compression, mid-side-eq, frequency-carving, ott]
spv: [smooth@mix, controlled@vocal, tamed@harsh]
---

## What producers mean
A dynamic EQ band only attenuates (or boosts) when its frequency content crosses a threshold. Producers reach for it to **tame resonances that come and go** — a vocal that gets shouty at 3 kHz only on belted notes, a cymbal that's harsh at 8 kHz only on the loudest hits, a bass that booms at 80 Hz only on certain notes. A static EQ cut would hurt the sound the rest of the time; a dynamic cut only acts when needed.

## How it works
A dynamic EQ band is a compressor + a bell filter glued together. The detector listens to a narrow frequency range; when energy in that range exceeds threshold, a bell cut (or boost) is applied proportionally to how far over threshold the signal is. When the signal drops back, the EQ returns to flat.

## How to do it in Live 12 Suite
Live 12 has no dedicated dynamic EQ. The stock approximation is **Multiband Dynamics** with a single narrow band.

1. Insert **Multiband Dynamics** on the problem track.
2. Disable two of the three bands (Solo + bypass the bands you don't need by setting their thresholds to 0 dB and ratios to 1:1, or use the **A/B/H** activator buttons).
3. On the remaining band, set the **crossover frequencies** to narrow it around the offending zone — e.g. for a 3 kHz vocal resonance, set the lower crossover to ~2.6 kHz and the upper to ~3.4 kHz.
4. Set **Above** mode active, **Below** inactive. Threshold to taste (so reduction only triggers on the harsh peaks), Ratio 3:1 to 6:1, fast attack (1-5 ms), release 50-150 ms.
5. **Output gain** of that band stays at 0 dB (you want transparent attenuation, not a static cut).
6. Use **loadDevice** + **setDeviceParam** to set crossover edges and per-band threshold/ratio. The narrower the band, the closer it behaves to a true dynamic EQ bell.

Alternative: stack an **EQ Eight** static cut + an **Auto Filter** modulated by an Envelope Follower, but Multiband Dynamics is cleaner.

## When to use
De-essing (4-8 kHz on vocals), taming acoustic guitar pick clack, controlling resonant notes on bass, mastering moves where a static cut would dull the mix overall.

## When NOT to use
Broadband tonal shaping — use EQ Eight. Set-and-forget cuts where the resonance is constant — a static EQ cut is simpler and uses less CPU.

## Common mistakes
- Band too wide → acts like normal multiband compression and dulls everything in that region.
- Threshold too low → the band is always reducing, which is the same as a static cut.
- Forgetting to set the band's output gain to 0 — dynamic reduction stacked on a static boost gets confusing fast.
- Trying to use EQ Eight's bell with automation for "dynamic" behavior. Possible, but it's not dynamic — it's just automated.
