---
id: sidechain-compression
title: Sidechain compression
tags: [technique, dynamics, sidechain]
synonyms: [pumping, ducking, sidechain pump, kick-bass duck, sidechained bass, kick ducking, make room for the kick]
intent: apply-technique
related: [sidechain-pumping, dynamic-breathing, frequency-carving, parallel-compression]
spv: [pumping@*, ducking@*]
---

## What producers mean
"Sidechain the bass to the kick" is the classic move: every time the kick hits, the bass dips out of the way, opening a hole for the low-end transient and creating the rhythmic breathing motion that defines house, EDM, modern pop, and a lot of hip-hop. Done transparently it just stops the kick and bass from masking each other; pushed harder it becomes an obvious pumping groove element.

## How it works
A compressor on the **target** track (bass) listens not to its own signal but to an **external trigger** (the kick). When the kick crosses the threshold, the compressor ducks the bass. The bass recovers in time for the next downbeat. The "external" sidechain input bypasses normal detection — the bass's own level doesn't matter, only the kick.

## How to do it in Live 12 Suite
1. On the **target track** (bass), insert **Compressor**.
2. Open the compressor's left sidebar arrow → enable **Sidechain**.
3. **Audio From** → select the **kick track** (post or pre-FX as needed).
4. **Ratio**: 4:1 to 8:1.
5. **Threshold**: -20 to -10 dB — set so the gain-reduction meter dips 4-8 dB on every kick.
6. **Attack**: 0.1-3 ms (fast — you want the duck to start instantly with the transient).
7. **Release**: 80-180 ms (match the tempo; a release that finishes just before the next kick gives the iconic pump).
8. Enable the sidechain **HPF at ~80-120 Hz** so only the kick body triggers the detector — stops hats/snare from causing extra ducking.
9. Use **setSidechainSource** to wire the kick into the compressor's external input automatically, then `setDeviceParam` to dial threshold/ratio/attack/release.

Tip: A/B with the compressor's **Audition** (headphone icon next to the sidechain section) — it lets you hear exactly what the detector is reacting to.

## When to use
Any time the kick and bass occupy overlapping low-mid energy (sub bass under a punchy kick, pad covering the kick fundamental, dense mix bus that needs a 0.5 dB groove pulse).

## When NOT to use
Don't sidechain when the kick and bass are already in different frequency zones and feel locked — you'll just kill bass energy. Avoid pumping on a sparse acoustic ballad or anything where rhythmic breathing fights the genre.

## Common mistakes
- Threshold too low → bass never recovers between kicks and the track sounds gutless.
- Release too short → audible chatter/buzz at the duck recovery (sometimes wanted in big-room EDM, usually not).
- Sidechaining the kick to the bass instead of bass to the kick — yes, people do this by accident.
- Forgetting the sidechain HPF: hi-hats trigger the duck and the bass flutters under the hats.
- Using the **Glue** compressor for this — Glue has no external sidechain input. Use **Compressor**.
