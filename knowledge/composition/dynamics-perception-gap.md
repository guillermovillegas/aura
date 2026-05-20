---
id: dynamics-perception-gap
title: Dynamics perception gap — exaggerate or it disappears
tags: [composition, dynamics, performance, arrangement]
synonyms: [performer-vs-audience, dynamic-range, articulation-contrast, played-vs-heard]
intent: shape-composition
related: [tension-and-release-curves, simplify-as-default, call-and-response-construction]
spv: []
source_channel: "Adam Neely"
source_video_url: "https://www.youtube.com/watch?v=fpqObbD2YqE"
source_video_title: "Using DYNAMICS! (how to get good at music)"
---

# Dynamics perception gap

## What this principle teaches

What the performer feels as a large dynamic move the audience hears as a
small one. The difference between mezzo-piano and mezzo-forte feels huge
from the chair but reads as flat from the seat. To project dynamic
contrast on a recording, you have to exaggerate: a real piano part should
swing from pianissimo to forte, not mp to mf.

The same gap applies to MIDI programming. Default velocities of 100
everywhere read as constant intensity. Real dynamic shaping uses values
from 30 to 127 across a phrase, with the loudest hit on the phrase's
climax and the quietest hits two or three notes before it.

## When to use

- Any programmed instrument that should sound played, not stamped.
- Vocal comps where the singer is "performing dynamically" but the wave
  looks flat — automate volume in addition to compression.
- Lead synths in EDM — flat-velocity leads sound robotic; ramped velocity
  curves give them a sense of motion.

## How to implement in Live 12

1. Open the MIDI clip's Velocity editor. Select all notes; check the
   distribution — if every note is between 90 and 110, the dynamics are
   flat.
2. Pick the phrase's climax note(s). Set their velocity to 110-127.
3. Set the quietest two or three notes (often just before or after the
   climax) to 30-45.
4. Interpolate the rest with the velocity ramp tool. The phrase should now
   have an obvious arc when scrolled through.
5. If the synth doesn't respond audibly to velocity, route velocity to
   filter cutoff or amp in the synth's mod matrix.

## Common pitfalls

- Equating "softer" with "quieter overall." Dynamics is contrast, not
  volume. A phrase needs both quiet and loud notes, not just lower output.
- Sidechain ducking instead of real dynamics. Ducking gives rhythmic
  contrast; it does not give phrase-level dynamics.
- Velocity ramping every phrase the same way. Vary the shape — climax in
  the middle for some phrases, at the end for others.

## Source

Adam Neely critiquing surf-rock submissions: the band perceived they were
playing dynamically because they felt the contrast, but the recorded
playback was at uniform energy because their dynamic range from the
audience perspective was narrow. The fix is exaggeration.
