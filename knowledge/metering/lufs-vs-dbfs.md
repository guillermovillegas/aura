---
id: lufs-vs-dbfs
title: LUFS vs dBFS
tags: [metering, loudness, lufs, dbfs]
synonyms: [lufs, dbfs, integrated loudness, short-term, momentary, loudness vs peak, sample peak]
intent: metering-knowledge
related: [lufs-targets, true-peak-and-intersample, k-system-metering, monitor-calibration-basics]
spv: []
---

## What producers mean
**dBFS** (decibels Full Scale) is a peak measurement — how far below digital clipping (0 dBFS) the loudest sample is. **LUFS** (Loudness Units Full Scale) is a perceptual measurement — how loud the track actually sounds to a human ear, integrated over time and weighted by frequency. When a producer asks "why does my -6 dBFS track sound quieter than this -6 dBFS reference," they're conflating peak with loudness. The two measure different things; both matter, but they answer different questions.

## In practice

**dBFS measures peaks.** A sample peak meter reports the highest absolute value of a single digital sample, expressed in dB below full scale. 0 dBFS = digital clipping. -6 dBFS = the loudest sample sits 6 dB below clipping. Live's master meter is a sample-peak meter.

dBFS tells you whether you'll **clip the converter** on output. It tells you almost nothing about how loud the track will play back.

**LUFS measures loudness.** LUFS averages the signal over a time window, with frequency weighting (K-weighting: high-pass shelf below 100 Hz, high shelf boost above 2 kHz) that approximates the ear's sensitivity at moderate volumes. Three flavors:

- **Integrated LUFS (LUFS-I)** — full song average. The number streaming platforms normalize to (Spotify -14, Apple -16).
- **Short-term LUFS (LUFS-S)** — 3-second sliding window. Useful while mixing to see how loud the chorus is in real time.
- **Momentary LUFS (LUFS-M)** — 400 ms window. The most reactive; reads close to the sound of "right now."

A square wave at -6 dBFS (always at peak) reads about -3 LUFS — extremely loud. A sparse drum loop with 6 dB peaks every two seconds and silence in between, also peaking at -6 dBFS, might read -18 LUFS — quiet. Same peak, vastly different loudness.

**dBTP (True Peak)** — see `true-peak-and-intersample`. Measures inter-sample peaks that exceed sample-peak readings after digital-to-analog reconstruction or lossy codec encoding. Independent of LUFS.

**Why this matters:**

- **For mastering for streaming:** target LUFS (e.g. -14 integrated) is what defines competitive loudness. dBFS doesn't.
- **For clipping prevention:** dBFS / dBTP is what defines safety. LUFS doesn't.
- **For mixing balance:** short-term LUFS comparisons between sections (verse vs chorus) tell you the dynamic story; sample peak doesn't.

**Loudness Range (LRA)** — a separate metric, measures the difference between loud and quiet sections in LU. A dynamic master might have LRA 10; a heavily-limited master has LRA 4. LRA = 0 is total compression. Most streaming targets recommend LRA 6-10.

**The hierarchy of metering for mastering:**

1. **True peak** — must be below ceiling (typically -1 dBTP).
2. **Integrated LUFS** — should match platform target (-14 for streaming).
3. **Short-term LUFS** — should be consistent across the song's loud sections; big jumps signal compression issues.
4. **Loudness Range** — should be reasonable for genre (jazz/classical 10+, EDM 4-6, pop 6-8).
5. **Sample peak (dBFS)** — irrelevant if true peak is controlled.

**Live 12 limitation: no native LUFS meter.** Live's master meter reads sample peak in dBFS only. The Multiband Dynamics device shows VU-style readings but not LUFS. To measure LUFS in a stock-only Live workflow:
- Bounce the master and import it into a free LUFS meter (Youlean Loudness Meter free) — the standard producer workaround.
- Use the Limiter's gain reduction as a rough proxy: 2-4 dB of average GR with a -1 dBFS ceiling on a modern mix lands roughly -10 to -12 LUFS. Imprecise.
- A/B against a reference track with known LUFS for ear-matching.

This is a real Live shortcoming that producers should plan around — buying or downloading a free LUFS meter is essentially required for serious mastering in Live.

## Aura tools
Aura's `measureLoudness(file)` reads integrated and short-term LUFS from a bounced WAV using an offline analysis pass (it doesn't read live realtime LUFS from Live's master because the host can't expose that without a plugin). For real-time LUFS the producer needs a third-party meter on the master. `auditMaster()` includes LUFS + true peak in the report.

## When to use
Reference LUFS for any loudness decision touching streaming, broadcast, or competitive mastering. Reference dBFS / dBTP for any decision about whether the output will clip or codec-distort.

## When NOT to use
Don't use dBFS to compare loudness between tracks — it's the wrong tool for that question. Don't use LUFS to assess clipping risk — it's the wrong tool for that question either.
