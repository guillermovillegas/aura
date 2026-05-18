---
id: resampling
title: Resampling
tags: [technique, sound-design, workflow]
synonyms: [bouncing in place, freeze and flatten, render to audio, commit, print to audio, sample your own track, audio commit]
intent: apply-technique
related: [granular-freeze, parallel-saturation]
spv: [committed@track, baked@fx, sample-ready@audio]
---

## What producers mean
Resampling is the act of rendering a synth, drum chain, or processing chain to a new audio clip and continuing to work on that audio. Producers resample to **commit a sound** (free CPU, lock in the vibe so they stop tweaking), to **process audio in ways MIDI/devices can't** (warp, slice, reverse, granulate), and to **carve further** with effects that benefit from a stable source (transient shaping, sample-style EQ, pitch shifting).

## How it works
The track's output is captured as audio — either by setting an audio track's input to the source track and recording, or by using Freeze + Flatten. From that point, the captured audio is a regular clip: warpable, sliceable, reversible, time-stretchable, and free of plugin CPU cost.

## How to do it in Live 12 Suite
1. **Freeze + Flatten (fastest path):**
   - Right-click the source track header → **Freeze Track**. Live renders the output to a temporary file and disables devices.
   - Right-click again → **Flatten**. The frozen audio becomes a regular audio clip on the same track and all devices are removed.
   - Pros: one click, preserves clip positions. Cons: doesn't capture sidechain inputs or external routing perfectly.

2. **Resample to a new track (more control):**
   - Use **createAudioTrack** to make a new audio track.
   - Set the new track's **Audio From** to the source track's output ("Resampling" picks up the master, but a track-to-track route is usually better — set Audio From to the source track, **Post FX**).
   - Arm the new track (**armTrack**), launch the source clip (**launchClip**), record.
   - The result is an audio clip you can warp, slice, drop into Simpler, etc.

3. **Workflow after resampling:**
   - **dropSample** the rendered file into Simpler or a drum rack for playable use.
   - Apply further processing (transient shaping, saturation, additional EQ) on the printed audio.
   - Iterate: resample again after the next layer of processing for deeper character.

## When to use
CPU pressure from many plugins; committing to a sound so you stop second-guessing; preparing material for granular/slicing/reversing; capturing a one-take performance of a complex modulation; chopping your own track into a sampler instrument.

## When NOT to use
Early in a session when arrangement isn't settled — resampling locks in choices and makes recall harder. Skip on tracks you know you'll need to revise (vocal comps, lead melody) unless you keep the original MIDI.

## Common mistakes
- Resampling before committing to the take — you bake in a mistake and lose the MIDI.
- Forgetting to disable the source track after resampling — you play the source plus the resampled audio and get doubled level + phase issues.
- Not naming the rendered file/clip — six "Audio 2.wav" files in a session = chaos.
- Resampling at low headroom and clipping the recorded file — leave 6 dB of headroom before printing.
