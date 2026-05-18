---
id: eq-swap-mixing
title: EQ swap mixing
tags: [dj-mixing, eq, transition, mixing-technique]
synonyms: [eq swap, eq mix, low swap, bass swap, kill the lows, high pass the outgoing, lows out lows in, three-band eq trick, low kill, mid kill]
intent: dj-mixing
related: [beatmatching-conventions, transition-lengths, harmonic-mixing-camelot]
spv: []
---

## What producers mean
The EQ swap is the most common DJ transition technique: as the outgoing track fades and the incoming track rises, you swap their EQ bands — typically cutting the lows on the outgoing track while opening the lows on the incoming, often combined with the inverse on the highs. The result avoids the muddy low-end pileup that two simultaneous kicks and bass lines produce. Producers and DJs say "kill the lows on the outgoing", "swap the bass at the drop", or just "EQ them out".

## How to do it in Live 12 Suite
The DJ-mixer 3-band EQ doesn't exist as a stock device that matches the Pioneer / Rane voicing exactly, but **EQ Three** (a Live stock device specifically designed for DJ-style 3-band cut/boost with kill switches) is the right tool. It's not in every Live install spotlight but it's there.

Setup on both DJ-style tracks:
1. `loadDevice(trackA, 'EQ Three')` and `loadDevice(trackB, 'EQ Three')`. Each gives you Low/Mid/High knobs plus per-band kill switches.
2. Default position is all knobs at 12 o'clock (unity). The kill switches fully remove the band when off — exactly what a real DJ mixer does.
3. Map each band's knob to a controller knob for live use (`Cmd+M`).

The EQ swap transition (most common version — low swap):
1. Beatmatch both tracks (see `beatmatching-conventions`). Incoming track is launched and locked to tempo but its fader is down.
2. Bring up the incoming track's fader with its **Low band killed** (kill switch off). The track plays with everything except bass — so the outgoing track's kick continues to anchor the groove.
3. At the transition bar (usually 16 or 32 bars in), kill the outgoing track's **Low band** and simultaneously open the incoming track's Low. The bass swaps in a single beat. The transition is now driven by the incoming track's low end.
4. Over the next 8–16 bars, swap the Mids (less critical) and then the Highs (handles the cymbals / hat layer). Outgoing track fades fully.

Variations:
- **High pass swap** — instead of EQ Three, use **Auto Filter** in High-Pass mode on the outgoing track. Sweep the cutoff up from 80 Hz to 800 Hz over 16 bars. Cleaner sweep feel than a sharp kill.
- **Low pass swap** — for darker, more dub-style transitions, low-pass the outgoing track sweeping down. The track gets muddier and recedes into the mix as the incoming opens up.
- **Combined kill** — kill outgoing lows AND highs simultaneously, leaving only mids for a "telephone" sound during the transition bar, then full incoming track. Sounds dramatic.

Aura tools: `loadDevice('EQ Three')` is the right call when the producer asks for DJ-style EQ swaps. `setDeviceParam` to automate the band gains, or set up macros and have a controller knob handle the swap live. `applySpv` if there's a stock "DJ swap" preset.

## When to use
Any blend transition between two tempo-matched tracks longer than a few bars. House, techno, drum'n'bass, hip-hop, anywhere DJs blend rather than cut.

## When NOT to use
Cut mixes (instant track-to-track) — there's no overlap to EQ-swap. Genres where the two tracks have radically different keys and you're not blending. Don't EQ-swap if the two tracks were never beat-matched in the first place; the chaos will be louder than the technique.
