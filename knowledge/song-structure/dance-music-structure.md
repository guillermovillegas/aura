---
id: dance-music-structure
title: Dance music structure (intro / build / drop / breakdown)
tags: [song-structure, arrangement, dance, edm, dj]
synonyms: [edm structure, club arrangement, intro build drop, breakdown drop2, dj structure, dancefloor arrangement, two-drop form]
intent: shape-arrangement
related: [intro-conventions, tension-and-release, transitions-and-fills, 8-16-32-bar-phrasing]
spv: []
---

## What producers mean
Dance music is structured around the dancefloor and DJ mixing, not the verse/chorus song form. The canonical layout is: **Intro → Build 1 → Drop 1 → Breakdown → Build 2 → Drop 2 → Outro**. Intros and outros are long (32 bars) so DJs can blend in/out without melodic clash. Builds escalate tension. Drops are the high-energy payoff. The breakdown strips back to melodic content and acts as the emotional center before the second drop. Drop 2 must differ from Drop 1 — extra layer, vocal hook, half-time switch, key bump, or rebuild.

## How to do it in Live 12 stock
- Block out the bar map with **Arrangement Locators** before writing notes:
  - Intro: 32 bars (drums + atmosphere, no melody)
  - Build 1: 8 or 16 bars (snare roll, riser, HPF sweep, kick drops out last bar)
  - Drop 1: 16 or 32 bars (all main elements)
  - Breakdown: 16 or 32 bars (no kick, melodic focus, often a vocal)
  - Build 2: 8 or 16 bars
  - Drop 2: 16 or 32 bars (different from Drop 1)
  - Outro: 32 bars (drums fade out, no melody, mirror of intro)
- Tempo conventions: house 122–128, tech house 124–128, techno 130–138, trance 132–140, dubstep 140 (half-time = 70), DnB 170–178, trap 140–150 (half-time = 70–75), future bass 150–160.
- Build the drop first, then write the breakdown using the drop's melody at half density, then build outward to intro/outro. Working drop-first makes sure the energy peak exists before you spend time on transitions.
- Use **generatePattern('fourOnFloor')** for the house/techno kick spine in intro and drops. **applySpv('dropImpactWide')** at the start of each drop to bloom width, reverb tail, and filter open.
- The breakdown must reference the drop's main melody. Reuse the same MIDI on a softer patch (a piano, a single saw lead with chorus, a vocal chop) so the drop's payoff feels like the breakdown's idea returning bigger.
- Place a 1-beat silence at the end of every build (the "gap"). Cut all elements on the last 16th of the build's last bar with a clip end-point or automation dip to -inf.
- Use the Locator names INTRO / BUILD1 / DROP1 / BREAK / BUILD2 / DROP2 / OUTRO — Aura's arrangement tools key off these names.

## When to use
House, techno, tech house, trance, drum & bass, dubstep, trap, future bass, big-room — any genre where the track will be DJ-mixed or played in a club. Also the default for streaming-era electronic singles.

## When NOT to use
Skip on pop, rock, hip-hop, indie, ambient, jazz. Forcing build/drop onto a song-form track kills the vocal narrative and confuses listeners who expect verses and choruses.
