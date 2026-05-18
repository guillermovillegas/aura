---
id: intro-conventions
title: Intro conventions by genre
tags: [song-structure, arrangement, intro]
synonyms: [song intro, opening section, first 16 bars, dj intro, radio intro, cold open, intro length]
intent: shape-arrangement
related: [dance-music-structure, verse-chorus-bridge, 8-16-32-bar-phrasing]
spv: []
---

## What producers mean
The intro is the first section of a track — the part before any main hook arrives. Its job is genre-specific. A DJ-friendly house intro is 32 bars of drums and percussion meant for mixing. A pop radio intro is 4–8 bars of an instrumental hook to grab attention before the verse. A hip-hop intro might be a sampled spoken-word or a producer tag. An ambient intro could be 90 seconds of texture before any rhythm. Producers default to genre conventions because club DJs, playlist algorithms, and listener expectations are calibrated to them.

## How to do it in Live 12 stock
- Decide intro length first — it dictates the first arrangement locator. Use **Arrangement Locators** (Cmd/Ctrl+L) to mark INTRO and the section after it.
- Reference defaults by genre (these match what playlist editors and DJs expect):
  - **House / tech house / techno** — 32 bars (16 if shorter). Kick on 1, percussion gradually layering in every 8 bars, no bass for the first 16 bars to leave room for DJ blending.
  - **Drum & bass** — 32 bars of "DJ intro" (kick + hi-hat + atmosphere) before the first drop.
  - **Dubstep / trap** — 8 or 16 bars of atmospheric intro into a build, then drop. Shorter than house because the format is listening-first, mixing-second.
  - **Pop** — 4–8 bars; lead instrumental hook (the post-chorus melody, often) into verse 1. Streaming-era pop sometimes starts directly on the vocal at 0:00.
  - **Hip-hop** — 4–16 bars; producer tag, sampled dialogue, or beat playing solo before the first verse.
  - **Rock** — 4–8 bars of riff or full-band hit before verse 1. Sometimes a cold vocal open.
  - **Ambient / cinematic** — 30 seconds to 2 minutes; no rule, but slow rise is expected.
- Build the intro using **removeElements** logic — start with the final arrangement and strip layers backwards. The intro is usually 30–50% of the part density of the drop/chorus.
- For DJ intros, ensure the first 16 bars have **no melodic identity** so the outgoing track's melody isn't fighting an incoming hook. Drums + percussion + atmosphere only.
- Use **createMidiClip** and **launchClip** to sketch the intro layers, then commit to arrangement via **dragToArrangement**.
- Place a one-bar drop-out (silent gap) one bar before the post-intro section starts — the "breath" that announces "the song is starting now". Automate volume to -inf on the last beat of bar 31 (in a 32-bar intro).

## When to use
Every track has an intro. Decide its length and density before writing the rest of the arrangement — it's harder to add an intro later than to write one in.

## When NOT to use
Don't impose a 32-bar DJ intro on music that won't be DJ'd (album cuts, sync placements, ad spots). Don't impose a 4-bar pop intro on a club track meant for the dancefloor. Match the convention to the platform the track will live on.
