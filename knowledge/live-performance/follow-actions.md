---
id: follow-actions
title: Follow Actions for generative clip sequencing
tags: [live-performance, session-view, generative, clips]
synonyms: [follow actions, auto next clip, automatic clip sequencing, generative arrangement, random clip launch, chain clips, link clips]
intent: live-performance
related: [scene-launching-conventions, looper-as-instrument, capture-midi]
spv: []
---

## What producers mean
Follow Actions are Live's rule system for what should happen automatically when a clip finishes playing — stop, play the next clip, play the previous, play any clip in the group, loop back to itself. Producers use them to build generative sequences in Session View where clips chain through variations without manual launching. The phrase "set up follow actions on the drum row" means: the drum clips will rotate themselves on their own schedule, freeing your hands to play melodies on top.

## How to do it in Live 12 Suite
Follow Actions live in the **Clip view → Launch tab** for each clip. Live 11 expanded them substantially; Live 12 added per-clip linked vs. unlinked timing and improved the grouped-clip behavior.

Per-clip parameters:
1. **Follow Action Time** — how long after the clip starts before the action fires. Usually set to the clip length (so the action triggers when the clip ends).
2. **Action A and Action B** — two possible actions, each with a chance weight. Options: Stop, Play Again, Previous, Next, First, Last, Any, Other.
3. **Chance** — relative probability between A and B (e.g. A=3, B=1 means A fires 75% of the time).
4. **Linked / Unlinked** — Linked ties the follow action time to the clip's loop length; Unlinked lets it fire on a different musical interval (e.g. play an 8-bar clip but jump every 2 bars).

Building a generative drum row:
1. Create 4 drum clip variants in the same track (kick-only, kick+hat, full pattern, breakdown).
2. On each clip: Follow Action Time = clip length, Action A = Any (chance 2), Action B = Next (chance 1). Result: most of the time it jumps to a random sibling clip; sometimes it advances in order.
3. Launch the first clip — the row plays itself, rotating variations every loop. Hands free for melody.

Building a section-locked arrangement:
1. Each section (verse, chorus...) is a scene.
2. Within a scene, individual track clips have Follow Action = Next on the same track, so they cycle through that track's variations while the scene holds.
3. To force a section change, launch the next scene manually — Follow Actions remain track-local.

Performance use:
- **Random ad-libs** — a vocal ad-lib track with 8 different "yeahs" and "uhs" set to Action = Any, Chance = 1. Fires a random ad-lib every 2 bars.
- **Generative pads** — slow chord pad with 4 voicings cycling via Follow Actions. Sounds composed but plays itself.
- **One-shot triggers** — Action = Stop on a transition FX clip so it fires once and doesn't repeat.

Aura tools: Live's API exposes Follow Action settings via clip properties. `setClipFollowAction(clipId, actionA, actionB, chance, time)` would be the relevant tool surface if exposed. `launchClip` and `launchScene` still trigger the entry point manually.

## When to use
Live performance sets that benefit from controlled randomness, generative ambient tracks, beat-driven sets where you want hands free to play instruments, livestreams where the set runs itself between live overdubs.

## When NOT to use
Linear arrangements meant to be played the same way every time — use Arrangement View instead. Don't chain follow actions across radically different sections; the transitions sound jarring without manual control.
