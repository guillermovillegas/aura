---
id: adlib-telephone-and-stereo-effects
title: Carving ad-libs with low-cut, ping-pong, and ducking
tags: [vocals, mixing, ad-libs, effects]
synonyms: [adlibs effects, telephone vocal, panned adlibs, ping-pong ad-libs, separate adlibs from lead]
intent: shape-mixing
related: [parallel-rap-vocal-compression, mix-a-vocal]
spv: []
source_channel: "Reid Stefan"
source_video_url: "https://www.youtube.com/watch?v=D_VvXYfiAdI"
source_video_title: "How To Mix Vocals in Ableton Start to Finish (Reid Stefan)"
---

## What this teaches
Ad-libs should sit *around* the lead vocal, not compete with it. Three cheap moves separate them: a high-pass around 300 Hz (telephone-style filter so they don't crowd the lead's body), a ping-pong delay panned across the stereo field, and ducking so the delay echoes drop whenever new ad-libs hit. This carves a distinct sonic seat for the ad-libs without lowering their level.

## Why it matters
Ad-libs at full bandwidth mixed centrally collide directly with the lead vocal. Filtering them and pushing them stereo gives the listener two simultaneous vocal layers that occupy different perceived spaces — width and depth perception do the masking work that volume cuts can't.

## How to do it in Live 12 stock devices
1. Group all ad-lib tracks (Cmd/Ctrl+G) → name the group `adlibs`.
2. Insert **EQ Eight** on the group bus. Set a 24 dB/oct high-pass around 300 Hz. Add a gentle high-cut around 8-10 kHz to push the ad-libs further behind the lead. Listen — the ad-libs should sound like they're coming through a small speaker.
3. Insert **Echo** after the EQ. Set:
   - Mode: **Ping-Pong**
   - Time: 1/4 or 1/8 note synced.
   - Feedback: 30-45%.
   - Filter: high-pass at 500 Hz, low-pass at 4 kHz on the delay path (cleans the repeats).
   - Enable **Ducking**: this makes the delay duck when the ad-lib retriggers, preventing the echoes from piling up under new lines.
4. (Optional) Add a touch of **Wobble** in Echo's modulation section for slight pitch drift — gives the ad-libs a "live" feel.
5. Insert **Auto Pan** before the Echo on the dry signal at low rate (0.1-0.3 Hz) and shallow amount (15-25%) so the ad-libs themselves drift left/right while the delay ping-pongs.
6. Trim the group bus down by 2-4 dB versus the lead — the ad-libs should feel like decoration, not lead material.

## When to use
- Modern rap/trap mixes with dense ad-lib layers behind the main vocal.
- Pop production where ad-libs accent every other phrase.
- Anywhere multiple secondary vocal layers crowd the centre of the mix.

## Pitfalls
- High-passing too aggressively (above 500 Hz) makes the ad-libs sound thin and detached. 250-350 Hz is the usable range.
- Ping-pong delay with feedback >50% piles repeats faster than ad-libs arrive — even with ducking it muddles fast. Keep feedback moderate.
- Auto Pan on stereo source can collapse to mono ambiguity. Verify in mono compatibility.

## Source
Reid Stefan — How To Mix Vocals in Ableton. https://www.youtube.com/watch?v=D_VvXYfiAdI
