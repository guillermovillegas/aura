---
id: time-stretch-artifacts
title: Time-stretch artifacts and warp modes
tags: [sampling-technique, warping, artifacts, time-stretch]
synonyms: [warp mode, complex pro, beats mode, tones mode, texture mode, warping artifacts, time-stretch quality, smeared audio, warp glitch]
intent: sampling-technique
related: [key-tempo-detection, vinyl-sampling]
spv: []
---

## What producers mean
"Time-stretch artifacts" are the audible side effects of changing a sample's tempo without changing pitch — flam on transients, metallic ringing on sustains, phasey smear on stereo material, chipmunk-style formant shift on vocals. Live 12 ships five warp modes (Beats, Tones, Texture, Re-Pitch, Complex, Complex Pro) and each makes different trade-offs. Picking the wrong mode is the #1 reason a perfectly good loop sounds cheap inside a session.

## How to do it in Live 12 stock
- Open the audio clip → **Sample** tab → **Warp Mode** dropdown. Each mode and its sweet spot:
  - **Beats** — drum loops, percussive material with clear transients. **Transient Loop Mode**: Off (cleanest), Loop (smears tail across slices), Loop Off. **Transient Envelope**: 0–100 controls fade between slices; lower it for crunchier slice edges. Artifact: granular flam if stretched >±10%.
  - **Tones** — monophonic pitched material (bass, vocals, lead synth). Adjust **Grain Size** — smaller (20–40 ms) for tight transients, larger (80–120 ms) for sustained tones. Artifact: metallic warble at low grain sizes.
  - **Texture** — polyphonic pads, chords, ambient material. **Grain Size** and **Flux** controls. Higher flux = more grain randomization = more "blur". Artifact: spectral smearing, loss of attack.
  - **Re-Pitch** — vinyl-style; tempo change *is* pitch change (no time-stretch math). Use for turntable-flavored chops where pitch shift is desired.
  - **Complex** — algorithm meant for full mixes / mastered material. Decent quality, high CPU. Artifact: subtle phasey wash at large stretch amounts.
  - **Complex Pro** — higher-quality Complex, with **Formants** and **Envelope** sliders. Use for vocals (preserves formant with stretch), full songs, mastered reference loops. CPU heavy. Artifact: minimal, but expensive — bounce after dialing in via **resampling**.
- Always check warp at the actual tempo. A loop that warps cleanly at ±2 BPM will fall apart at ±15 BPM.
- For drum loops near the source tempo, **Beats mode + Transient Loop Off + Preserve 1/16** is the safest default.
- For vocals shifted in tempo, **Complex Pro + Formants On** prevents chipmunk artifact.
- If a warp mode is mangling the source beyond use, **resample** the clip at the target tempo with Complex Pro, then drop the rendered audio back without warp.

## When to use
Always — every audio clip in Live is warped by default unless you turn warp off. Choosing the right mode is mandatory, not optional.

## When NOT to use
Skip warp entirely (clip Warp button off) when a sample is a one-shot, an FX hit, or an impact where the original duration is musical (a riser, a reverse crash). Warp also adds CPU even at native tempo — disable on one-shots to free resources.
