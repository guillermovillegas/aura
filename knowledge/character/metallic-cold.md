---
id: metallic-cold
title: Metallic / Cold / Robotic Character
tags: [character, resonance, ring-mod, cold]
synonyms: [metallic, cold, sterile, robotic, glassy, clangy, alien, mechanical, inharmonic, hollow, tinny, formant]
intent: shape-character
related: [aggressive-distorted, ethereal-shimmery, clean-modern]
spv: [metallic@perc, cold@pad, robotic@vocal, glassy@synth, alien@fx]
---

## What producers mean
Inharmonic or resonant character — high-Q peaks, ring-modulation sidebands, comb filtering, formant shifts that strip the source of natural warmth and add bell-like, glassy, or machine-like overtones. Distinguish from `clean-modern` (which is transparent and natural) — metallic/cold is deliberately UNnatural. Distinguish from `aggressive-distorted` (harmonic, musical overtones) — metallic emphasizes INHARMONIC overtones.

## How to achieve it in Live 12 stock devices
- Resonators (stock device): mode=I or II, pitch tuned to a non-musical interval (e.g. tritone) or to scale for tonal-but-glassy, decay 200–600 ms, dry/wet 40–70%. The single most "metallic" stock device.
- Frequency Shifter: mode=Frequency (not Pitch), shift 50–200 Hz, dry/wet 30–60% — creates inharmonic sidebands = ring-mod / robot character. Set to Ring mode for classic Dalek voice.
- Corpus (physical modeling): type=Plate, Beam, or Pipe, decay long, brightness high, low-Q damping — adds metal-bar or struck-glass resonance.
- Auto Filter: type=Band-pass or Notch, resonance high (0.85+), cutoff modulated by LFO slowly — sweeping comb/peak that reads as "alien".
- EQ Eight: 2–3 narrow Q-12 boosts of +6 to +9 dB at non-harmonic frequencies (e.g. 1.3 kHz, 2.7 kHz, 4.1 kHz) — forced resonant peaks = clangy.
- Vocoder (stock): carrier=sawtooth or noise, modulator=source, formant shift up — robotic vocal character.
- EQ Eight post: high-pass 200 Hz aggressively (cold = no warmth = no low-mids), small bell cut around 250–400 Hz to remove any remaining body.

## When to use
Industrial/IDM/glitch productions, sci-fi sound design, percussion that needs to be tuned-but-alien, vocal transformer FX, transition risers, anything tagged "cyberpunk" or "alien".

## When NOT to use
Lead vocals or musical pads where the user wants emotional warmth — metallic is anti-warm by design. If the user says "clean" or "polished" they want `clean-modern`, not this. Also be cautious on bass — high-Q resonance on low frequencies can blow speakers.
