---
id: no-punch
title: No punch
tags: [mix-problem, dynamics, transients, diagnostic, drums]
synonyms: [no punch, weak drums, "drums sound soft", lifeless, "no impact", flat drums, "doesn't hit", "no slam", limp, "no kick", "snare is gone", "drums don't cut through"]
intent: diagnose-fix
related: [over-compressed, missing-low-end, lack-of-clarity]
spv: []
---

## What producers mean
"No punch" means drums lack the visceral impact that makes a listener feel the kick in their chest and the snare slap their face. The complaint usually arrives even when the drums are *loud* — loudness alone doesn't create punch. Punch is a function of transient definition, low-end weight in the 60–120 Hz range, and crucially, *contrast* with the surrounding mix (compression that crushes the difference between hit and tail kills punch). Often the drums are punchy in isolation but get buried or squashed by bus processing and limiter pumping.

## Diagnostic check
- Solo the drum bus — do they slap? If yes, the problem is downstream (limiter, master bus compression, or masking).
- Check transient peaks vs RMS on the kick and snare with Spectrum/Limiter meters — if peak-to-RMS is under 6 dB, transients have been squashed.
- Bypass the master limiter — do drums suddenly hit harder? Limiter ceiling too aggressive.
- Sweep 60–120 Hz on kick and 180–250 Hz on snare with EQ Eight — is there a body shelf or just sub rumble and click?

## Live 12 stock-device fix recipe
1. `listTracks` and locate kick, snare, drum bus, master.
2. On kick, `loadDevice` EQ Eight: small boost +2 dB at 60–80 Hz (weight), +1.5 dB at 3–5 kHz (click). Cut 200–400 Hz by -2 dB (boxiness).
3. On snare, EQ Eight: +2 dB at 200 Hz (body), +2 dB at 5 kHz (crack), -2 dB at 500–800 Hz.
4. Insert Compressor on kick/snare with FAST attack relaxed: attack 10–20 ms (lets transient through), release 80–150 ms, ratio 4:1, GR 3–5 dB. The key is the slow-ish attack — too fast kills the click.
5. Add Drum Buss on the drum bus (Live's dedicated tool): Drive 10–20%, Boom on the kick frequency, Crunch low, Transients pushed +20–40%.
6. Sidechain Compressor on bass and pads, keyed from the kick — 3–5 dB duck, attack 1 ms, release 80 ms — creates space for the kick transient.
7. On the master, check Limiter ceiling: if ceiling is at -0.3 dB and GR is consistently >3 dB, lower the input gain. Limiter pumping = no punch.
8. Use `setDeviceParam` to back off any bus compression that's gain-reducing more than 2 dB on average.

## Common root causes
- Master limiter crushing transients — every kick hit clipping the limiter ceiling.
- Drum bus compressor with attack too fast (under 5 ms) eating the transient.
- No 60–80 Hz weight on the kick, just sub and click.
- Snare buried under cymbal wash with no carving.
- No sidechaining — bass and pads sustain through the kick hit, masking it.
- Reverb tails on drums with no pre-delay, smearing the transient.

## When to call it fixed
A/B against a reference drum mix at matched loudness — your drums should hit with equal physical impact, not just equal volume. The peak-to-RMS ratio on kick and snare should exceed 8 dB. Listen on a subwoofer or large monitors; the kick should feel like a thump, not just sound like one.
