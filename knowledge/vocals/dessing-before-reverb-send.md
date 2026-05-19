---
id: dessing-before-reverb-send
title: De-essing the reverb send (not the dry vocal) for smoother tails
tags: [vocals, mixing, reverb, de-esser]
synonyms: [de-ess reverb send, tame reverb sibilance, dark reverb trick, smooth vocal reverb, pre-reverb deesser]
intent: shape-mixing
related: [mix-a-vocal, print-reverb-tail]
spv: []
source_channel: "Reid Stefan"
source_video_url: "https://www.youtube.com/watch?v=D_VvXYfiAdI"
source_video_title: "How To Mix Vocals in Ableton Start to Finish (Reid Stefan)"
---

## What this teaches
Sibilance through a reverb plate or hall plug-in is uniquely unpleasant — the S and T transients excite the reverb's high-frequency response and produce a hissing, swirling tail. Inserting a de-esser *before* the reverb on the send path tames the sibilance feeding the reverb without darkening the dry vocal. The dry vocal keeps its presence; the reverb gets smooth.

## Why it matters
De-essing the dry vocal can dull its presence. De-essing the master reverb send catches the problem where it actually happens — in the reverb's response to high-frequency transients. Many "muddy reverb" complaints are actually sibilance reverberation that a pre-send de-esser fixes instantly.

## How to do it in Live 12 stock devices
1. Set up reverb on a **Return** track (e.g. Return A — Vocal Plate). Insert **Reverb** or **Hybrid Reverb**, decay 1.5-3 s.
2. On that same return track, *before* the reverb device, insert a de-esser. Live doesn't have a dedicated de-esser, so use one of:
   - **Multiband Dynamics** with the high band set to compress aggressively above 5-7 kHz (ratio 8:1, threshold around -25 dB).
   - **Dynamic EQ** (third-party) with a band at 6-8 kHz set to dynamic gain reduction.
3. Verify by soloing the return — when the lead hits an S or T sound, the de-esser meter should show 4-8 dB of high-band reduction.
4. Adjust the return's send level on the vocal track to taste. Because the reverb is being fed a de-essed signal, you can often run the reverb hotter without harshness.
5. The dry vocal's own de-esser (on the channel) can now be gentler — 2-4 dB max reduction — since the most painful sibilance was the part exciting the reverb.

## When to use
- Bright pop vocal chains with a long plate or hall reverb.
- Female vocals with naturally bright sibilance.
- Whenever a reverb sounds "hissy" or "swirly" on S sounds.

## Pitfalls
- De-essing too aggressively on the send removes the reverb's natural air. Aim for transparent — 4-6 dB max GR on the high band.
- Inserting the de-esser *after* the reverb instead of before — this just dulls the wet tail without addressing the trigger.
- Forgetting the return de-esser when you swap the dry vocal for a different take with different sibilance characteristics.

## Source
Reid Stefan — How To Mix Vocals in Ableton. https://www.youtube.com/watch?v=D_VvXYfiAdI
