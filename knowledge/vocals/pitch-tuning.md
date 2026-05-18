---
id: pitch-tuning
title: Vocal Pitch Tuning
tags: [vocal, pitch, correction, tuning]
synonyms: [auto-tune, autotune, tune the vocal, pitch correct, pitchy, flat notes, sharp notes, T-Pain effect, hard tune, robot voice, melodyne it, fix the pitch]
intent: vocal-processing
related: [doubling-stacking, harmonies, vocal-chops, character-modern-pop]
spv: [tuned@vocal, autotune@vocal, pitchy@vocal]
---

## What producers mean
"Tune the vocal" covers two very different goals. Transparent correction nudges flat or sharp notes back toward the scale without coloring the timbre — the listener should never notice. Hard-tune (Auto-Tune effect, T-Pain, Travis) snaps pitch instantly, creating the characteristic stair-stepping glide and synthetic shimmer that became a vocal sound in its own right. Phrases like "make it pitchy on purpose" or "give it that hard autotune" usually mean the audible effect; "clean up the pitch" or "just tune it" mean the transparent version.

## Live 12 stock recipe
Live's native option is the **Tuner** for monitoring plus the audio-clip **Warp + Pitch** controls for offline correction. There is no real-time pitch-correction stock device, so Aura should route accordingly.

Transparent correction (offline, per-clip):
1. Double-click the vocal clip, set Warp mode to **Complex Pro** (best for vocals, preserves formants).
2. Use the per-segment pitch transposition handles on warp markers to nudge individual notes.
3. Keep edits under ±50 cents per note; larger moves expose artifacts.
4. For longer phrases, comp the best take first — tuning a clean take always beats tuning a wobbly one.

Hard-tune / Auto-Tune style effect (real-time, character):
1. The Suite stock chain cannot produce true zero-retune-speed snapping. Closest approach: load **Grain Delay** with Frequency at host tempo divisions and Pitch set to the key, blended dry/wet ~20%, to add the metallic shimmer.
2. Stack a **Frequency Shifter** in Ring mod mode at ~1–3 Hz, very low wet, for the warbled tail many trap producers layer under tuned vocals.
3. Pair with a third-party pitch-correction plugin (Antares, Waves Tune, MAutoPitch) loaded via `loadDevice` if available in the user's library — Aura should suggest this rather than fake it with stock.

For doubled "tuned" character on stacks: tune the lead transparently, then duplicate it pitched ±1 octave with **Simpler** in classic mode for the stylized layer.

Aura tools: use `loadDevice` for Grain Delay / Frequency Shifter, `setDeviceParam` for retune feel, and `applySpv` when the user asks for "tuned vocal" as a character target.

## When to use
Pop, R&B, hip-hop, modern country — virtually every released lead vocal in 2026 has at least transparent tuning. Hard-tune as a creative effect on hooks, ad-libs, and trap verses.

## When NOT to use
Genres where natural performance is the point: jazz, folk, acoustic singer-songwriter, classical, choral. Heavy tuning on a take with bad timing or breathy noise will amplify the flaws — fix comping and noise first. Avoid tuning every backing layer identically; small natural pitch variance is what makes stacks sound wide rather than synthetic.
