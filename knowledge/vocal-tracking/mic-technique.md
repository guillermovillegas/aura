---
id: mic-technique
title: Mic technique for vocal tracking
tags: [vocal-tracking, recording, mic, capture]
synonyms: [get closer, back off the mic, eat the mic, work the mic, pop filter, proximity effect, off-axis, polar pattern, capsule angle, mic distance]
intent: vocal-tracking
related: [vocal-cleanup-breaths-clicks, recorded-de-essing, double-tracking-conventions]
spv: []
---

## What producers mean
Mic technique is the physical performance side of vocal capture — how close the singer stands, where the capsule points, and which polar pattern they're working into. Phrases like "get closer", "back off the mic", or "eat the mic" all describe distance changes that exploit (or avoid) the proximity effect, the low-end bloom every directional mic adds as the source moves within a few inches of the capsule. "Pop filter" handles plosives; "off-axis" describes singing slightly past the capsule so sibilance and breath blasts skim by instead of hitting it head-on.

## How to do it in Live 12 Suite
Live captures whatever the mic delivers — the heavy lifting is at the source, not in the DAW. Aura's job during tracking is to arm the track, set monitoring, and flag input issues before the take.

1. `armTrack(vocalIndex)` and set monitoring to **Auto** so the singer hears themselves when not recording.
2. Confirm input level — `setMixer` input trim so loud syllables peak around -10 dBFS, average -18 dBFS. Anything hotter and the take is cooked before processing.
3. **Polar pattern** — cardioid is the default for solo vocals (rejects room reflections from behind). Switch to omni only for very dead rooms when proximity-effect bass coloration is unwanted. Figure-8 for intentional off-axis null rejection (e.g. nulling a noisy monitor).
4. **Distance** — 6–12 inches for pop/rock leads; 4–6 inches for intimate, breathy R&B (lean into proximity bloom); 12–18 inches for belters and loud rap so the mic doesn't compress the dynamics into mush. If the take needs more body, ask the singer to step in; if the low-end is woofy and the chest tone is overpowering, ask them to back off.
5. **Capsule angle** — point the diaphragm just past the mouth (10–20° off-axis), not straight at the lips. This rolls off the most aggressive sibilance and plosive energy at the source, which is always cheaper than fixing it later.
6. **Pop filter** — 4–6 inches between mouth and filter, filter perpendicular to airflow. For heavy plosive singers, a second filter or a windscreen on the capsule itself.
7. Headphone mix — pull the vocal slightly forward in the cue mix so the singer doesn't push their performance to compete with the instrumental. Use a return track with light reverb sent only to the cue, never to the recorded signal.
8. Punch-ins should match position — if the singer steps back between takes, the comp will sound stitched. Mark the floor.

Aura tools that matter at this stage: `armTrack`, `setMixer` for input trim, `launchClip` to roll record, and `captureMidi` is irrelevant here (audio only). When the producer says "the take sounds far away", suggest moving in before reaching for EQ.

## When to use
Every recorded vocal. Choices change with genre and singer, but the producer should always know what distance/angle/pattern they're tracking with before they hit record.

## When NOT to use
Don't fix mic technique problems in the box first — if a take is plosive-heavy or proximity-boomy, re-record before fighting it with EQ and clip-gain editing. Editing buys you maybe 80% of what a clean re-track gives you for free.
