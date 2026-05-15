#!/usr/bin/env bash
# fetch-drum-kits.sh — populate public/assets/{909,808}/{bd,sd,hh,oh,cp}.wav
#
# Aura's drum-kit loader (src/engine/synths/drum-kit.ts) HEAD-probes the first
# sample for each kit and silently no-ops if missing. This script fills those
# slots with openly-licensed samples.
#
# Sourcing strategy, in order:
#   1. Freesound CC0 API (requires FREESOUND_TOKEN)
#   2. Hardcoded CC0/MIT URLs (TODOs below — fill in when verified)
#   3. sox-synthesized stand-ins (placeholder quality, but audible)
#
# IMPORTANT: The original Roland TR-909 / TR-808 hardware samples are NOT CC0.
# This script only fetches openly-licensed substitutes that fill the same
# slots. See public/assets/ATTRIBUTION.md for exact sources used per file.
#
# Usage:
#   bash scripts/fetch-drum-kits.sh           # idempotent fill
#   bash scripts/fetch-drum-kits.sh --clean   # wipe existing then refill
#   FREESOUND_TOKEN=xxxx bash scripts/fetch-drum-kits.sh

set -euo pipefail

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ASSETS_DIR="${REPO_ROOT}/public/assets"
DIR_909="${ASSETS_DIR}/909"
DIR_808="${ASSETS_DIR}/808"

# Slots per kit. The loader uses bd/sd/hh/oh/cp for 909 and bd/sd/hh/cp for
# 808, but we fill the same five slots in each for symmetry.
SLOTS=(bd sd hh oh cp)

# Track outcomes for the end-of-run summary.
declare -a SUMMARY

# ---------------------------------------------------------------------------
# Hardcoded openly-licensed sources
# ---------------------------------------------------------------------------
#
# TODO: verify license + availability before enabling. Each entry must be a
# direct URL to a single WAV file under CC0 / MIT / public-domain terms.
#
# Candidates worth investigating:
#   - github.com/vibertthio/tr-808            (MIT, individual WAVs in /sounds)
#   - archive.org TR-808 / TR-909 collections (mixed licenses; verify per item)
#
# Format: KIT_SLOT_URL["909/bd"]="https://..."
declare -A KIT_SLOT_URL=(
  # ["909/bd"]="https://example.invalid/909-bd.wav"  # TODO
  # ["909/sd"]="https://example.invalid/909-sd.wav"  # TODO
  # ["909/hh"]="https://example.invalid/909-hh.wav"  # TODO
  # ["909/oh"]="https://example.invalid/909-oh.wav"  # TODO
  # ["909/cp"]="https://example.invalid/909-cp.wav"  # TODO
  # ["808/bd"]="https://example.invalid/808-bd.wav"  # TODO
  # ["808/sd"]="https://example.invalid/808-sd.wav"  # TODO
  # ["808/hh"]="https://example.invalid/808-hh.wav"  # TODO
  # ["808/oh"]="https://example.invalid/808-oh.wav"  # TODO
  # ["808/cp"]="https://example.invalid/808-cp.wav"  # TODO
  :
)
unset 'KIT_SLOT_URL[:]' 2>/dev/null || true

# Freesound search terms per kit/slot. Used only when FREESOUND_TOKEN is set.
declare -A FREESOUND_QUERY=(
  ["909/bd"]="tr-909 kick"
  ["909/sd"]="tr-909 snare"
  ["909/hh"]="tr-909 closed hat"
  ["909/oh"]="tr-909 open hat"
  ["909/cp"]="tr-909 clap"
  ["808/bd"]="tr-808 kick"
  ["808/sd"]="tr-808 snare"
  ["808/hh"]="tr-808 closed hat"
  ["808/oh"]="tr-808 open hat"
  ["808/cp"]="tr-808 clap"
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

log() { printf '[fetch-drum-kits] %s\n' "$*"; }
warn() { printf '[fetch-drum-kits] WARN: %s\n' "$*" >&2; }

is_valid_wav() {
  # Check RIFF/WAVE magic bytes. Returns 0 if the first 12 bytes look like a
  # WAV header.
  local file="$1"
  [[ -s "${file}" ]] || return 1
  local header
  header=$(head -c 12 "${file}" 2>/dev/null | od -An -c | tr -d ' \n')
  [[ "${header}" == *"RIFF"* && "${header}" == *"WAVE"* ]]
}

download_url() {
  # download_url <url> <dest>
  local url="$1" dest="$2"
  local tmp
  tmp="$(mktemp -t aura-drum-XXXXXX.wav)"
  if curl --fail --silent --location --output "${tmp}" "${url}"; then
    if is_valid_wav "${tmp}"; then
      mv "${tmp}" "${dest}"
      return 0
    else
      warn "downloaded file is not a valid WAV: ${url}"
    fi
  else
    warn "curl failed: ${url}"
  fi
  rm -f "${tmp}"
  return 1
}

# ---------------------------------------------------------------------------
# Source: Freesound CC0 API
# ---------------------------------------------------------------------------

try_freesound() {
  # try_freesound <kit> <slot> <dest>
  local kit="$1" slot="$2" dest="$3"
  [[ -n "${FREESOUND_TOKEN:-}" ]] || return 1
  command -v curl >/dev/null 2>&1 || return 1

  local key="${kit}/${slot}"
  local query="${FREESOUND_QUERY[${key}]:-}"
  [[ -n "${query}" ]] || return 1

  # Query the Freesound search endpoint, CC0-only filter, page-size 1.
  # API docs: https://freesound.org/docs/api/resources_apiv2.html
  local search_url
  search_url="https://freesound.org/apiv2/search/text/?query=$(printf '%s' "${query}" | sed 's/ /%20/g')&filter=license:%22Creative+Commons+0%22&fields=id,name,previews,license&page_size=1&token=${FREESOUND_TOKEN}"

  local response
  response=$(curl --fail --silent --location "${search_url}" 2>/dev/null) || return 1

  # Extract the preview-hq-wav URL (or fall back to preview-hq-mp3 — but we
  # want WAV; the Freesound "previews" object exposes a `preview-hq-wav`
  # field for many sounds). Parse with grep/sed to avoid a jq dependency.
  local preview_url
  preview_url=$(printf '%s' "${response}" | grep -oE '"preview-hq-wav":[[:space:]]*"[^"]+"' | head -n1 | sed -E 's/.*"preview-hq-wav":[[:space:]]*"([^"]+)".*/\1/')

  if [[ -z "${preview_url}" ]]; then
    return 1
  fi

  download_url "${preview_url}" "${dest}"
}

# ---------------------------------------------------------------------------
# Source: hardcoded CC0/MIT URL list
# ---------------------------------------------------------------------------

try_hardcoded() {
  # try_hardcoded <kit> <slot> <dest>
  local kit="$1" slot="$2" dest="$3"
  local key="${kit}/${slot}"
  local url="${KIT_SLOT_URL[${key}]:-}"
  [[ -n "${url}" ]] || return 1
  download_url "${url}" "${dest}"
}

# ---------------------------------------------------------------------------
# Source: sox-synthesized stand-ins
# ---------------------------------------------------------------------------

ensure_sox() {
  if ! command -v sox >/dev/null 2>&1; then
    warn "sox is not installed. On macOS:    brew install sox"
    warn "                     On Debian:    sudo apt-get install sox"
    return 1
  fi
}

try_sox() {
  # try_sox <kit> <slot> <dest>
  # Generates a crude but audible placeholder for the requested slot.
  local kit="$1" slot="$2" dest="$3"
  ensure_sox || return 1

  # Use 44.1kHz mono 16-bit PCM WAV throughout.
  local SR=44100
  local FMT=(-r "${SR}" -c 1 -b 16 -e signed-integer)

  case "${slot}" in
    bd)
      # Kick: sine sweep 80Hz -> 40Hz over 200ms with a fast amplitude decay.
      sox -n "${FMT[@]}" "${dest}" \
        synth 0.2 sine 80-40 \
        fade t 0 0.2 0.18 \
        gain -n -1
      ;;
    sd)
      # Snare: short burst of band-passed white noise + a 200Hz body tone.
      local body noise
      body="$(mktemp -t aura-sd-body-XXXXXX.wav)"
      noise="$(mktemp -t aura-sd-noise-XXXXXX.wav)"
      sox -n "${FMT[@]}" "${body}" synth 0.12 sine 200 fade t 0 0.12 0.1
      sox -n "${FMT[@]}" "${noise}" synth 0.15 whitenoise band 1500 2000 fade t 0 0.15 0.12
      sox -m "${body}" "${noise}" "${FMT[@]}" "${dest}" gain -n -1
      rm -f "${body}" "${noise}"
      ;;
    hh)
      # Closed hat: very short high-passed white noise.
      sox -n "${FMT[@]}" "${dest}" \
        synth 0.05 whitenoise \
        highpass 7000 \
        fade t 0 0.05 0.04 \
        gain -n -3
      ;;
    oh)
      # Open hat: longer high-passed white noise tail.
      sox -n "${FMT[@]}" "${dest}" \
        synth 0.30 whitenoise \
        highpass 7000 \
        fade t 0 0.30 0.28 \
        gain -n -3
      ;;
    cp)
      # Clap: 4 quick noise bursts close together.
      local b1 b2 b3 b4
      b1="$(mktemp -t aura-cp-1-XXXXXX.wav)"
      b2="$(mktemp -t aura-cp-2-XXXXXX.wav)"
      b3="$(mktemp -t aura-cp-3-XXXXXX.wav)"
      b4="$(mktemp -t aura-cp-4-XXXXXX.wav)"
      sox -n "${FMT[@]}" "${b1}" synth 0.02 whitenoise band 1000 1500 fade t 0 0.02 0.018
      sox -n "${FMT[@]}" "${b2}" synth 0.02 whitenoise band 1000 1500 fade t 0 0.02 0.018 pad 0.01 0
      sox -n "${FMT[@]}" "${b3}" synth 0.02 whitenoise band 1000 1500 fade t 0 0.02 0.018 pad 0.02 0
      sox -n "${FMT[@]}" "${b4}" synth 0.08 whitenoise band 1000 1500 fade t 0 0.08 0.07 pad 0.03 0
      sox "${b1}" "${b2}" "${b3}" "${b4}" "${FMT[@]}" "${dest}" gain -n -1
      rm -f "${b1}" "${b2}" "${b3}" "${b4}"
      ;;
    *)
      warn "unknown slot ${slot}"
      return 1
      ;;
  esac

  is_valid_wav "${dest}"
}

# ---------------------------------------------------------------------------
# Per-slot fill
# ---------------------------------------------------------------------------

fill_slot() {
  # fill_slot <kit> <slot>
  local kit="$1" slot="$2"
  local dir="${ASSETS_DIR}/${kit}"
  local dest="${dir}/${slot}.wav"

  if [[ -f "${dest}" ]] && is_valid_wav "${dest}"; then
    log "skip ${kit}/${slot}.wav (already valid)"
    SUMMARY+=("${kit}/${slot}.wav: kept existing")
    return 0
  fi

  if try_freesound "${kit}" "${slot}" "${dest}"; then
    log "filled ${kit}/${slot}.wav via Freesound CC0"
    SUMMARY+=("${kit}/${slot}.wav: freesound (CC0)")
    return 0
  fi

  if try_hardcoded "${kit}" "${slot}" "${dest}"; then
    log "filled ${kit}/${slot}.wav via hardcoded URL"
    SUMMARY+=("${kit}/${slot}.wav: hardcoded URL")
    return 0
  fi

  if try_sox "${kit}" "${slot}" "${dest}"; then
    log "filled ${kit}/${slot}.wav via sox synthesis (placeholder)"
    SUMMARY+=("${kit}/${slot}.wav: sox synthesized (placeholder)")
    return 0
  fi

  warn "FAILED to fill ${kit}/${slot}.wav"
  SUMMARY+=("${kit}/${slot}.wav: FAILED — no source produced a valid WAV")
  return 1
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

CLEAN=0
for arg in "$@"; do
  case "${arg}" in
    --clean) CLEAN=1 ;;
    -h|--help)
      sed -n '2,16p' "$0"
      exit 0
      ;;
    *) warn "unknown arg: ${arg}" ;;
  esac
done

mkdir -p "${DIR_909}" "${DIR_808}"

if [[ "${CLEAN}" -eq 1 ]]; then
  log "--clean: removing existing samples"
  rm -f "${DIR_909}"/*.wav "${DIR_808}"/*.wav
fi

if [[ -z "${FREESOUND_TOKEN:-}" ]]; then
  log "FREESOUND_TOKEN not set — skipping Freesound source. See docs/setup-drums.md."
fi

if ! command -v sox >/dev/null 2>&1; then
  log "sox not installed — synthesis fallback unavailable. Install with: brew install sox"
fi

FAILED=0
for kit in 909 808; do
  for slot in "${SLOTS[@]}"; do
    fill_slot "${kit}" "${slot}" || FAILED=$((FAILED + 1))
  done
done

printf '\n[fetch-drum-kits] Summary\n'
printf '[fetch-drum-kits] ------------------------------------------------\n'
for line in "${SUMMARY[@]}"; do
  printf '  %s\n' "${line}"
done
printf '[fetch-drum-kits] ------------------------------------------------\n'
printf '[fetch-drum-kits] Update public/assets/ATTRIBUTION.md with the\n'
printf '[fetch-drum-kits] specific URLs and licenses for any real sources used.\n'

exit "${FAILED}"
