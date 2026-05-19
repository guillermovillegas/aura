---
id: time-stretch-automation
title: Time-stretching automation alongside MIDI in Live
tags: [automation, workflow, arrangement, ableton-feature]
synonyms: [double automation length, stretch automation, divide automation by 2, multiply automation, scale automation with notes, lengthen riser]
intent: shape-workflow
related: [parameter-modulation, live-clip-vs-arrangement-automation, build-tension]
spv: []
source_channel: "Mr. Bill"
source_video_url: "https://www.youtube.com/watch?v=LDeiJvWcPtU"
source_video_title: "Mr. Bill - Ableton Tutorial 66: Multiplying & Dividing Automation"
---

## What this teaches
Arrangement-view automation does not scale when you use the standard *2 or /2 MIDI shortcuts on a clip. The fix is to consolidate the whole section to a single Session-view scene first — automation rides along into the scene's clips, and from there the clip note panel's multiply/divide commands operate on both notes and automation simultaneously. Then paste the scene contents back into Arrangement at the new length.

## Why it matters
Risers, build-ups, and any section whose interest depends on automated filter sweeps, dispersion, pan motion, or reverb sends need to time-scale as a single block. Manually rewriting every automation lane when you stretch a 16-bar build to 32 bars is error-prone and slow.

## How to do it in Live 12 stock devices
1. In Arrangement, select the time range you want to stretch (e.g. an entire riser block) across every track that participates.
2. Right-click the selection and choose **Consolidate Time to New Scene**. Live captures the audio, MIDI, and automation into clips placed in a fresh Session scene.
3. Switch to Session view. For each MIDI clip, open the clip Notes panel — `*2` (multiply length) and `/2` (divide length) are now enabled, and they affect note positions *plus* every automation lane stored in the clip.
4. Apply `*2` to every clip in the scene.
5. Back in Arrangement, use **Edit > Insert Time** (Ctrl/Cmd+I) to open the needed gap, then paste the stretched scene contents into the gap.

## When to use
Any time you need to fit an existing produced section to a new bar count — extending a riser, halving a transition, syncing an automated motion to a re-cut intro.

## Pitfalls
- Doing `*2` directly in Arrangement view stretches notes but leaves automation untouched, breaking every modulated sweep.
- Forgetting to include all participating tracks in the consolidate selection — any track left out keeps the old automation length.
- Audio clips become real audio files in the scene; if you need destructive freeze-and-flatten avoided, separate MIDI-only and audio-only stretches.

## Source
Mr. Bill — Multiplying & Dividing Automation. https://www.youtube.com/watch?v=LDeiJvWcPtU
