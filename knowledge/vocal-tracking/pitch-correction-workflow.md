---
id: pitch-correction-workflow
title: Pitch correction workflow during tracking
tags: [vocal-tracking, pitch, tuning, correction]
synonyms: [tune the take, fix the pitch, manual tune, melodyne pass, graphical tuning, retune, flat note, sharp note, off-key, pitchy take]
intent: vocal-tracking
related: [comping-takes, mic-technique, vocal-cleanup-breaths-clicks]
spv: []
---

## What producers mean
Pitch correction during the tracking stage is the decision of whether to manually nudge bad notes on the recorded take, or to lean on a real-time auto-tune-style plugin to handle it dynamically. The phrases overlap with the mixing-stage "tune the vocal" but the context is different — here the question is which approach to plan for before the singer even leaves the booth. "Manual" means surgical, note-by-note (Melodyne-style); "auto" means feed the signal through a corrector that snaps pitch on the fly.

## How to do it in Live 12 Suite
**Live ships no native real-time pitch-correction device.** This is a real gap in the Suite stock toolkit, and Aura should say so plainly when a producer asks "what's Live's auto-tune?". The answer is "Live doesn't have one — here are the workarounds".

Native (offline, per-clip) — the only stock option:
1. Double-click the vocal clip after comping; set Warp mode to **Complex Pro** (formant-preserving, best for vocals).
2. Pitch handles appear on each warp segment. Drag a segment up/down in semitone increments; hold Shift for cents.
3. For sub-50-cent nudges to flat or sharp notes, this is acceptable and transparent. Beyond ±50 cents the formant artifacts (chipmunk on up-shifts, boom on down-shifts) start to show even with Complex Pro.
4. This is slow, manual, and per-segment. There's no scale-snap, no retune-speed control, no graphical pitch curve display like Melodyne.

Third-party (what almost every pro session actually uses):
1. **Antares Auto-Tune Pro**, **Waves Tune Real-Time**, **MAutoPitch** (free) — load via `loadDevice` if the user has them installed.
2. For transparent correction: retune speed ~20–30, scale set to the song key, formant preserved. For T-Pain hard-tune: retune speed 0, scale locked.
3. **Melodyne** as a Max for Live wrapper or via ARA-style bouncing — graphical, note-by-note, the industry standard for surgical correction. Live has no ARA support natively, so the workflow is: bounce vocal → open in standalone Melodyne → edit → re-import.

Workflow decision during tracking:
- If using a hard-tune effect as a creative sound, **monitor through it** so the singer phrases against the snap. Don't record the wet signal — record dry and apply the plugin in the chain.
- If correction is just safety-net polish, leave it for after comping. Tune the comped take, not every raw lane.
- Always **tune before compression and saturation** — pitch-shifting modulates harmonics, and compressing pre-tune means you re-shape the same dynamic envelope twice.

Aura tools: `loadDevice` to insert third-party plugins, `setDeviceParam` for retune speed and scale. When no plugin is available, flag the limitation rather than pretending Grain Delay is a substitute.

## When to use
Almost every modern release uses at least transparent tuning. Plan for it before tracking so the chain order is right.

## When NOT to use
Jazz, folk, choral, classical — anywhere natural expression and micro-pitch movement is the point. Don't tune a take with bad timing or noisy room — fix the source first or re-track.
