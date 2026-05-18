---
id: distortion-character
title: Distortion Character
tags: [effects, distortion, saturation, character, harmonics]
synonyms: [crunchy, fuzzy, grit, broken, distorted, gritty, dirty, overdriven, clipped, fizzy, bitcrushed, busted, destroyed]
intent: shape-effect
related: [aggressive-distorted, warm-vintage, vocal-saturation, lo-fi-character]
spv: [crunchy@character, fuzzy@character, gritty@character, broken@character]
---

## What producers mean
Distortion is non-linear harmonic addition, but the *character* depends entirely on the algorithm. In Live 12 the meaningful distinctions are: **tube** (even harmonics, warm, forward) → Saturator Analog/Soft Sine, Pedal "Tube"; **tape** (compressed, dense, smooth) → Drum Buss Drive, Saturator Soft Sine + Soft Clip; **clip** (hard transient destruction, aggressive, modern) → Saturator Analog Clip, Limiter ceiling clipping; **fuzz** (chaotic odd harmonics, gated decay, vintage rock) → Pedal "Fuzz"; **broken/lo-fi** → Erosion (digital sample-rate damage), Vinyl Distortion (mechanical artifacts). "Crunchy" usually means tape or light tube; "fuzzy" specifically means the Pedal Fuzz character; "grit" implies harmonic edge without full breakup; "broken" means audible digital artifacts.

## How to achieve it in Live 12 stock devices
Tube warmth (vocals, bass, full mix):
1. `loadDevice` **Saturator**, Mode **Soft Sine**, Drive **3–6 dB**, DC on, Soft Clip on.
2. **Pedal** "Tube" mode alternative — Gain **20–35%**, Tone neutral. Use for guitar/synth where you want amp-like push.

Tape character (drum bus, vocal density):
1. **Drum Buss**, Drive **3–7 dB**, Transients neutral, Damp **2–4 kHz** so the top doesn't get fizzy.
2. Or **Saturator** Soft Sine + **Glue Compressor** 1.5:1, 1–2 dB GR — combined they read as tape.

Hard clip (modern aggressive, EDM kicks, drum buss peak control):
1. **Saturator**, Mode **Analog Clip**, Drive **2–4 dB**, Output trim down.
2. **Limiter** with Ceiling at −0.3 dB acting as final brick wall — useful in series after Saturator on kick.

Fuzz (rock, hip-hop bass, lead synths):
1. **Pedal**, Mode **Fuzz**, Gain **50–80%**, Tone **40–60%**, Sub off.
2. Follow with **EQ Eight** narrow cut around 1.2–2 kHz if the fuzz gets too nasal; high-pass at 80 Hz on guitar or 40 Hz on bass.
3. Parallel route: send dry to a return, fuzz on the return, blend at −6 dB to retain low-end punch the fuzz strips.

Crunch (drums, snare):
1. **Saturator** Analog Clip, Drive **4–8 dB**, OR **Drum Buss** Drive **6–10 dB**.
2. On a parallel return for "drums up but not destroyed": fuzz the return, blend underneath dry drums at −12 dB.

Broken / lo-fi / digital damage:
1. **Erosion**, Mode **Wide Noise** or **Sine**, Frequency **2–4 kHz**, Width narrow, Amount **20–40%** — punches digital holes in the signal.
2. **Vinyl Distortion** for mechanical artifacts — Tracing Model + Pinch Model both active, Drive Type **Soft**, Crackle on.
3. **Redux** (bit/rate reduction) for explicit bitcrush — Sample Rate **8–16 kHz**, Bit Reduction **6–10 bits**.

Producer phrase map:
- "Crunchy" → Saturator Analog Clip or Drum Buss Drive.
- "Fuzzy" → Pedal Fuzz mode.
- "Grit" → Saturator Analog low drive, or low-amount Erosion.
- "Broken" → Erosion + Redux, possibly Vinyl Distortion.

Aura: `applySpv` "crunchy drums" loads Drum Buss + Saturator; `applySpv` "broken lofi" loads Erosion + Vinyl Distortion + Redux chain.

## When to use
Drums (parallel saturation), bass (subtle clip for harmonic presence on small speakers), vocals (tube/tape for warmth), leads (fuzz for character), creative effect returns. Modern productions stack mild distortion across many tracks — additive grit reads as "produced".

## When NOT to use
Pristine acoustic recordings where transparency matters. Already-noisy or already-distorted sources (compounds harshly). Avoid heavy distortion on full mixes — it destroys stereo image and dynamics. De-ess vocals BEFORE distortion; saturation amplifies sibilance.
