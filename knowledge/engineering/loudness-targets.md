---
id: loudness-targets
title: Loudness targets — LUFS, true peak, crest factor
tags: [engineering, loudness, lufs, mastering, streaming]
synonyms: [lufs-target, streaming-loudness, integrated-loudness, crest-factor]
intent: shape-engineering
related: [lufs-targets, true-peak, mastering-chain-anatomy, headroom-and-leveling]
spv: []
---

## Streaming platform targets (integrated LUFS)
- Spotify: -14 LUFS. Normalizes louder masters down, leaves quieter masters alone.
- Apple Music: -16 LUFS (Sound Check). Slightly quieter than Spotify.
- Tidal: -14 LUFS.
- YouTube: -14 LUFS.
- Amazon Music HD: -14 LUFS.
- SoundCloud: no normalization currently; loudness wins on the platform but is a poor strategy long-term.

If your master is louder than the platform target, the platform turns it down. Above -10 LUFS you are wasting headroom for no playback benefit, while losing the dynamics that make the track feel alive.

## Club masters
Club tracks are mastered louder for DJ-mixer headroom matching, not for streaming compliance. Typical range -8 to -6 LUFS short-term, -10 to -7 LUFS integrated. The DJ's gain trim handles the rest. True peak ceiling -0.3 to -1.0 dBTP.

## Genre starting points (integrated LUFS, mastered for streaming)
- Ambient, classical: -18 to -16 LUFS. Preserve dynamics.
- Acoustic pop, indie: -14 to -12 LUFS.
- Mainstream pop, hip-hop: -10 to -8 LUFS.
- EDM, festival, dubstep: -8 to -6 LUFS (but Spotify will normalize).
- DnB, hardstyle: -7 to -5 LUFS (club masters).

## Crest factor (peak minus RMS)
Crest factor describes how dynamic a track feels. Lower = denser, louder, less punch. Higher = more dynamic, more impact, lower average level.

- Mastered ambient: 14-18 dB.
- Mastered pop: 8-10 dB.
- Mastered EDM: 6-8 dB.
- Modern loud trap: 5-7 dB.
- Hyper-compressed mid-2000s "loudness war" pop: 3-5 dB (avoid).

If crest factor drops below 6 dB, transients are gone and the master sounds fatigued within seconds.

## True peak vs sample peak
Sample peak is what the meter shows. True peak is what the DAC reconstructs, which can be 1-3 dB higher. Streaming codecs (AAC, Opus) introduce another 1-2 dB of intersample peaks at the encoder. Set ceiling -1.0 dBTP for streaming-safe masters; -0.3 dBTP only for masters that will not be re-encoded downstream.

## Measurement
Use a true-peak LUFS meter (Live 12's Master Meter shows LUFS in the Inspector; Youlean Loudness Meter is the de facto free standard). Measure integrated over the full track, not on a chorus.
