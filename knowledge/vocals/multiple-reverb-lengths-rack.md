---
id: multiple-reverb-lengths-rack
title: Stacking short, medium, and long reverbs in one rack
tags: [vocals, reverb, mixing, automation]
synonyms: [layered reverbs, multi-reverb rack, short medium long verb, automated reverb swap, parallel reverb rack]
intent: shape-mixing
related: [print-reverb-tail, mix-a-vocal, dessing-before-reverb-send]
spv: []
source_channel: "Reid Stefan"
source_video_url: "https://www.youtube.com/watch?v=D_VvXYfiAdI"
source_video_title: "How To Mix Vocals in Ableton Start to Finish (Reid Stefan)"
---

## What this teaches
Build a single Audio Effect Rack containing three parallel chains — short reverb (room/plate, 0.5-1 s), medium reverb (1.5-2.5 s), and long reverb (4-8 s, black-hole-style). Each chain has its own Utility for volume control. Across a vocal performance, automate the three chain volumes independently: dense verses use only the short reverb, the chorus opens the medium reverb, and bridge or held final words trigger the long reverb. One rack, three reverb worlds, full automation control.

## Why it matters
Cutting between reverbs by enabling/disabling separate sends is fiddly and prone to clicks. A multi-chain rack keeps everything routed in parallel; you only automate the chain Utility gains. Transitions are smooth and the rack stays as one mental unit.

## How to do it in Live 12 stock devices
1. On the lead vocal (or a vocal return), insert an **Audio Effect Rack**.
2. Create four chains: `dry`, `short-reverb`, `medium-reverb`, `long-reverb`.
3. `dry` is empty — this is the always-on lead.
4. `short-reverb`: insert **Reverb**, Decay 0.6 s, Pre-Delay 25 ms, Wet 100%. Then insert **Utility** for chain volume.
5. `medium-reverb`: insert **Hybrid Reverb** in plate algorithm, Decay 2 s, Pre-Delay 50 ms, Wet 100%, then Utility.
6. `long-reverb`: insert a long ambient reverb (Hybrid Reverb Convolution or a third-party like Eventide Blackhole), Decay 6 s, Wet 100%, then Utility.
7. In the rack's chain mixer, set initial gains: short -10 dB (always present), medium -∞ (silent), long -∞ (silent).
8. Automate the Utility chain-gain knobs on the arrangement view:
   - Short stays at -10 across the whole song.
   - Medium ramps up at chorus entry.
   - Long opens for the last word of the chorus and held bridge phrases.
9. Optional: insert a pre-reverb de-esser in each chain before the reverb device (see dessing-before-reverb-send).

## When to use
- Pop vocals with dynamic arrangement contrast between verse and chorus.
- Any vocal where automated reverb length is part of the production.
- Cinematic vocal moments where the final word needs a swelling tail.

## Pitfalls
- Forgetting Wet at 100% inside each chain — Live's reverbs default to ~30% mix, and the chain Utility doesn't compensate.
- Stacking all three at full level during the chorus — the vocal disappears into mush. Crossfade between lengths rather than summing them.
- Per-chain devices being non-parallel internally. Verify each chain processes only its reverb.

## Source
Reid Stefan — How To Mix Vocals in Ableton. https://www.youtube.com/watch?v=D_VvXYfiAdI
