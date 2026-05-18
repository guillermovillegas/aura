---
id: beatmatching-conventions
title: Beatmatching conventions
tags: [dj-mixing, beatmatching, tempo, phase]
synonyms: [beatmatch, beat match, sync the beats, lock the tempo, phase align, nudge the platter, pitch bend, tempo bend, drift, drifting beats]
intent: dj-mixing
related: [eq-swap-mixing, transition-lengths, cue-points-and-loops]
spv: []
---

## What producers mean
Beatmatching is the foundational DJ skill: aligning two tracks so their beats land at the same tempo (BPM) and the same phase (downbeats stacked, not offset). Tempo match alone gets you the same speed; phase alignment is what makes the two tracks sound like one. The phrases overlap with electronic-production terms — "lock the tempo", "phase align", "the beats are drifting" — and the modern question is whether to use Sync (let the software handle it) or manually pitch-bend like vinyl DJs did.

## How to do it in Live 12 Suite
Live isn't a dedicated DJ application (those are Serato, Rekordbox, Traktor) but the workflow exists inside Live's Session View if you want to DJ from Live.

The two-deck setup in Live:
1. Two audio tracks, panned center, each loaded with a clip. Assign Track 1 to Crossfader **A**, Track 2 to Crossfader **B**.
2. Both clips set to **Warp ON** with Warp Mode **Re-Pitch** (sounds like classic vinyl when you change tempo — pitch shifts with tempo) or **Complex Pro** (preserves pitch, tempo-only change — modern DJ behavior).
3. Set clip Loop on so each track plays continuously.

Tempo matching:
1. Live's global tempo is the master. When you launch a clip, it warps to that tempo automatically — that's already "synced tempo". This is the equivalent of a DJ controller's Sync button.
2. **Manual matching** (for the classic feel): turn Warp off on the incoming track, adjust the clip's Detune/Pitch parameter and the master tempo by ear until they align. This is slow and almost no one does it in Live — they do it on Rekordbox or vinyl.

Phase alignment (the harder part):
1. Even with synced tempo, two clips can be off by a beat or fraction — the downbeats don't line up. Live's warp markers handle this automatically only if the clip was correctly warped (markers placed on real downbeats).
2. If warp markers are wrong, the beats drift. Fix in clip view by dragging warp markers onto correct transients — the first downbeat of the loop is the critical one to nail.
3. **Manual nudge**: temporarily disable warp on the incoming track and shift its start point (clip Start parameter or drag the clip in Session) until the beats lock. Then re-enable warp.

Bend vs sync decision:
- **Sync (let Live warp)** — fast, works for most prepared clips, allows hands-free DJing. The cost is that aggressive warping on a poorly-warped clip introduces artifacts.
- **Manual bend** — feels like classic DJing, useful for live recovery when sync drifts, but requires constant attention.

Aura tools: `setTempo`, clip warp marker manipulation (if exposed), `launchClip`. For real DJ workflow Aura should be honest — Live can DJ, but Rekordbox/Serato/Traktor are purpose-built and more reliable for performance DJing.

## When to use
DJing from Live (hybrid DJ/producer sets), prepping mashups, transitioning between sections of a live performance where tempo changes happen. Beatmatching is the prerequisite for every other DJ technique on this list.

## When NOT to use
Sets where every track is at radically different tempo and you're cutting rather than blending — beatmatching only helps when you actually want the tracks to overlap. Skip for hip-hop cut sets where short crossfades replace blending.
