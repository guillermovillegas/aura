---
id: finish-a-song
title: Finish a song
tags: [workflow, arrangement, polish]
synonyms: [finishing, last-ten-percent, polish, ship-it, wrapping-up, final-pass, completion]
intent: workflow-recipe
related: [gain-staging, mix-a-vocal, arrangement-conventions]
spv: []
---

## When to use this
The producer has a near-complete arrangement and says "I just need to finish this" or "what's missing?" The track loops well, the mix roughly balances, but it lacks the final tightening that separates a demo from a finished record.

## Sequential recipe

1. **Listen end-to-end on headphones, take notes** — before touching anything, play from bar 1 to the last bar and write down every moment that feels wrong: an awkward transition, a sustained note that overstays, a section that drags. No fixing yet, only noting.
2. **Audit the arrangement for repetition** — call listTracks and scan section boundaries. Any 8-bar section that repeats identically more than twice needs a variation: filter automation, a percussion drop-out, a vocal ad-lib, or a one-shot riser. Use generateVariations(targetTrack, mode='dropOneBar', bars=2) to introduce a breath before a return.
3. **Clean automation lanes** — open each track's automation view. Delete redundant points, smooth jagged ramps to bezier curves, and ensure every filter sweep resolves on a downbeat, not a random offbeat. Off-grid automation feels amateur on careful listens.
4. **Tighten transitions** — every section change needs a transition element: a reverse cymbal, a snare roll, an impact hit, or a silence beat. If a transition is bare, dropSample('reverse_crash_120') one bar before the boundary on a dedicated FX track.
5. **Reference-check the low end in mono** — collapse the master to mono temporarily (loadDevice(masterIndex, 'Utility', mono=true)). Anything below 120 Hz must remain audible. If the sub disappears, your sidechain or panning is broken. Revert to stereo afterward.
6. **Push hooks, pull verses** — bring the chorus / drop sections up by 1 dB on their group bus and pull the verse/breakdown sections down by 1 dB. setMixer(chorusBus, volume=+1) and setMixer(verseBus, volume=-1). Tiny moves; the contrast is what sells the structure.
7. **Add ear candy in the back half** — the last chorus should differ from the first. Layer an octave-up vocal, add a new percussion loop, or unmute a counter-melody. generatePattern('percussionFill', percIndex, bars=4, density='high') for the final repeat.
8. **Final master-bus polish** — on the master, load a gentle chain: loadDevice(masterIndex, 'GlueCompressor', ratio=2, attack=10ms, release='auto', threshold for 1-2 dB GR), then loadDevice(masterIndex, 'Saturator', drive=2dB, type='Analog Clip'), then loadDevice(masterIndex, 'Limiter', ceiling=-1 dBTP, lookahead=3ms) targeting -8 to -10 LUFS integrated for streaming.
9. **A/B against a reference track** — findSample('reference:<artist genre>') and dropSample on a muted reference channel. Toggle between your master and the reference at matched loudness. Adjust master EQ tilt if your track is noticeably darker or brighter.
10. **Bounce, sleep on it, then commit** — export a 24-bit WAV. Do not release tonight. Listen tomorrow in the car / on earbuds / on a phone speaker. Note three changes maximum, apply them, then ship.

## Decisions producers face
- **One more revision vs ship now** → if the to-fix list has more than five items, you are not finishing — you are still mixing. Cut the list to three and commit.
- **Master loudness target** → -14 LUFS for Spotify-normalized listening, -8 LUFS for club-aimed EDM, -10 LUFS for pop competitive. Pick before processing.
- **Stereo width on the master** → widen only if mono-compatibility tests pass. Avoid Imager presets above 110% on the master.
- **Add a new section vs trim an existing one** → producers default to adding. Trimming usually serves the song better.

## When NOT to use this
Skip this recipe if the arrangement still has structural holes — missing chorus, no bridge, no proper outro. Polish cannot fix a skeleton problem. Return to writing mode first; finish-a-song is for tracks that are 90% there, not 60%.
