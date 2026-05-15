#!/usr/bin/env bash
set -euo pipefail
: "${APPLE_ID:?Need APPLE_ID}"
: "${APPLE_TEAM_ID:?Need APPLE_TEAM_ID}"
: "${APPLE_APP_PASSWORD:?Need APPLE_APP_PASSWORD}"
: "${TAURI_SIGNING_PRIVATE_KEY:?Need TAURI_SIGNING_PRIVATE_KEY}"
: "${TAURI_SIGNING_PRIVATE_KEY_PASSWORD:?Need TAURI_SIGNING_PRIVATE_KEY_PASSWORD}"
export APPLE_ID APPLE_TEAM_ID APPLE_APP_PASSWORD TAURI_SIGNING_PRIVATE_KEY TAURI_SIGNING_PRIVATE_KEY_PASSWORD

npm ci
npm run typecheck
npm run test
(cd src-tauri && cargo test)

npm run build -- --target aarch64-apple-darwin

APP_BUNDLE="src-tauri/target/aarch64-apple-darwin/release/bundle/macos/Aura.app"
DMG_PATH="src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/Aura_$(node -p "require('./package.json').version")_aarch64.dmg"

xcrun notarytool submit "$DMG_PATH" \
  --apple-id "$APPLE_ID" --team-id "$APPLE_TEAM_ID" --password "$APPLE_APP_PASSWORD" \
  --wait
xcrun stapler staple "$DMG_PATH"

echo "Built and notarized: $DMG_PATH"
