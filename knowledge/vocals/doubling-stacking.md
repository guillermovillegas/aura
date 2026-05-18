---
id: doubling-stacking
title: Vocal Doubling and Stacking
tags: [vocal, width, layering, arrangement]
synonyms: [double the vocal, vocal stack, stacked vocals, double track, dub, doubler, ADT, wide vocal, thick vocal, layer the lead, twin take]
intent: vocal-processing
related: [harmonies, ad-libs, width-stereo-wide, pitch-tuning]
spv: [doubled@vocal, stacked@vocal, wide@vocal]
---

## What producers mean
Doubling means a second performance of the same line, usually panned opposite the lead or hidden under it, to thicken and widen the vocal. Stacking extends this to many takes layered together — common on choruses, ad-libs, and harmonies. The natural performance variations between takes (micro-timing, pitch, formant) are what create width; identical copies just sound louder, not wider. Producers say "double the chorus", "stack it 4 wide", or "give me a doubler" when they want this thickness.

## Live 12 stock recipe
Best practice — real performed doubles:
1. Record the second pass to a new track, same mic position. Comp aggressively so timing matches the lead within ~20 ms per syllable.
2. Pan lead center; pan double **L80 / R80** if stereo pair, or fully **L100 / R100** for a 4-stack (two doubles each side).
3. Tune both lead and double to scale, but don't quantize timing too tightly — leave 5–15 ms slop so the stack feels human.
4. EQ the doubles slightly darker than the lead (high-shelf −2 dB at 8 kHz) so the lead retains presence on top.
5. Compress doubles harder than the lead (4:1, 4–6 dB GR) so their level stays consistent under the lead.

Faux-double from a single take (when no extra performance exists):
1. Duplicate the lead clip onto a new track. Pan opposite the intended side.
2. Insert **Simple Delay** at 15–35 ms (single side), feedback 0%, dry/wet 100%.
3. Add **Frequency Shifter** at ±2–4 Hz, very low wet (5–10%) to detune the double slightly — this prevents the comb-filtering you'd get from an exact-copy delay.
4. Alternative: load the second copy into **Simpler** with Transposition at 0, Detune at +12 cents on one side and −12 cents on the other side's instance. Trigger from the original clip's MIDI or render-resample the audio.
5. **Chorus-Ensemble** in Ensemble mode with 2 voices, depth ~20%, rate ~0.3 Hz on a duplicated track works as a quick "ADT" (artificial double tracking) when full re-performance isn't an option.

For Aura: use `loadDevice` for Simple Delay + Frequency Shifter or Chorus-Ensemble, then `setDeviceParam` to dial detune amount. `applySpv` for "doubled vocal" should default to the faux-double chain if no second take exists, otherwise advise recording one.

## When to use
Choruses, hooks, anywhere the lead needs to feel bigger than the verse. Stacks of 4–8 are standard for modern pop choruses. Doubles also work great on key words or phrase endings rather than the whole line ("spot doubles") — automate them in for emphasis.

## When NOT to use
Intimate verses where the lead should sound close and dry — doubling pushes the vocal away from the listener. Don't double-track a sloppy lead expecting magic; bad timing across two takes sounds like a flam, not width. Avoid stacking identical bounced copies with no detune — that's a level boost with phase issues, not a double. If the lead is already heavily chorused or reverb-drenched, additional doubling muddies the result.
