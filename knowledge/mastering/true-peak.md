---
id: true-peak
title: True peak vs sample peak
tags: [mastering, loudness, term, metering]
synonyms: [true-peak, dBTP, intersample-peak, ISP, sample-peak, peak-ceiling, clipping-ceiling, -1-dBTP]
intent: mastering-vocab
related: [lufs-targets, mastering-chain, headroom, dynamic-range]
spv: []
---

## What producers mean
When a producer says "set the ceiling to -1", "I'm clipping on Spotify but my meter says -0.3", or "why does my master distort after MP3 conversion?" they're running into the gap between **sample peak** and **true peak**.

- **Sample peak** is what almost every DAW meter (including Live 12's master meter) shows: the highest digital sample value in the audio file.
- **True peak (dBTP)** is the highest level of the **reconstructed analog waveform** — the actual signal that comes out of a DAC or after lossy codec decode. Between two digital samples the waveform can swing **higher** than either sample. These hidden overs are called **intersample peaks**.

A file can read -0.1 dBFS sample peak yet hit +0.8 dBTP after the listener's DAC reconstructs it, or after Spotify's AAC encoder decodes it. That's audible clipping at the listener, not in your DAW.

## Why the -1 dBTP ceiling exists
Lossy codecs (AAC, MP3, Ogg Vorbis, Opus) add small level errors during encode/decode. Streaming platforms re-encode everything you upload. A master that's right at 0 dBFS sample peak will routinely come back from AAC encoding with +0.5 to +1.5 dBTP peaks, which clip on consumer DACs.

The modern conventions:
- **Streaming masters:** ceiling at **-1.0 dBTP** (Spotify, Apple, AES recommendation).
- **Apple Mastered for iTunes / Apple Digital Masters:** ceiling at **-1.0 dBTP** required.
- **Loud club/festival masters:** -0.3 to -0.5 dBTP is common; the playback chain is forgiving.
- **Distribution to vinyl / film:** -3 dBTP or lower — see vinyl mastering caveats.

The headroom is not wasted loudness — Spotify normalizes by LUFS, not by peak. Giving up that 1 dB at the ceiling costs nothing perceived after normalization.

## Live 12 stock metering — the honest limit
**Live 12 has no native true-peak meter.** The master meter and Limiter device measure **sample peak only**. Specifically:
- The **Limiter** device's Ceiling parameter is in **dBFS sample peak**, not dBTP. Setting Ceiling to -1.0 dB does **not** guarantee a -1 dBTP master after codec conversion.
- The master output meter shows sample peak.
- No stock device performs oversampled peak detection.

Practical implications in Live 12 stock-only:
- Set Limiter **Ceiling to -1.0 dB** as a starting point. This typically leaves ~0.3–0.7 dB of additional headroom for intersample peaks on most material, which is usually (not always) enough.
- For safety on dense, transient-heavy material (trap hats, distorted synths, modern pop vocals with de-essed sibilance), set Ceiling to **-1.5 dB or -2.0 dB**.
- For verification, the only stock option is to bounce the master, re-import the bounce, and watch the Limiter on a fresh master chain at unity to see if it lights up — crude and not a real TP measurement.
- A free external true-peak meter (Youlean, TBProAudio dpMeter) is effectively required for serious mastering. Be honest about this with the user.

## Causes of high intersample peaks
- Hard limiting close to 0 dBFS — the limiter pins samples to the ceiling, and the reconstructed waveform overshoots.
- Heavy clipping or saturation before the limiter.
- High-frequency content with sharp transients (cymbals, sibilance, synthesized square/saw at high pitch).
- Hot single-cycle transients (kick clicks) that already approach ceiling.

## How to act
When the user requests a master, default the master-bus **Limiter Ceiling to -1.0 dB** (-1.5 dB if the material is dense/distorted) and warn explicitly that Live 12's Limiter ceiling is sample-peak, so a true-peak-safe master cannot be **verified** stock — recommend a free external TP meter on the bounced file. Never set Ceiling to 0.0 dB for a streaming release.
