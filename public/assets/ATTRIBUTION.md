# Drum-kit sample attribution

`public/assets/909/` and `public/assets/808/` currently ship with WAV files
**synthesized in pure Node** by `scripts/synth-drums-node.mjs`. These are not
sampled from any third-party source — they are generated locally from sine,
noise, and band-passed math. Quality is intentionally rough (audible
placeholders, not production sounds).

The files are MIT-licensed (Aura's top-level license, since we authored
them).

If you want better-sounding drums, replace these files with any kit you have
license to use. Two alternative paths:

1. **`scripts/fetch-drum-kits.sh`** — pulls Freesound CC0 samples (requires
   `FREESOUND_TOKEN`) or falls back to `sox` synthesis if `brew install sox`.
2. **Drop your own WAVs** at the same paths. The drum-kit loader at
   `src/engine/synths/drum-kit.ts` HEAD-probes them at engine init; any
   16-bit PCM mono WAV works.

**Important:** The original Roland TR-909 and TR-808 hardware-sampled WAVs
are *not* CC0 and are not bundled here. Substitutes only.

---

## Bundled files (synthesized by `scripts/synth-drums-node.mjs`)

| Slot | Method |
|---|---|
| `909/bd.wav` | 110→50 Hz sine sweep, ~350ms, soft-clipped |
| `909/sd.wav` | Tonal body @ 220+330 Hz + HP noise, ~180ms |
| `909/hh.wav` | 6 detuned squares + HP noise, ~70ms |
| `909/oh.wav` | Same as hh with longer envelope, ~380ms |
| `909/cp.wav` | 4 staggered band-passed noise bursts |
| `808/bd.wav` | 70→35 Hz longer sine sweep, ~800ms |
| `808/sd.wav` | Tonal body @ 175+250 Hz + HP noise, ~260ms |
| `808/hh.wav` | Slightly lower squares vs 909, ~70ms |
| `808/oh.wav` | Same with longer envelope, ~380ms |
| `808/cp.wav` | Same clap method as 909 |

To regenerate: `node scripts/synth-drums-node.mjs`

---

## Alternative source pools

### Freesound CC0 API
- https://freesound.org/ — sounds filtered to `license:"Creative Commons 0"`
  are CC0 / public-domain dedication. No attribution required, listing the
  source URL here is courteous.
- Requires a Freesound API token (`FREESOUND_TOKEN` env var).

### Hardcoded openly-licensed URLs
- Candidate repos worth verifying before enabling:
  - `vibertthio/tr-808` on GitHub — MIT-licensed TR-808 sample set.
  - archive.org TR-808 / TR-909 emulator-output collections — licenses vary
    per item; verify each WAV's terms before use.
- MIT-licensed samples require preserving the upstream license notice;
  include the project name, URL, and license text alongside each file used.

### sox synthesis (now installed)
- `sox` is now available on this machine (`brew install sox` ran during
  v1.0-rc.3 boot). `scripts/fetch-drum-kits.sh` can use it as a fallback.
- Quality is also rough; the in-repo Node synthesizer is currently the
  default since it runs without external dependencies.
