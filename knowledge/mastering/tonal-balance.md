---
id: tonal-balance
title: Tonal balance
tags: [mastering, eq, term, technique]
synonyms: [tonal-balance, frequency-balance, master-eq, mastering-eq, spectrum, too-dark, too-bright, muddy-master, thin-master]
intent: mastering-vocab
related: [mastering-chain, reference-tracks, dynamic-range, lufs-targets]
spv: []
---

## What producers mean
"It sounds too dark", "no air on top", "too boomy", "thin compared to the reference", "needs more body", "harsh in the upper mids" — all complaints about **tonal balance** at the master. The overall frequency curve of the song is off compared to commercial expectations for the genre.

Tonal balance at mastering is about **shape across the whole spectrum**, not individual instruments. You're EQing a finished mix as one signal.

## Reference curves (what genres tend to look like on a spectrum)
Looking at a finished commercial track in **Spectrum** (Live's stock spectrum analyzer), generalizations only:

- **Modern pop / EDM:** smiley-ish — strong sub/low (40–80 Hz), full lows, slightly scooped 200–400 Hz, present 2–4 kHz, lifted air (10–15 kHz).
- **Hip-hop / trap:** dominant sub (30–60 Hz), aggressive low-mid weight, recessed 400 Hz–1 kHz, sharp transient energy 5–8 kHz from hats.
- **Rock:** balanced lows, prominent mids (500 Hz–2 kHz) for guitars, controlled top.
- **Acoustic / folk / jazz:** flatter overall, gentle low roll, mid-forward, soft top.
- **Lo-fi:** rolled off top above 7 kHz, prominent low-mid warmth, no air.

There's no single "right" curve — the **reference track** for the project is more useful than a generic curve (see `reference-tracks`).

## Common mastering EQ moves (Live 12 EQ Eight)
All in small amounts (±0.5 to ±2.5 dB). Mastering EQ is sculpting, not surgery.

### Low end
- **HPF at 25–35 Hz** (24 dB/oct) — removes subsonic energy that eats limiter headroom without being audible. Even on bass-heavy genres, anything below 30 Hz is mostly DC offset and rumble.
- **Low shelf +1 to +2 dB at 60–80 Hz** — adds weight and warmth if the mix is thin.
- **Bell -1 to -2 dB Q 1.0 at 200–300 Hz** — kills mud if the master sounds boxy.

### Low-mids (the danger zone)
- **Bell -0.5 to -1.5 dB at 400–500 Hz** — opens up boxy masters; this region builds up easily.
- **Bell ±1 dB at 600–800 Hz** — body region for guitars and vocals; touch only if mix demands.

### High-mids (where harshness lives)
- **Bell -1 to -2 dB Q 1.5 at 2.5–3.5 kHz** — softens harsh vocals/cymbals.
- **Bell +0.5 to +1.5 dB at 4–6 kHz** — adds presence and "bite" if the mix sounds dull.

### Highs / air
- **High shelf +1 to +2 dB at 10–12 kHz** — adds air; Live's EQ Eight high shelf with Q 0.7 is the standard "open up the top" move.
- **Bell -1 dB Q 2.0 at 7–9 kHz** — tames sibilance / cymbal harshness without losing air.

## A/B method with EQ
- **Always gain-match** before and after the EQ. EQ Eight's makeup gain is automatic in normal mode, but if you boost a shelf by 2 dB the loudness goes up 1–2 dB perceptually — and louder always sounds "better" momentarily. Use a Utility after the EQ to gain-match to bypass.
- Loop a chorus, toggle the EQ on/off rapidly (Live's device on/off shortcut), listen for **change**, not for "better."

## Live 12 stock spectrum tool
**Spectrum** device is the only stock analyzer:
- Place on the master, after the mastering chain.
- Use it to **compare** against a reference track on a parallel return — Spectrum responds to whatever bus you place it on. Drop two instances (one on master, one on reference return) and eyeball the difference.
- Spectrum has no LUFS, no spectral averaging across a whole song, no overlay function. Limitations are real — it's a real-time FFT only.

For long-term tonal-balance analysis (averaged across the full track), Spectrum alone is weak. Workaround: bounce the full track, drop it as audio in a new project, loop the entire bounce, and let Spectrum average visually over a minute.

## How to spot the problem
- **Too dark / dull:** low end fine, but spectrum rolls off above 5 kHz vs reference — boost air shelf.
- **Too bright / harsh:** energy above 6 kHz overpowers everything else — cut 3 kHz or 7 kHz.
- **Muddy / boomy:** 150–300 Hz bulge — cut there.
- **Thin / weak:** missing 80–120 Hz — boost low shelf.
- **Honky / boxy:** 400–700 Hz dominant — cut narrowly.

## How to act
For tonal complaints, route a reference track to a return, A/B with gain-matched switching, and apply EQ Eight moves of ±1 to ±2 dB at the relevant region — never wider than ±3 dB at the mastering stage. Always gain-match between bypass and engaged. Be explicit that Live 12's Spectrum is a real-time FFT only — long-term averaging and reference overlay require external tools or a manual A/B return.
