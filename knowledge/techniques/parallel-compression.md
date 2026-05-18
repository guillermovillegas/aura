---
id: parallel-compression
title: Parallel compression
tags: [technique, dynamics, parallel]
synonyms: [New York compression, NY comp, smash bus, parallel smash, drum bus comp, upward parallel]
intent: apply-technique
related: [punchy-transients, glued-cohesive, parallel-saturation, sidechain-compression]
spv: [punchy@drum, thick@vocal, fat@drum]
---

## What producers mean
"Parallel comp the drums" or "New York comp on the vocal" means blending a heavily compressed copy of a track underneath the dry original. You keep the transient snap and dynamic life of the clean signal but add body, weight and sustained energy from the squashed copy. Drums get thicker and louder without losing punch; vocals feel forward and present without sounding compressed.

## How it works
A compressor that crushes the signal (high ratio, low threshold) lifts up the quiet tail of every hit — the room, the sustain, the body. By itself it sounds lifeless and pumpy. Summed under the dry signal, the transients still pop (they come from the dry path) while the body is filled in from the compressed path. The two-path sum is what gives "size."

## How to do it in Live 12 Suite
1. **Return-track method (preferred):**
   - Create a new Return track (or `createAudioTrack` then route as a send).
   - Insert **Compressor** (or **Glue Compressor**) on the return.
   - Compressor: Ratio 8:1 to ∞:1, Threshold low enough for 8-15 dB of gain reduction, Attack 5-30 ms (let transients through), Release 80-150 ms (fast — pumps in time).
   - On the source track (drum bus, vocal), turn up the **Send** to that return until the blend feels right (usually starts around -10 dB).
2. **Rack method:** wrap the source in an **Audio Effect Rack**, create two parallel chains — one dry, one with the smasher compressor. Use the rack's chain volume to mix in the smashed copy.
3. Use **loadDevice** to drop Compressor onto the return, **setDeviceParam** to set ratio/threshold/attack/release, and **setMixer** to balance the send level.

Optional: add a touch of **Saturator** or **Drum Buss** drive on the parallel chain to bring out harmonics in the squashed copy.

## When to use
Thin or dry drums that need weight; vocals that need presence without obvious compression; rock/hip-hop drum buses; anywhere you want "more without louder."

## When NOT to use
Already-compressed loops or sample-pack drums that are smashed flat — you'll just add mud. Skip on delicate acoustic material where the artifacts of heavy compression become audible in the blend.

## Common mistakes
- Blending in too much parallel → the squashed character takes over and transients disappear.
- Attack too fast → kills the transients in the parallel path; you lose the punch contrast that makes the technique work.
- Phase issues from latency-compensation differences in third-party plugins on one chain — stick to stock devices or render to commit.
- Forgetting the dry path: if you put the comp inline and call it "parallel," it isn't.
