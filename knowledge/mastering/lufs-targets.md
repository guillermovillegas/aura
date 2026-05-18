---
id: lufs-targets
title: LUFS targets
tags: [mastering, loudness, term]
synonyms: [LUFS, integrated-loudness, streaming-loudness, target-level, how-loud-should-it-be, normalization-target, streaming-volume]
intent: mastering-vocab
related: [true-peak, dynamic-range, mastering-chain, headroom, db-dbfs]
spv: []
---

## What producers mean
When a producer says "make it streaming loud", "get me to -14", "match commercial loudness", or "why is my track quieter than the reference on Spotify?" they are asking about **integrated LUFS** — the long-term average loudness of the whole song. They are not asking about peak meters; they are asking about how loud the platform's listener will actually hear the track after the platform's loudness normalization runs.

The key idea: streaming services turn loud tracks **down** to a fixed target. Pushing a master to -8 LUFS and uploading to Spotify means Spotify will attenuate it by ~6 dB on playback, and the squashed dynamics survive while the loudness advantage disappears. So "louder" past the platform target is usually a loss, not a win.

## Practical targets (integrated LUFS)
- **Spotify:** -14 LUFS (loud tracks turned down; quiet tracks optionally turned up if "Normalize" is on)
- **Apple Music / Apple Sound Check:** -16 LUFS
- **YouTube / YouTube Music:** -14 LUFS
- **Tidal:** -14 LUFS (was -18, updated)
- **Amazon Music:** -14 LUFS
- **SoundCloud:** -14 LUFS (normalization enabled by default since 2019)
- **Deezer:** -15 LUFS
- **Broadcast TV (EBU R128):** -23 LUFS (with ±1 LU tolerance)
- **Broadcast TV (US ATSC A/85):** -24 LKFS
- **Club / festival master:** -8 to -10 LUFS — these get played through a system limiter anyway, so loud + dense reads as "energy"
- **Podcast / spoken word:** -16 LUFS (Apple Podcasts), -19 LUFS (Spotify spoken-word)
- **Audiobook (ACX):** -18 to -23 LUFS, peak ≤ -3 dBTP

For most streaming releases, **-14 LUFS integrated with -1 dBTP ceiling** is the safe modern default. Genre matters: ballads and jazz often sit at -16 to -18 LUFS naturally and sound better for it; aggressive electronic and hip-hop typically sit -9 to -12 LUFS pre-normalization and accept the playback turn-down.

## Live 12 stock metering
Live 12 has **no native LUFS meter**. This is a real limitation for in-the-box mastering. The stock options are:
- **Master meter** shows sample-peak dBFS only — not loudness, not true peak.
- **Spectrum** device shows frequency content, not loudness.
- **Utility / Gain** lets you adjust output level but does not measure LUFS.

Workarounds inside stock-only Live:
- Bounce the master and drop it into a free LUFS meter (Youlean Loudness Meter free version is the standard reference; not stock but free).
- Use the **Limiter** device's gain-reduction readout as a rough proxy: at a -1 dBFS ceiling, ~3–4 dB of average gain reduction on a modern mix typically lands near -10 to -11 LUFS integrated. This is approximate and depends entirely on source dynamics.
- A/B against a reference track imported into a return or a clip — match perceived loudness by ear with gain-matched comparison (see `reference-tracks`).

Be honest with the user: without a LUFS meter, hitting a precise target is iterative. Bounce → measure externally → adjust limiter input gain → rebounce.

## How to act
When the user gives a LUFS target, add a **Limiter** on the master with **Ceiling -1.0 dB** and raise **Gain** progressively (start at +3 dB, increase by 1 dB) while warning that Live 12 cannot measure LUFS natively — final verification requires an external meter or a reference-matched bounce. For "club master" requests, push gain harder (+6 to +9 dB) and accept gain reduction of 4–6 dB; for streaming targets stay gentler (1–3 dB GR) and leave headroom for the platform's normalization to be a no-op.
