---
id: temp-track-and-spotting
title: Temp track and spotting (workflow)
tags: [film-scoring, workflow, spotting, temp-track, picture-sync]
synonyms: [temp track, temp score, spotting, spotting session, click track, hit points, film workflow]
intent: shape-scoring-technique
related: [synchronization-and-hit-points, mockup-and-realism, scoring-for-genre]
spv: []
---

## What it is
The pre-writing workflow that gets a composer ready to score a scene. Three connected concepts:

- **Spotting** — the meeting between director, editor, and composer where they watch the picture together and decide which scenes need music ("spot the music"). Outputs a cue list: where music starts, where it ends, what each cue should do dramatically.
- **Temp track** — placeholder music dropped into the edit by the editor (usually pre-existing recordings from other films) so the cut can be tested with sound. The composer often inherits a temp track and is expected to write material that lives in the same emotional and tempo space — sometimes a blessing, often a curse ("temp love").
- **Click track** — a metronome aligned to picture timing so the composer can synchronize hits to frame-accurate events.

## Spotting session checklist
- Cue start (timecode) and end (timecode)
- Length in seconds and bars at chosen tempo
- Dramatic function (introduce a character, signal a turn, underscore dialogue, build to a cut)
- Key emotional adjective ("ominous", "warm", "regretful")
- Hit points within the cue — moments that need musical punctuation (door slam, eye contact, edit cut)
- Whether music continues through dialogue, ducks under it, or stops

## Tempo and meter decisions
Pick a tempo that lets your important hit points land on strong beats. If a key visual happens at 00:01:14.20 and you set the cue at 120 BPM starting at 00:01:08.00, that visual lands at bar 4 beat 1 — clean. If it would land mid-beat, choose a different tempo or shift the cue start.

## How to set this up in Live 12
- Import the picture as a video file (Live supports video on a single video track) — drag the .mov/.mp4 into the timeline
- Set the project tempo and bar length so hit-point timecodes align with bar lines (you can use a tempo map / tempo automation lane for variable-tempo cues)
- Add Locators (right-click in transport area) at each spotted hit point with descriptive names ("door slam", "eyes meet", "cut to wide")
- Generate a click via Metronome with project tempo; bounce to audio if you need to share with collaborators
- Keep the temp track on its own audio track with a high-shelf -6 dB and slight saturation so it sounds "background"; mute when auditioning your own cue

## Temp love and how to avoid it
- Listen to the temp ONCE for emotional reference, then mute it before you write
- Identify what about the temp works (the tempo? the orchestration? the dynamic shape?) and aim to satisfy that function with original material
- Write a cue that does the dramatic job, even if it differs from temp; bring it to the director with the conviction that scoring is a creative service, not a copying service

## When to invoke
User asks for "spotting", "temp track", "scoring workflow", "click track", "hit points", "to picture", "writing to film".
