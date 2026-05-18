---
id: fabfilter-pro-c
title: FabFilter Pro-C (3rd-party compressor)
tags: [plugin, equivalent, compressor, dynamics]
synonyms: [pro-c, pro c, pro-c2, fabfilter compressor, transparent compressor, clean compressor plugin, the fabfilter comp]
intent: translate-plugin
related: [attack-release, ratio, knee, sidechain, vocal-compression, glue-compression]
spv: []
---

## What producers mean
"Use Pro-C" means a transparent, full-featured compressor with multiple styles — Clean, Classic, Opto, Vocal, Mastering, Bus, Pumping. Producers reach for it when they want precise control without baked-in color, especially on vocals, drums, and bus glue. It's the "swiss army knife" compressor — distinct from character compressors (1176, LA-2A, Distressor) producers ask for by name.

## Live 12 stock equivalent
**Closest match:** Compressor for surgical / vocal / drum work; Glue Compressor for bus glue and SSL-style sound.

Concrete recipes:
- **Vocal compression** (Pro-C "Vocal" style): Compressor, Ratio 3:1-4:1, Attack 5-15 ms, Release Auto, Threshold for 3-6 dB reduction, Knee soft (around 6 dB).
- **Bus glue** (Pro-C "Bus" style): Glue Compressor, Ratio 2:1 or 4:1, Attack 10-30 ms, Release Auto, Threshold for 1-3 dB reduction on peaks. Makeup auto.
- **Punchy drums** (Pro-C "Classic" / "Punch"): Compressor, Ratio 4:1, Attack 10-30 ms (let transients through), Release 50-100 ms, knee hard, 4-6 dB reduction.
- **Pumping / sidechain effect** (Pro-C "Pumping"): Compressor with Sidechain enabled, key from kick, Ratio 6:1+, Attack 1 ms, Release 100-200 ms, deep reduction (6-12 dB).
- **Opto / slow squash** (Pro-C "Opto"): Compressor, Ratio 2:1-3:1, Attack 30-50 ms, Release Auto, soft knee 12 dB, gentle 2-4 dB reduction.

## When to recommend Live's tool instead of the plugin
Live's Compressor + Glue Compressor cover the practical Pro-C use cases with near-identical audio results. Pro-C's "styles" mostly just preset attack/release/knee combinations that Live's Compressor can match by hand. For anything mix-stage, tell the producer to use the stock devices.

## When NOT to translate
Pro-C 2's **lookahead** and **oversampling** at extreme settings (very fast attack, very high ratios) produce cleaner results than Live's Compressor at the same settings. If the producer is chasing transparent peak control with sub-millisecond attack, mention the gap — but in 99% of musical compression, attack times above 1 ms are fine and Live matches Pro-C audibly.
