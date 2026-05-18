---
id: harmonies
title: Vocal Harmonies
tags: [vocal, harmony, arrangement, intervals]
synonyms: [harmonies, harmony stack, vocal harmony, thirds and fifths, third up, fifth up, octave up, oohs and aahs, BGV harmonies, choir, gospel stack]
intent: vocal-processing
related: [doubling-stacking, ad-libs, harmonic-color, pitch-tuning]
spv: [harmonized@vocal, choir@vocal]
---

## What producers mean
Harmonies are additional vocal lines sung at musical intervals (third, fifth, octave) above or below the lead melody, sometimes inverted or extended into 4-part stacks. "Add harmonies on the chorus", "third up over the hook", "give me a gospel stack" all point to building these layered voicings. A great harmony arrangement follows the chord changes — the harmony note must belong to the underlying chord on each beat, not blindly track a fixed interval from the lead.

## Live 12 stock recipe
Best result — sung harmonies:
1. Print lead, identify chord per phrase, then sing each harmony part separately to a new track. Common stack: lead + 3rd up + 5th up + octave up.
2. Comp and tune each part. Slight tuning slop between parts is fine; egregious flatness is not.
3. Group all BGV tracks into one Group track. Pan parts: 3rd at L40, 5th at R40, octave wider (L80/R80 split if doubled).
4. EQ the group with **EQ Eight**: high-pass at 180–250 Hz (BGVs don't need the chest), gentle dip at 400 Hz to clear lead, slight shelf cut above 10 kHz so sibilance stays controlled.
5. Bus compress with **Glue Compressor** (ratio 2:1, 2–3 dB GR, slow attack, auto release) to make the stack breathe as one voice.
6. Send to a longer reverb than the lead — the harmonies should sit behind it.

Generating harmonies from a single lead with stock devices (no plugins):
1. Resample the lead vocal to a new audio clip.
2. Drop the clip into **Simpler** in Classic mode with **Warp on** and **Formants preserved** (in Complex Pro warp).
3. Trigger from a MIDI clip playing the harmony notes — for a 3rd above, transpose +3 or +4 semitones depending on whether the chord is minor or major at that moment. Build separate MIDI clips per harmony part, chord-by-chord, so each interval tracks the changes correctly.
4. Live's Simpler will pitch-shift the lead clip in real time per MIDI note; formant preservation keeps it from chipmunking.
5. Layer 2–3 of these MIDI-driven Simplers (3rd, 5th, octave), each on its own track, panned and processed as above.

Aura tools: `loadDevice` Simpler with formant preservation enabled, `setDeviceParam` for transposition, and `applySpv` for "harmony stack" to instantiate the multi-Simpler chain. Recommend live-singing whenever the user actually has the voice for it — stock pitch-shifting harmonies always sound artificial above ±5 semitones.

## When to use
Choruses, post-choruses, bridges, gospel/R&B sections, anywhere the song wants emotional lift. Sparse harmonies on key words also work — full stacks every chorus, single 3rd on the verse hook line.

## When NOT to use
Verses meant to feel small and personal. Rap verses outside of hook moments. When the lead melody outlines a complex chord on its own, dense harmonies can clash — try a single octave-up layer instead. Avoid identical harmony intervals across an entire chord progression (a fixed "always 3rd up") — non-diatonic notes will land on chord changes and sound wrong.
