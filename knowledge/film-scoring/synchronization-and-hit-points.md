---
id: synchronization-and-hit-points
title: Synchronization and hit points
tags: [film-scoring, technique, sync, picture, midi-automation]
synonyms: [hit points, sync to picture, frame accurate, catch the cut, mickey mousing, sync points]
intent: shape-scoring-technique
related: [temp-track-and-spotting, tension-release-pacing, mockup-and-realism]
spv: []
---

## What it is
The practice of aligning specific musical events with specific picture events. A hit point is any frame where the score must respond — a punch lands, a door slams, the camera pushes in. The score either lands a downbeat, an accent, an articulation change, or a silence on that frame.

## Three approaches
- **Catch the cut** — write a tempo that puts a downbeat or strong-beat accent on the picture event. The cleanest, most powerful approach when one or two hits matter most.
- **Variable tempo / tempo mapping** — when many hits need to land and the picture editor has not cut for music, set up a tempo automation lane so the bars stretch and compress to put every hit on a strong beat. Common in modern action scoring.
- **Free time / streamer-and-punch** — record a freely conducted performance referencing a visual cue (streamer line on the picture, audible click count-in). Closer to a live recording session technique.

## Mickey Mousing
The practice (named for early Disney shorts) of having the score mimic on-screen action literally — descending pitch as a character falls, comic stinger on a pratfall. Used sparingly in modern scoring; can feel dated or comedic. Appropriate for animation, comedy, and self-aware sequences.

## Hit-point planning in Live 12
- Drop a Locator at each hit timecode
- For each Locator, decide whether it lands on bar 1, bar 2, beat 3, etc. — note this in the Locator name ("doorslam | bar4 beat1")
- Use Live's tempo automation lane (right-click track header → unfold Master tempo) to create per-bar tempo changes that align bars with hits
- Quantize MIDI hits to grid AFTER the tempo map is set, so a hit MIDI note placed on bar 4 beat 1 stays locked to the picture frame

## Frame accuracy
Film runs at 24 fps; one frame = 41.67 ms. Audio events misaligned by more than ~30 ms read as "late" or "early" to a sensitive viewer. Within 15 ms most viewers cannot perceive the offset. For percussive hits, line up the transient (zero-crossing of the attack) with the visual event, not the start of the audio file (which may have pre-attack silence).

## Stream Deck / external triggering
For live-scoring or hands-on capture, an external controller can fire MIDI notes at picture hits. In Live, map a controller pad to a clip launch on a hit-point track; record the resulting MIDI into a regular track. Useful for capturing impromptu reactions to picture during pre-writing.

## How to evoke in Live 12 stock devices
- For a hit point landing on bar 5 beat 1: a layered impact (taiko + Operator sine + brass stab) MIDI note placed precisely at bar 5 1.1.1
- For pre-hit anticipation: a short reverse-cymbal sample ending exactly at the hit frame; place its tail end on bar 5 1.1.1 and let the audio extend backward
- For post-hit ring-out: a sustained pad starting at the hit point with slow attack 200 ms, long release 4 s

## When to invoke
User asks for "hit point", "sync to picture", "catch the cut", "frame accurate", "Mickey Mouse", "sync the score", "tempo mapping for film".
