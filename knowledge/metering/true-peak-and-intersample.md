---
id: true-peak-and-intersample
title: True peak and inter-sample peaks
tags: [metering, true-peak, dbtp, intersample]
synonyms: [true peak, dbtp, inter-sample peak, isp, oversampling, codec clipping, lossy distortion]
intent: metering-knowledge
related: [lufs-vs-dbfs, lufs-targets, streaming-loudness-strategy]
spv: []
---

## What producers mean
A **sample peak** is the maximum value of any single digital sample, read directly off the audio file. A **true peak** (or **inter-sample peak**) is the highest value the reconstructed analog waveform reaches *between* samples after digital-to-analog conversion. True peaks can exceed sample peaks by 0.5-3 dB depending on signal shape. When a producer says "I limited to 0 dBFS and it's still distorting on Spotify," the culprit is almost always inter-sample peaks getting clipped by the lossy codec.

## In practice

**The physics.** Digital audio is samples — discrete values at 44,100 or 48,000 points per second. The actual analog waveform between samples is reconstructed by the DAC using sinc interpolation (the Whittaker-Shannon reconstruction). That reconstructed waveform can momentarily exceed the values of the samples themselves.

Imagine two samples right next to each other, both at 0.95 (just under digital max of 1.0). The reconstructed analog waveform between those samples can swing up to 1.05 — clipped, even though no sample value exceeded 1.0.

**This happens most aggressively on:**
- Heavily limited / brick-walled signals (the limiter pushes sample peaks to the ceiling; reconstruction overshoots)
- Sharp transients with little surrounding context (kick drum attacks, cymbal hits)
- High-frequency content (which has more between-sample variation by definition)

**Lossy codecs make it worse.** MP3, AAC, Ogg Vorbis re-encode audio using lossy compression. The encoding process can introduce **additional** inter-sample peaks beyond what existed in the source WAV — 0.5-1 dB more headroom consumed by the codec.

So a master with sample peak -0.1 dBFS, true peak -0.05 dBTP, can ship to Spotify and clip at codec-encoded playback. The same master with true peak -1.0 dBTP survives the codec with margin.

**The -1 dBTP ceiling rule.** Industry standard for streaming masters: leave **at least 1 dB of true peak headroom**. Set your limiter ceiling to -1.0 dB and verify with a true peak meter (not a sample peak meter) that the output stays below -1 dBTP across the full song.

**How true peak meters work.** They oversample the signal (typically 4x) and remeasure peaks. 4x oversampling catches most inter-sample excursions; 8x or higher catches almost all. The ITU-R BS.1770 specification defines the measurement method used by certified loudness meters.

**Live 12 limitations:**
- Live's master meter is a sample peak meter, not a true peak meter.
- The Limiter device has a Ceiling parameter that limits based on sample peak, not true peak — so setting Ceiling to -0.1 dB does NOT guarantee true peak stays below -0.1 dBTP.
- To clip true peaks before they happen, set the Limiter Ceiling to **-1.0 dB or lower**, which provides empirical margin for typical inter-sample excursions.
- For exact true peak measurement, bounce and analyze with an external meter (Youlean free, Voxengo SPAN free, Waves WLM, iZotope Insight 2).

**Codec-specific guidance:**
- **Spotify Ogg Vorbis 320:** -1 dBTP is safe.
- **Apple AAC 256:** -1 dBTP is safe; some engineers prefer -1.5 dBTP for additional codec margin.
- **YouTube AAC:** -1 dBTP is safe.
- **CD / WAV native playback:** -0.3 dBTP is sufficient (no codec encoding).
- **MP3 320:** -1 dBTP recommended, but MP3 is largely obsolete for streaming masters.

**Inter-sample distortion symptoms:**
- "Crackly" or "fizzy" highs on hi-hats and cymbals
- Tonal-balance shift between WAV and streaming version
- Distortion that wasn't in your bounce appearing on Spotify
- The track sounds "clipped" or "fatigued" only on specific playback systems

If your bounce sounds clean but the platform stream sounds distorted, true peak is the prime suspect.

**The cumulative ceiling rule for safety:** sample peak ≤ -1.0 dBFS AND true peak ≤ -1.0 dBTP. Set Limiter ceiling to -1.0 dB and verify externally.

## Aura tools
`auditMaster(file)` reports true peak via 4x oversampled analysis on the bounced WAV. The agent flags any true peak above -1 dBTP and recommends lowering the Limiter ceiling. `bounceMaster(ceiling=-1, truePeakLimit=true)` applies a more conservative limiter ceiling and re-measures post-bounce. There is no real-time true peak metering in Live without a third-party plugin — Aura's audit pass is post-bounce.

## When to use
Verify true peak on every master destined for streaming. The single best protection against codec-induced distortion is a -1 dBTP ceiling, applied during limiting and confirmed post-bounce.

## When NOT to use
Don't obsess over true peak on rough mixes or stems destined for further processing — those will be remixed and mastered downstream. True peak is a mastering-stage concern, not a tracking or mixing concern.
