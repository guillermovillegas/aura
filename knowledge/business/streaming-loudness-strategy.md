---
id: streaming-loudness-strategy
title: Streaming loudness strategy
tags: [business, loudness, mastering, streaming, delivery]
synonyms: [streaming loudness, loudness normalization, lufs target, multi-format master, club master, spotify loudness]
intent: business-knowledge
related: [distribution-and-distros, lufs-targets, true-peak-and-intersample, mastering-chain]
spv: []
---

## What producers mean
Streaming loudness strategy is the decision of **what LUFS target** to master to given that different platforms normalize to different levels — and whether to deliver one master or multiple format-specific masters. When a producer asks "should I make a separate club master" or "why is my song quieter than the reference on Spotify even though I limited harder", they're asking strategy questions, not measurement questions.

## In practice

**Platform normalization targets (integrated LUFS):**
- Spotify: -14 LUFS (loud tracks turned down; soft tracks optionally turned up with Normalize on)
- Apple Music / Sound Check: -16 LUFS
- YouTube / YouTube Music: -14 LUFS
- Tidal: -14 LUFS
- Amazon Music: -14 LUFS
- SoundCloud: -14 LUFS (default on)
- Deezer: -15 LUFS
- Club / festival PA: ~-8 LUFS (system limiter expects density)
- Vinyl pressing: -14 to -10 LUFS, depending on side length

**The loudness war is over for streaming.** A track mastered to -8 LUFS uploaded to Spotify is turned down ~6 dB on playback. The squashed dynamics survive, the loudness advantage doesn't. Producers chasing maximum loudness for streaming **lose** — the track lands at the same playback level as a more dynamic master but sounds smaller because transients were destroyed.

**The modern strategy: master once for streaming, render variants if needed.**

**One-master approach (recommended for most producers):**
- Integrated -14 LUFS, true peak -1 dBTP.
- Works on every streaming platform. Apple turns it down 2 dB (acceptable headroom remains). Spotify, YouTube, Tidal play it back at native level.
- This is the right answer for 95% of indie releases.

**Multi-format delivery (for serious releases):**
1. **Streaming master** — -14 LUFS, -1 dBTP. The primary upload.
2. **CD / iTunes master** — -10 to -11 LUFS, -0.3 dBTP. Slightly louder for non-normalized playback. Mostly obsolete unless physical release.
3. **Club master** — -8 LUFS, -0.1 dBTP, kick + bass emphasized. For DJ promo pools, Beatport, festival sets. Run through a harder limiter and accept dynamic compression.
4. **Vinyl pre-master** — separate prep: less low-end energy below 80 Hz, no sub elements panned hard left or right (cuts will skip), longer fades, side length affects loudness ceiling.
5. **Reference mix MP3** — 320 kbps mp3 of the streaming master for sharing with collaborators.

**When to deliver multi-format:** if the track will get DJ play (deliver club master to Beatport / promo), if there's a vinyl pressing planned (vinyl pre-master to the cutting engineer), if there's a sync placement (deliver stems and an instrumental — see `sync-licensing-basics`).

**Loudness vs dynamics trade-off:** mastering to -10 LUFS instead of -14 gains nothing on Spotify and loses ~3 dB of transient punch. Mastering to -14 LUFS with healthy dynamics (DR8-10) **outperforms** louder masters on streaming because:
- Apple Music's Sound Check turns the loud master down more, leaving the dynamic master sounding bigger
- Listeners on auto-volume car stereos and smart speakers get smoother playback
- The track survives codec compression (AAC, Ogg Vorbis) with fewer artifacts

**True peak ceiling -1 dBTP** is the universally safe ceiling. Lossy codecs (AAC at 256 kbps on Apple, Ogg Vorbis at 320 on Spotify) can introduce **inter-sample peaks** that exceed sample-peak readings by 0.5-1 dB. -1 dBTP gives the codec room without clipping.

## Aura tools
Aura's master-bus delivery: place a **Limiter** with Ceiling -1.0 dB on the master, raise Gain to approach -14 LUFS integrated (measured externally — Live 12 has no native LUFS meter). For club masters use Ceiling -0.3 dB and push to -8 LUFS. `bounceMaster(format='wav-24-44', ceiling=-1, target_lufs=-14)` is the streaming default; pass `variant='club'` to render an additional louder version.

## When to use
For a typical streaming release, master to -14 LUFS / -1 dBTP and stop. For multi-format releases (DJs, vinyl, sync), render the additional variants. For any release going to physical media or club distribution, do not rely on the streaming master alone.

## When NOT to use
Don't chase loudness as a quality marker — loudness on streaming is a solved variable, not a competitive advantage. The producers who win the loudness contest lose the dynamics contest, and listeners can hear it.
