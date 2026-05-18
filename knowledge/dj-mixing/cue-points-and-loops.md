---
id: cue-points-and-loops
title: Cue points and loops for DJ tracks
tags: [dj-mixing, cue-points, loops, hot-cues]
synonyms: [cue points, hot cues, loop rolls, set the cue, drop cue, beat jump, loop in loop out, memory cue, hot cue pads, marker points]
intent: dj-mixing
related: [transition-lengths, beatmatching-conventions, key-tagging-tracks]
spv: []
---

## What producers mean
Cue points are bookmarks inside a track — the start of the drop, the breakdown, an a-cappella section, the first downbeat after the intro. Hot cues are cue points mapped to pads so you can trigger them instantly during a set, jumping playback to that position on the next beat. Loops are temporary repeats over a range of bars, often used to extend a section ("loop the breakdown to give myself time"), build tension ("loop roll the last bar"), or buy time for the next track to cue up.

## How to do it in Live 12 Suite
Live calls cue points **Warp Markers** for tempo-grid purposes and **Locators** for general bookmarking. They're conceptually similar to DJ-software hot cues but the UX is different.

Setting cue points (Locators in Arrangement, Start markers in clips):
1. In **Arrangement View**, hit **Cmd+L** at the playhead position to drop a Locator. Name it (intro, drop, breakdown).
2. In **Session View clips**, the clip Start parameter sets where playback begins. Drop multiple short clips of the same audio file, each with a different Start time — each one is effectively a hot cue.
3. **MIDI-map each cue clip** to a pad so pressing the pad jumps playback to that point on the next quantized beat.

The 8-cue DJ-style setup in Live:
1. Single audio track. Create 8 short clips (1 bar each) all referencing the same underlying audio file. Each clip's Start parameter points to a different important moment in the track.
2. Name them: `1 INTRO`, `2 VERSE`, `3 BUILD`, `4 DROP`, `5 BREAK`, `6 DROP 2`, `7 OUTRO`, `8 ACAPELLA`.
3. Set Quantize on each clip to 1 bar so launch fires on the next downbeat — feels like a real DJ controller.
4. MIDI-map each clip's launch to a pad. Now you have 8 hot cues.

Looping (DJ-style loop rolls):
1. **Clip loop brace** — in clip view, the loop brace defines the loop region. Drag the brace edges to set loop in/out points. The clip plays through the loop region indefinitely while loop is on.
2. **Beat Jump** style — drag the brace to a 1-bar region during playback to "loop" that bar live. Drag it shorter (1/2, 1/4, 1/8) for loop rolls that build tension.
3. **Auto Filter + Beat Repeat** — for the "loop roll" effect that's just an audio re-trigger rather than a literal loop change, load **Beat Repeat** on the track. Set Interval to 1/4 or 1/8, Grid to match, and trigger via macro. Releases when the macro returns to 0.

Hot cue + loop combo (the killer DJ move):
1. Map a pad to launch a clip at the drop. Map a separate pad to trigger a 1/8 Beat Repeat for the bar before the drop.
2. Press Beat Repeat → loop roll builds tension → release → drop pad launches → instant slam into the drop.

Aura tools: `launchClip` for hot cues, `loadDevice('Beat Repeat')` and `setDeviceParam` for the roll. MIDI mapping itself is done in Live's Map mode — Aura can describe the setup but the user assigns pads.

## When to use
Any DJ set, hybrid performance set, remix sessions where you need to jump quickly between sections, livestreams where you want hot-cue control over backing tracks.

## When NOT to use
Linear playback sets where you never jump out of order — cue points add complexity for nothing. Don't bother with loop rolls in genres that don't use them (smooth deep house transitions don't need stutter effects).
