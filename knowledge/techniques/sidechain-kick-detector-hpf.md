---
id: sidechain-kick-detector-hpf
title: High-passing the sidechain detector to track the kick transient
tags: [technique, sidechain, mixing, detail]
synonyms: [sidechain HPF, detector EQ, snappier sidechain, transient-only sidechain, kick click trigger]
intent: shape-technique
related: [sidechain-compression, sidechain-with-envelope-follower]
spv: []
source_channel: "Ableton Tips by PML"
source_video_url: "https://www.youtube.com/watch?v=oDfCSWpN0Hc"
source_video_title: "3 Levels of Sidechain Techniques: Beginner to Pro"
---

## What this teaches
Live's Compressor has a built-in EQ on the sidechain detector path. By high-passing the detector input above the kick body and into the click region (2-6 kHz), the compressor reacts to the kick's transient rather than its long sub tail. The duck becomes snappier — it starts on the click and recovers before the kick's sustain finishes — and the bass feels punchier rather than washed.

## Why it matters
A kick's low frequencies last 80-200 ms; its click lasts 5-20 ms. Triggering off the long part means the bass stays ducked through the whole kick sustain, robbing groove. Triggering off the click ducks for a much shorter, more rhythmic window.

## How to do it in Live 12 stock devices
1. On the bass, insert **Compressor**. Open the left sidebar arrow to expose the **Sidechain** section.
2. Enable **Sidechain**. Set **Audio From** to the kick track (post or pre-FX).
3. Enable the small **EQ** toggle inside the sidechain block. Switch its filter type to a **High-Pass** or a bell with high Q centred around 3-5 kHz.
4. Audition the sidechain (headphone icon) — you should hear only the kick's click and top, not its body.
5. Adjust Threshold so the gain-reduction meter dips 4-6 dB on each click. Attack 0.1-1 ms. Release 60-120 ms — shorter than a body-triggered duck because the detector now releases quickly.
6. Verify in mix context: the duck should feel like a tight rhythmic ghost of the kick, not a long swell.

## When to use
- Tech house and house basslines where the duck needs to *snap* on the beat.
- DnB and bass music where the kick body and reese fundamental occupy overlapping low frequencies but you don't want the entire reese to flap.
- Drum bus sidechain into pads where the pad should pulse with the kick attack only.

## Pitfalls
- High-passing too high (above 8 kHz) makes the detector unreliable on kicks with little high content. Audition first.
- Forgetting to disable the detector EQ when changing kicks — a new kick may have a click in a different band.
- Long Release combined with a detector-EQ HPF causes weird gaps where the bass keeps ducking even though the click is gone; pull Release shorter.

## Source
Ableton Tips by PML — 3 Levels of Sidechain Techniques. https://www.youtube.com/watch?v=oDfCSWpN0Hc
