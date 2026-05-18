#!/usr/bin/env bash
#
# fetch-whisper-model.sh — download a whisper.cpp GGML model for Aura.
#
# Why: Aura's composer has a voice-to-chat feature (push-to-talk in the chat
# input). It calls whisper.cpp via the Rust backend, which needs a GGML model
# file on disk at src-tauri/resources/models/whisper-base.en.bin. Without it,
# the backend logs "whisper model not loaded" and the mic button is inert.
#
# License: whisper.cpp's GGML model weights are MIT-licensed (same as the
# whisper.cpp project itself). The original OpenAI Whisper weights are
# MIT-licensed too. See https://github.com/ggerganov/whisper.cpp for details.
#
# Usage:
#   bash scripts/fetch-whisper-model.sh           # default: base.en (~148 MB)
#   WHISPER_MODEL=tiny.en  bash scripts/fetch-whisper-model.sh   # ~39 MB
#   WHISPER_MODEL=small.en bash scripts/fetch-whisper-model.sh   # ~488 MB
#
# Default is base.en — that's what Sprint 1's wiring expects on disk
# (whisper-base.en.bin). If you choose a different variant, the file is still
# saved as whisper-base.en.bin so the loader finds it; pick based on your
# accuracy/latency tradeoff:
#   tiny.en  — fastest, lowest accuracy. Fine for short commands.
#   base.en  — recommended default. Good accuracy, real-time on Apple Silicon.
#   small.en — best accuracy, ~3x slower than base. Overkill for short prompts.
#
# Idempotent: skips download if the destination file already exists and is
# at least MIN_SIZE bytes. A file smaller than that is treated as a partial
# transfer or a placeholder and re-downloaded.
#
# Verify it loaded: after running this script, restart `npm run dev` and watch
# stderr. The line "whisper model not loaded" should be absent. If you see
# "whisper: loaded <path>" or no whisper warning at all, you're good.

set -euo pipefail

MODEL="${WHISPER_MODEL:-base.en}"

case "$MODEL" in
  tiny.en)
    REMOTE_FILE="ggml-tiny.en.bin"
    # tiny.en is ~39 MB; require at least 30 MB to allow for upstream drift.
    MIN_SIZE=$((30 * 1024 * 1024))
    ;;
  base.en)
    REMOTE_FILE="ggml-base.en.bin"
    # base.en is ~148 MB; require at least 100 MB.
    MIN_SIZE=$((100 * 1024 * 1024))
    ;;
  small.en)
    REMOTE_FILE="ggml-small.en.bin"
    # small.en is ~488 MB; require at least 400 MB.
    MIN_SIZE=$((400 * 1024 * 1024))
    ;;
  *)
    echo "error: unknown WHISPER_MODEL='$MODEL'" >&2
    echo "  supported values: tiny.en, base.en, small.en" >&2
    exit 2
    ;;
esac

MODEL_URL="https://huggingface.co/ggerganov/whisper.cpp/resolve/main/${REMOTE_FILE}"
DEST_DIR="$(cd "$(dirname "$0")/.." && pwd)/src-tauri/resources/models"
# Aura's loader expects this exact filename regardless of which variant you
# fetched — the variant choice is a quality/speed knob, not a code path.
DEST="$DEST_DIR/whisper-base.en.bin"

mkdir -p "$DEST_DIR"

file_size() {
  # Portable byte count: stat on macOS uses -f%z, on Linux uses -c%s.
  if stat -f%z "$1" >/dev/null 2>&1; then
    stat -f%z "$1"
  else
    stat -c%s "$1"
  fi
}

if [ -f "$DEST" ]; then
  EXISTING_SIZE=$(file_size "$DEST")
  if [ "$EXISTING_SIZE" -ge "$MIN_SIZE" ]; then
    echo "Whisper model already installed at $DEST ($EXISTING_SIZE bytes). Skipping."
    exit 0
  fi
  echo "Existing file at $DEST is only $EXISTING_SIZE bytes (< $MIN_SIZE)."
  echo "Treating it as a placeholder or partial download; replacing."
  rm -f "$DEST"
fi

echo "Downloading $MODEL ($REMOTE_FILE) from Hugging Face..."
echo "  source: $MODEL_URL"
echo "  dest:   $DEST"

TMP="${DEST}.partial"
trap 'rm -f "$TMP"' EXIT

if ! curl --fail --location --progress-bar --output "$TMP" "$MODEL_URL"; then
  echo "" >&2
  echo "error: curl failed to download the Whisper model." >&2
  echo "  Check your network connection and that Hugging Face is reachable." >&2
  echo "  You can retry, or download manually from:" >&2
  echo "    $MODEL_URL" >&2
  echo "  and place the file at:" >&2
  echo "    $DEST" >&2
  exit 1
fi

DOWNLOADED_SIZE=$(file_size "$TMP")
if [ "$DOWNLOADED_SIZE" -lt "$MIN_SIZE" ]; then
  echo "" >&2
  echo "error: downloaded file is only $DOWNLOADED_SIZE bytes (expected >= $MIN_SIZE)." >&2
  echo "  This usually means the transfer was truncated or Hugging Face served an" >&2
  echo "  HTML error page instead of the model. Re-run this script to retry." >&2
  rm -f "$TMP"
  exit 1
fi

mv "$TMP" "$DEST"
trap - EXIT

echo ""
echo "Whisper model installed at $DEST ($DOWNLOADED_SIZE bytes)."
echo "Restart \`npm run dev\` — \"whisper model not loaded\" should no longer appear in stderr."
