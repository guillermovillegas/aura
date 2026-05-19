---
id: parallel-rap-vocal-compression
title: Parallel-compress rap leads with 10% wet for in-your-face presence
tags: [vocals, mixing, compression, rap]
synonyms: [parallel vox, rap vocal glue, all-button 1176 parallel, parallel squash vocals, smashed vocal blend]
intent: shape-mixing
related: [parallel-compression, mix-a-vocal, vocal-tracking]
spv: []
source_channel: "Reid Stefan"
source_video_url: "https://www.youtube.com/watch?v=D_VvXYfiAdI"
source_video_title: "How To Mix Vocals in Ableton Start to Finish (Reid Stefan)"
---

## What this teaches
Set up a heavily-compressed parallel version of the lead rap vocal (think 1176-style fast attack + fast release + all-buttons-in / very high ratio), then blend in at 5-15% wet. The dry vocal stays dynamic and natural; the parallel layer adds the squashed "in-your-face" presence that radio rap mixes have, without flattening the dynamic envelope of the lead itself.

## Why it matters
Heavy compression on the main vocal kills the rhythmic flow of rap delivery — pushed consonants, breath dynamics, micro-timing variations. Parallel compression preserves all of that on the dry path while a separate squashed copy contributes density and aggression behind it.

## How to do it in Live 12 stock devices
1. On the lead rap vocal track, insert an **Audio Effect Rack** as the last device.
2. Inside the rack, create two chains: name them `dry` and `parallel`.
3. The `dry` chain stays empty.
4. In the `parallel` chain, insert **Compressor** (or a third-party 1176-style emulator if available):
   - Ratio: 20:1 (Live's Compressor max), or use the **Limit** mode for the most aggressive squash.
   - Attack: 0.1 ms (fastest).
   - Release: 50-100 ms (fast).
   - Threshold: pull down until gain reduction shows 10-20 dB on louder syllables.
   - Output: drop output gain by the same amount to roughly match the dry chain.
5. In the rack's chain mixer, set the `parallel` chain's volume around -20 to -15 dB (this is the 5-10% blend).
6. Trim by ear: solo the lead, A/B the rack on/off. The parallel layer should make the vocal feel denser and more present, not louder.
7. For extra colour, insert a gentle **Saturator** before the Compressor in the parallel chain to add harmonic grit.

## When to use
- Rap leads where the dry vocal already sits well but lacks weight against a dense beat.
- Trap, drill, modern hip-hop where vocals need to sit "on top of" rather than "in front of" the production.
- Pop vocals in chorus sections only (automate the parallel chain's volume up at the chorus, down at the verse).

## Pitfalls
- Blending the parallel too loud (above 25%) — vocal sounds squashed instead of dense. Trust 5-10%.
- Skipping the output match — a loud parallel chain just makes the vocal louder, masking whether the compression is helping.
- Using parallel compression on singing vocals where dynamic detail matters. Singing usually wants gentler bus compression (2-3:1, slow attack).

## Source
Reid Stefan — How To Mix Vocals in Ableton. https://www.youtube.com/watch?v=D_VvXYfiAdI
