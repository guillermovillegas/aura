---
id: delay-grids
title: Delay grids — divisions, dotted, triplet, ping-pong
tags: [engineering, delay, timing, rhythm, dub]
synonyms: [delay-times, delay-subdivisions, dotted-delay, triplet-delay, dub-delay]
intent: shape-engineering
related: [delay-techniques, reverb-routing, sidechain-math, tempo-genre-targets]
spv: []
---

## Why subdivision matters
A delay set to "1/4" lands on the next beat, doubling rhythmic emphasis. "1/8 dotted" lands on the off-half-beat, creating syncopation. "1/4 triplet" lands inside the beat, creating polyrhythmic motion. The subdivision is half of the delay's musical effect; the other half is feedback and tone.

## Common grids
- 1/4: doubles the beat. Pop vocal slap-back.
- 1/8: chops the beat. Edge-of-the-mix vocal echo.
- 1/8 dotted (1/8.): the U2 / Edge guitar trick. Creates 16th-note pulse against the kick.
- 1/4 triplet (1/4T): 3-against-4 polyrhythm. Common in trap and dnb.
- 1/16: rapid chatter; tight rhythmic doubling.
- 1/16 dotted: tighter U2 effect, denser polymeter.

## Delay time in milliseconds
At BPM, a quarter note = 60000 / BPM ms.
- 120 BPM: 1/4 = 500 ms, 1/8 = 250 ms, 1/8. = 375 ms, 1/4T = 333 ms, 1/16 = 125 ms.
- 128 BPM: 1/4 = 469 ms, 1/8 = 234 ms, 1/8. = 351 ms, 1/4T = 312 ms.
- 140 BPM: 1/4 = 429 ms, 1/8 = 214 ms, 1/8. = 321 ms, 1/4T = 286 ms.
- 174 BPM: 1/4 = 345 ms, 1/8 = 172 ms.

## Ping-pong + feedback
Ping-pong alternates the delay between L and R. Feedback above 50% creates a self-sustaining echo that can build to infinity unless filter or modulation degrades the repeats. Dub-style infinite delays use a high-pass filter inside the feedback path so repeats grow brighter and thinner over time, eventually vanishing. Live's Delay has a Feedback Filter on the device front panel.

## Sidechain the delay
A delay return that ducks during the dry vocal stays out of the way of articulation. Same technique as ducking reverb: sidechain a comp on the delay return, key it off the vocal. Repeats fill the gaps between phrases without smearing.

## Tempo-synced filter on the delay
Modulate the feedback filter with an LFO at 1/4 or 1/8: the repeats sweep open and closed in time. Dub techno uses this — a Delay with feedback 65%, an LFO at 1/4 modulating the low-pass cutoff between 800 Hz and 4 kHz.

## Common mistakes
- Untempo-synced delay times: arbitrary delays sound sloppy unless the source is also non-rhythmic.
- 1/8 delay on a vocal that already lands on 1/8s: tracking, not feel.
- Heavy stereo delay on bass: phase issues on mono fold.
- Delay feedback above 80%: tail never decays, eats headroom.
