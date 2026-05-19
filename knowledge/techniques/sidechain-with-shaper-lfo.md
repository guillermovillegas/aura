---
id: sidechain-with-shaper-lfo
title: Sidechain pumping with Shaper instead of a Compressor
tags: [technique, sidechain, modulation, lfo]
synonyms: [LFO sidechain, shaper sidechain, volume-shaper duck, drawn duck curve, kick-less pump, ghost sidechain]
intent: shape-technique
related: [sidechain-compression, parameter-modulation, sidechain-with-envelope-follower]
spv: [pumping@*]
source_channel: "Ableton Tips by PML"
source_video_url: "https://www.youtube.com/watch?v=oDfCSWpN0Hc"
source_video_title: "3 Levels of Sidechain Techniques: Beginner to Pro"
---

## What this teaches
Instead of triggering a Compressor off the kick, draw the duck shape directly with Live's **Shaper** modulating a **Utility** gain knob. The pump is now a designed curve — you control the exact attack slope, depth, and recovery shape independent of any audio detector. The pump also plays when the kick is silent, which lets the bass keep "breathing" across breaks and build-ups without a ghost-kick send.

## Why it matters
Compressor-driven sidechain depends on the kick being present and at consistent level. Shaper-driven pump is a pure visual envelope synced to tempo, so the bass groove keeps its movement during kick-out sections — useful in techno breakdowns, intros, and any moment where the kick drops but you still want the rhythmic pulse.

## How to do it in Live 12 stock devices
1. On the bass track, insert **Shaper** followed by **Utility**.
2. In Shaper, click **Map** and select Utility's **Gain** knob.
3. Disable Shaper's grid Snap so you can place points freely. Draw a downward curve at the start of each beat, with a fast drop and a slower recovery — a classic 4/4 pump shape over one bar.
4. The default Shaper output range is too wide and can boost the gain above 0 dB. Click the **Mod** indicator on Utility's Gain knob to enter remote-range mode, and limit the upper range to 50% so the modulation can only reduce gain, never raise it.
5. Set Shaper Rate to 1 Bar (or 1/2 if you want twice-per-bar pump).
6. Tune the curve depth and slope to taste. Hold Alt-drag between two points to add a curve segment for a steeper or softer recovery.
7. To enable/disable the pump in arrangement, automate Utility's Device On switch rather than the depth.

## When to use
Techno and house breakdowns where the bass should pump even with the kick muted. Pad/lead pumping that needs an identical shape every bar regardless of source material. Genres where the "wrong" attack of a Compressor (with its detector lag) is too soft.

## Pitfalls
- Forgetting to clamp the mod range to 50% — the gain knob hits +35 dB territory and you blow up the bus.
- Using Shaper on the bass and ALSO sidechain-compressing it; the two stack and the bass disappears.
- Drawing a pump curve longer than 1 bar — phase drifts against the kick over time. Match curve length to the kick cycle.

## Source
Ableton Tips by PML — 3 Levels of Sidechain Techniques. https://www.youtube.com/watch?v=oDfCSWpN0Hc
