# Drum-kit sample attribution

Aura ships with empty `public/assets/909/` and `public/assets/808/` directories.
`scripts/fetch-drum-kits.sh` populates them with openly-licensed samples or
sox-synthesized placeholders.

**Important:** The original Roland TR-909 and TR-808 hardware-sampled WAVs are
*not* CC0 and are not redistributed here. The script seeks openly-licensed
substitutes (CC0 / MIT / public-domain) that fill the same kit slots.

For each file below, fill in the actual source URL and license after running
the script. The script prints a per-slot summary you can copy from.

---

## public/assets/909/bd.wav
- Source: TODO (Freesound CC0 / hardcoded URL / sox synthesis)
- License: TODO
- Notes:

## public/assets/909/sd.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/909/hh.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/909/oh.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/909/cp.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/808/bd.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/808/sd.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/808/hh.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/808/oh.wav
- Source: TODO
- License: TODO
- Notes:

## public/assets/808/cp.wav
- Source: TODO
- License: TODO
- Notes:

---

## Source pools the script draws from

### Freesound CC0 API
- https://freesound.org/ — sounds filtered to `license:"Creative Commons 0"` are
  CC0 / public-domain dedication. No attribution required, but listing the
  source URL here is courteous.
- Requires a Freesound API token (`FREESOUND_TOKEN` env var).

### Hardcoded openly-licensed URLs
- Candidate repos worth verifying before enabling:
  - `vibertthio/tr-808` on GitHub — MIT-licensed TR-808 sample set.
  - archive.org TR-808 / TR-909 emulator-output collections — licenses vary
    per item; verify each WAV's terms before use.
- MIT-licensed samples require preserving the upstream license notice; include
  the project name, URL, and license text alongside each file used.

### sox-synthesized placeholders
- Generated locally on the user's machine via `sox` synthesis commands. These
  are not redistributed samples — they are produced on-demand from sine and
  noise primitives. No attribution required.
- Quality is intentionally crude (audible placeholders, not production sounds).
