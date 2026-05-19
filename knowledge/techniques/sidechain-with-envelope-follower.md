---
id: sidechain-with-envelope-follower
title: Frequency-specific ducking via Envelope Follower into EQ Eight
tags: [technique, sidechain, dynamic-eq, modulation]
synonyms: [dynamic sidechain, envelope follower eq, duck only the lows, frequency sidechain, surgical sidechain]
intent: shape-technique
related: [sidechain-compression, sidechain-with-shaper-lfo, dynamic-eq, frequency-carving]
spv: []
source_channel: "Ableton Tips by PML"
source_video_url: "https://www.youtube.com/watch?v=oDfCSWpN0Hc"
source_video_title: "3 Levels of Sidechain Techniques: Beginner to Pro"
---

## What this teaches
Standard sidechain compression ducks the entire bass signal whenever the kick hits, which can dim the harmonic top of the bass — the buzz, growl, or grit — along with the sub. Mapping an Envelope Follower from the kick to a single EQ Eight band on the bass ducks *only* the colliding low frequencies while leaving the bass's upper harmonics untouched. The result is far more transparent than full-signal pumping.

## Why it matters
On reese basses, distorted basslines, and tonal sub patches, the upper harmonics carry character that you do not want flapping under every kick. Frequency-selective ducking preserves the character while still clearing the sub for the kick transient.

## How to do it in Live 12 stock devices
1. On the bass track, insert **EQ Eight**. Pick one band, set it to a wide bell around 80-100 Hz, gain 0 dB. This is the band you will modulate.
2. On the kick track, insert **Envelope Follower** as the last device. Set Rise short (5-15 ms) and Fall to taste (60-150 ms).
3. In Envelope Follower, click **Map** and pick the **Gain** knob on the bass's EQ Eight band.
4. Test playback. By default a louder kick will *raise* the band's gain. To flip this into a duck, set Envelope Follower's **Min** to 50% and **Max** to 0% — now the EQ band sits at -ish neutral and pushes downward on each kick hit.
5. Adjust the EQ band's Q to widen or narrow the ducked region. Tighten Q if only the kick's fundamental is colliding; widen Q if the whole low-bass band needs to make room.
6. Verify with a second EQ Eight on the bass set to high-pass solo above 200 Hz — the highs should be unchanged.

## When to use
- Reese / neuro basses where the mid-band growl must stay alive under the kick.
- Vocal-bus ducking against a snare backbeat where you only want the low-mid clash to dip.
- Any source whose character lives outside the conflict band but whose conflict band needs ducking.

## Pitfalls
- Setting Min above Max creates an upward duck (boost on kick) — flip them.
- Envelope Follower rise too fast causes audible chatter on the band; ease the Rise to 8-15 ms.
- Using this on every bass band defeats the purpose — you reinvented full-signal compression with extra steps. Pick one or two bands.

## Source
Ableton Tips by PML — 3 Levels of Sidechain Techniques. https://www.youtube.com/watch?v=oDfCSWpN0Hc
