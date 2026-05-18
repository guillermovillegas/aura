---
id: transition-lengths
title: Transition lengths — 16/32-bar blends vs cut mixes vs DJ-tool style
tags: [dj-mixing, transition, structure, blend]
synonyms: [16 bar transition, 32 bar blend, long blend, quick cut, cut mix, slam mix, dj tools, transition track, intro outro, dj-friendly intro]
intent: dj-mixing
related: [beatmatching-conventions, eq-swap-mixing, cue-points-and-loops]
spv: []
---

## What producers mean
Transition length is the bar count over which two tracks overlap during a mix. The three main flavors: **long blend** (16/32 bars, smooth EQ-swap territory), **cut mix** (instant track-to-track, no overlap — hip-hop default), and **DJ-tool style** (a track built specifically to transition, with extended drumless or no-bass sections at start and end). The choice shapes the entire feel of the set.

## How to do it in Live 12 Suite
Mapping each transition style to a workflow:

### Long blend (16 or 32 bars)
1. Cue the incoming track to start at its intro break (usually drumless or just hat + percussion, no bass yet).
2. Launch on the next downbeat that aligns with the outgoing track's bar boundary. Global Quantize = 1 bar makes this reliable.
3. Run the incoming track with its lows killed (EQ Three with Low band off). Outgoing track keeps the kick anchor.
4. At the 16-bar mark (or 32 if the tracks have long intros), execute the EQ swap: kill outgoing lows, open incoming lows. Outgoing fades over the next 8 bars.
5. Total overlap: 24–40 bars. Smooth, club-style, no abrupt energy change.

### Cut mix (instant)
1. No overlap. Outgoing track ends or is cut at a phrase boundary; incoming starts immediately on the next downbeat.
2. Common in hip-hop sets, DJ scratch routines, mashups, radio-style fast turnover.
3. In Live: launch incoming clip with Quantize = 1 bar, set outgoing clip's stop behavior to fire on the same bar.
4. Works best with tracks at similar BPM and similar energy — the abrupt change is the point, but a wild tempo jump confuses the dancefloor.

### DJ-tool style (transitions built into the track)
1. Some producers make "DJ Edits" of their tracks specifically with extended drum-only intros (16+ bars of just drums, no melodic content) and outros. These are designed to layer with another track during the long intro/outro.
2. Workflow: identify which version of a track you have (Original Mix vs. DJ Edit / Extended Mix / Club Mix). Tag accordingly.
3. The transition uses the tool's drum-only section as the blend zone — both tracks' drums are playing but only one has melodic content at a time. Cleaner than blending two full tracks.
4. **DJ-friendly intro** is the producer-side term: when making a track meant for DJs, leave the first 16–32 bars without a hook so DJs can mix in cleanly.

Length-to-energy mapping:
- 32-bar blends = smooth peak-time house transitions, listener barely notices.
- 16-bar blends = standard club mix, comfortable.
- 8-bar blends = energetic, faster set pace.
- 4-bar or less = abrupt, dramatic, used as a feature (drop into the next track).
- Cut = hip-hop, edit set, party DJ.

Aura tools: `launchClip` with quantization, `setMixer` for fader rides, `setDeviceParam` for EQ Three sweeps. For DJ-tool prep, Aura can suggest the producer-side "leave 32 bars of intro" when working on a track meant for clubs.

## When to use
Match the transition length to the genre and venue. Long blends for house/techno club sets, short for breaks/DnB, cut for hip-hop, DJ-tool for any track meant to be mixed by other DJs.

## When NOT to use
Don't force a 32-bar blend on tracks whose intros are full bangers from bar 1 — there's nothing to blend over and you'll fight two melodies at once. Don't cut mix on dance-floor genres expecting smooth flow — the abrupt change kills the groove.
