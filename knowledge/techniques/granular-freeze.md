---
id: granular-freeze
title: Granular freeze / sustained-grain hold
tags: [technique, sound-design, granular, sampling]
synonyms: [grain freeze, frozen grain, sustain pad from sample, infinite hold, drone freeze, time-freeze, stutter freeze]
intent: apply-technique
related: [resampling, motion-evolving-texture, pad-from-sample]
spv: [frozen@grain, drone@texture, sustained@sample]
---

## What producers mean
"Freeze a grain" or "hold a single frame" means taking a tiny slice of audio (a few ms to a few hundred ms) and looping it indefinitely so it becomes a sustained drone or pad. The technique turns a transient or a vowel into an endless harmonic texture. It's everywhere in ambient, film scoring, modern pop transitions, and as risers/sustains in electronic music.

## How it works
A short audio window is repeated end-to-end (looped) fast enough that the brain stops hearing repetition and starts hearing pitch and texture. Crossfades between loop iterations hide the seam. Pitch is determined by the loop length; tone by which part of the source you froze. Live 12 Suite doesn't ship Granulator II as a default device, but you can approximate the freeze with Beat Repeat, Looper, Simpler in loop mode, or by resampling a held grain.

## How to do it in Live 12 Suite
1. **Simpler loop mode (best stock approximation):**
   - Drop the source audio onto **Simpler** (or use **dropSample**).
   - Switch Simpler to **Classic** playback mode.
   - Set **Start** to the moment you want to freeze (use very small start window — a few ms).
   - Enable **Loop**, set **Loop length** very short (10-200 ms).
   - Set **Loop crossfade** high (50%+) to mask the seam.
   - Play a note — the held grain sustains.

2. **Beat Repeat freeze:**
   - Insert **Beat Repeat** on the source track.
   - Set **Interval** very short, **Grid** to 1/32 or 1/64, **Variation** to 0, **Chance** to 100%.
   - Trigger / gate with the **Repeat** button (or automate it on) at the exact moment to freeze. The repeated grain becomes a held tone.
   - Good for transitions and risers (automate Grid down to shorten grain and pitch up).

3. **Looper as freeze:**
   - Insert **Looper** on the track. While the target frame is playing, hit **Record** then **Play** quickly to capture a tiny loop. Looper holds it indefinitely; layer with reverb/delay.

4. **Resample the frozen sound:**
   - Once the freeze sounds right, **resample** to a new audio track (see resampling.md). Then drop into Simpler again with a long release for a true playable pad.

Layer reverb (Hybrid Reverb / Reverb), chorus, and a long-release filter to turn the static grain into an evolving texture.

## When to use
Building pads from any audio (vocal vowel, guitar harmonic, field recording); risers and transitions; ambient/cinematic texture; capturing a magic moment in a sample as a sustained instrument.

## When NOT to use
When you want true granular cloud textures with grain density and spray — stock Live can't fully replicate Granulator/Granulator II. Use a third-party granular plugin (or the Max for Live Granulator if installed) and resample.

## Common mistakes
- Loop length too long → you hear repetition instead of pitch/drone.
- No crossfade → audible clicks at every loop boundary.
- Picking a frame with too much transient → loop clicks and pumps; pick a sustained section (vowel, body, harmonic tail).
- Forgetting to resample — leaving a delicate Simpler loop in the session means re-tuning if the source moves.
