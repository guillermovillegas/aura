# Setting up drum kits

Aura's drum-kit loader (`src/engine/synths/drum-kit.ts`) expects WAV files at:

```
public/assets/909/{bd,sd,hh,oh,cp}.wav
public/assets/808/{bd,sd,hh,oh,cp}.wav
```

If those files are missing, the loader silently no-ops and drums are silent.

## Quick start

```sh
bash scripts/fetch-drum-kits.sh
```

The script is idempotent — it skips any slot that already has a valid WAV.

Flags:
- `--clean` — wipe existing samples before refilling.

## Getting better-quality samples

The script tries three sources in order, falling back if one is unavailable:

1. **Freesound CC0 API.** Set `FREESOUND_TOKEN` for best results:
   ```sh
   export FREESOUND_TOKEN=your-token-here
   bash scripts/fetch-drum-kits.sh
   ```
   Get a token at https://freesound.org/ (create an account, then visit
   "API credentials" in your profile).

2. **Hardcoded openly-licensed URLs.** A small list of CC0 / MIT WAV URLs is
   embedded in the script. Most are TODO placeholders by default — fill them
   in once you've verified a source.

3. **sox synthesis.** The script generates crude but audible placeholders
   using `sox`. Install it first:
   ```sh
   brew install sox          # macOS
   sudo apt-get install sox  # Debian/Ubuntu
   ```

## Bring your own kits

The simplest option: drop your own WAVs in place.

```
public/assets/909/bd.wav
public/assets/909/sd.wav
public/assets/909/hh.wav
public/assets/909/oh.wav
public/assets/909/cp.wav
public/assets/808/bd.wav
public/assets/808/sd.wav
public/assets/808/hh.wav
public/assets/808/oh.wav
public/assets/808/cp.wav
```

The loader picks them up automatically on the next reload. Anything you place
there must be licensed for redistribution if you intend to commit it.

## Attribution

Per-file source URLs and licenses live in
[`public/assets/ATTRIBUTION.md`](../public/assets/ATTRIBUTION.md). Update that
file after running the script with the actual sources the script picked.

> The original Roland TR-909 / TR-808 hardware samples are **not** CC0.
> This pipeline only uses openly-licensed substitutes (CC0 / MIT / sox-generated).
