---
id: verse-chorus-bridge
title: Verse / chorus / bridge structure
tags: [song-structure, arrangement, pop, songwriting]
synonyms: [pop structure, verse chorus, vcv structure, abab form, bridge section, pre-chorus, second verse, hook, song form]
intent: shape-arrangement
related: [intro-conventions, tension-and-release, outros-and-cold-ends]
spv: []
---

## What producers mean
The verse/chorus/bridge form is the dominant convention in pop, rock, country, R&B, indie, and many singer-songwriter releases. The skeleton is: **Intro → Verse 1 → Pre-Chorus → Chorus → Verse 2 → Pre-Chorus → Chorus → Bridge → Chorus → Outro**. Verses tell the story and stay relatively low-energy. The chorus is the hook — the repeated, memorable section listeners come back for. The bridge is a contrast section (usually after the second chorus) that changes harmony, dynamics, or perspective before the final chorus pays it all off.

## How to do it in Live 12 stock
- Lay out the arrangement skeleton with **Arrangement Locators**. Typical bar counts:
  - Intro 4–8 bars
  - Verse 16 bars (or 8 bars × 2)
  - Pre-Chorus 4–8 bars
  - Chorus 8–16 bars
  - Verse 2 = same length as Verse 1
  - Bridge 8 bars (sometimes 4 or 16)
  - Final chorus 8–16 bars, often extended with a tag or repeat
  - Outro 4–8 bars
- Build the chorus first, then strip back to make the verse. In Live, write the chorus in **Session View**, duplicate the scene with **duplicateScene**, then delete or mute parts (kick, full drums, doubled vocals, pad layer) to make Verse 1. The verse should feel like the chorus minus 30–50% of the density.
- The pre-chorus is the *lift* into the hook — add a snare 1/8 build, raise the synth pad an octave, drop the kick out for the last bar so the chorus's downbeat hits harder. **applySpv** with a build/lift treatment on the pre-chorus bus.
- The bridge changes one of: **key** (modulate up a whole step or to the relative minor), **harmony** (use the IV chord as a starting point instead of the I), **drums** (half-time feel), or **vocal range** (drop into falsetto or up into head voice). One change is enough — bridges that flip everything lose the listener.
- Second verse density rule: V2 = V1 + one new element (ad-lib, counter-melody, pad layer). This keeps repetition from feeling static.
- Final chorus: add the top-octave doubled vocal, an extra drum layer (claps on 2&4 or tambourine on 8ths), and a 1-bar tag at the end repeating the hook line.
- Use **dragToArrangement** to commit Session loops to the timeline once the form is decided.

## When to use
Pop, rock, country, R&B, indie, folk — any song-form release where the vocal hook is the focal point and the listener needs orienting landmarks. Default for sync, radio, and playlist contexts.

## When NOT to use
Skip on dance music (use intro/build/drop/breakdown instead — see dance-music-structure.md), ambient, instrumental jazz, classical, or hip-hop where the structure is verse-only with no traditional chorus. Forcing verse/chorus onto rap tracks often kills the flow.
