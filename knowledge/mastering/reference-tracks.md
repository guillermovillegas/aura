---
id: reference-tracks
title: Reference tracks (A/B mastering)
tags: [mastering, technique, workflow]
synonyms: [reference-track, A/B, AB-comparison, commercial-reference, benchmark-track, gain-matching, match-the-reference]
intent: mastering-vocab
related: [tonal-balance, lufs-targets, mastering-chain, dynamic-range]
spv: []
---

## What producers mean
"Make it sound like [commercial song]", "compare to the reference", "A/B against this track", "match the loudness of [track]", "is mine too quiet compared to [artist]?" — they want a **commercial reference** loaded into the session so the master can be directly compared against a finished, professionally mastered song in the same genre.

This is the single most important technique at the mastering stage. Ears drift after 30 minutes of working on a track; the reference is the anchor that prevents drift.

## Why references work
A reference track is a fixed truth: it was mastered by someone with treated rooms, monitored on accurate speakers, and signed off by the artist. Your ears, your room, and your monitors are all unknowns. The reference removes the unknowns from the comparison — if your master sounds duller than the reference on your monitors, it's actually duller, regardless of whether your room is honest.

## Setting up a reference in Live 12 (stock)
The cleanest stock-only setup:

1. **Create a Return track** (Cmd/Ctrl+Option+T). Rename it "Reference".
2. **Drop the reference audio file** into a clip slot on a new MIDI/audio track routed to that Return — or simpler: drop the audio file into a Session clip on an audio track that **routes its output to a separate Return**, so it bypasses the master mastering chain.
3. **Set the Reference track output to "Master"** and **disable** any mastering devices' effect on it. Easiest way: route the Reference track's output to **a Cue / external out** OR temporarily disable the mastering chain on Master when listening to the reference.
4. **The honest stock setup:** put the Reference track's output to "Master" but **bypass the master mastering chain** while A/B-ing — toggle the rack containing your mastering chain on/off, or solo the Reference track and listen with mastering off.

The cleanest stock workaround: build the mastering chain inside an **Audio Effect Rack** on the Master, and use the Rack's on/off device button to bypass everything at once when switching to the reference.

### Gain matching — the non-negotiable step
**You cannot A/B without gain matching.** The reference is mastered to commercial loudness (often -8 to -11 LUFS pre-normalization, or whatever the platform target). Your mid-mastering session might be at -18 LUFS. Louder always sounds "better." Without gain matching, every comparison favors the reference.

In Live 12 stock:
- Add a **Utility** at the start of the reference track's chain.
- Pull the reference Utility Gain down by 6–12 dB (start at -10 dB) until it sounds the **same perceived loudness** as your master.
- Verify by quickly toggling between mastering chain bypassed (raw mix) → reference → back. Adjust Utility on the reference until the loudness jump is gone.
- Without a LUFS meter (Live 12 limitation), this is by-ear matching. It's imperfect but vastly better than no matching.

## How to use the reference
Once gain-matched:

- **Loop comparable sections.** Compare the reference's chorus to your chorus, verse to verse. Don't compare a sparse intro to a full chorus.
- **Switch fast.** Long listens to either side cause adaptation. 5–10 seconds per side is the useful window.
- **Listen for one thing at a time.** Round 1: low end weight. Round 2: vocal presence. Round 3: top-end air. Round 4: stereo width. Multiplexing all of them at once means missing all of them.
- **Listen at multiple volumes.** Loud reveals problems in the highs; quiet reveals problems in the lows and balance.
- **Listen on multiple systems.** Headphones, laptop speakers, car if possible. The reference travels with you across all of them.

## Picking a reference
- **Same genre, same era.** A 2024 pop reference is wrong for a lo-fi hip-hop track.
- **Mix you respect.** Not the loudest, the **best-sounding** one.
- **Multiple references.** Two or three tracks averages out any one master's idiosyncrasies.
- **Pull from a high-quality source.** Streaming is fine for A/B (the platform's normalization actually puts the reference and your master on equal loudness footing inside Spotify, which is useful). For tonal A/B, prefer the uncompressed source if available (purchased WAV, Tidal HiFi, lossless rip).

## Common reference mistakes
- **Not gain-matching** — discussed above. The biggest error.
- **Comparing your unmastered mix to a mastered reference** — your mix will lose every time. Either A/B mix-to-mix or mastered-to-mastered.
- **Treating the reference as a target to copy exactly** — your song has its own arrangement and energy. The reference is a north star, not a stencil.
- **One reference for the whole session** — the reference's own quirks become your quirks. Use 2–3.

## How to act
When the user mentions "reference", "A/B", or "compare to [track]", set up a Return or audio track for the reference with a Utility for gain matching, wrap the master mastering chain in an Audio Effect Rack for one-click bypass, and prompt the user to confirm perceived-loudness match before drawing any tonal conclusions. Reinforce that Live 12 cannot LUFS-match natively — gain matching is by ear or external meter.
