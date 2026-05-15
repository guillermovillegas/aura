# Aura Polish + Packaging Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a code-signed, notarized `.dmg` installer with auto-update, settings UI, BYOK key management, first-run onboarding, and a top-level error boundary.

**Architecture:** Tauri's bundler produces the `.dmg`; signing uses an Apple Developer ID Application cert via `codesign`; notarization via `notarytool`. Auto-update via `tauri-plugin-updater` against a static manifest hosted on a CDN. Settings/BYOK live in `localStorage` + a small Keychain bridge for the API key.

**Tech Stack:** `tauri-plugin-updater`, `tauri-plugin-store`, `keyring-rs` for macOS Keychain.

**Depends on:** all other plans complete (this is the final step before release).

---

## Task 1: Settings store

**Files:**
- Create: `src/state/settings.ts`
- Test: `tests/state/settings.test.ts`

- [ ] **Step 1: Tests**

Create `tests/state/settings.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useSettings } from '@/state/settings';

describe('settings', () => {
  beforeEach(() => { localStorage.clear(); });
  it('defaults model to claude-opus-4-7', () => {
    expect(useSettings.getState().model).toBe('claude-opus-4-7');
  });
  it('persists model change', () => {
    useSettings.getState().setModel('claude-sonnet-4-6');
    expect(localStorage.getItem('AURA_SETTINGS')).toContain('sonnet');
  });
});
```

- [ ] **Step 2: Implement**

Create `src/state/settings.ts`:
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Settings = {
  model: 'claude-opus-4-7' | 'claude-sonnet-4-6' | 'claude-haiku-4-5-20251001';
  theme: 'dark' | 'system';
  audioInputDeviceId: string | null;
  audioOutputDeviceId: string | null;
  freesoundKey: string;
  defaultProjectFolder: string | null;
};

type SettingsActions = {
  setModel: (m: Settings['model']) => void;
  setTheme: (t: Settings['theme']) => void;
  setFreesoundKey: (k: string) => void;
};

export const useSettings = create<Settings & SettingsActions>()(persist((set) => ({
  model: 'claude-opus-4-7',
  theme: 'dark',
  audioInputDeviceId: null,
  audioOutputDeviceId: null,
  freesoundKey: '',
  defaultProjectFolder: null,
  setModel: (model) => set({ model }),
  setTheme: (theme) => set({ theme }),
  setFreesoundKey: (freesoundKey) => set({ freesoundKey }),
}), { name: 'AURA_SETTINGS' }));
```

- [ ] **Step 3: Pass + commit**

```bash
npm install zustand@^5
npm run test
git add src/state/settings.ts tests/state/settings.test.ts && git commit -m "feat(state): persisted settings store

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Keychain API key storage

**Files:**
- Create: `src-tauri/src/commands/keychain.rs`

- [ ] **Step 1: Add dep**

`src-tauri/Cargo.toml`:
```toml
keyring = "3"
```

- [ ] **Step 2: Implement**

Create `src-tauri/src/commands/keychain.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use keyring::Entry;

const SERVICE: &str = "aura";

#[tauri::command]
pub async fn keychain_set(account: String, secret: String) -> AuraResult<()> {
    let entry = Entry::new(SERVICE, &account).map_err(|e| AuraError::Api(format!("keychain: {e}")))?;
    entry.set_password(&secret).map_err(|e| AuraError::Api(format!("set: {e}")))?;
    Ok(())
}

#[tauri::command]
pub async fn keychain_get(account: String) -> AuraResult<Option<String>> {
    let entry = Entry::new(SERVICE, &account).map_err(|e| AuraError::Api(format!("keychain: {e}")))?;
    match entry.get_password() {
        Ok(v) => Ok(Some(v)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(AuraError::Api(format!("get: {e}"))),
    }
}

#[tauri::command]
pub async fn keychain_delete(account: String) -> AuraResult<()> {
    let entry = Entry::new(SERVICE, &account).map_err(|e| AuraError::Api(format!("keychain: {e}")))?;
    let _ = entry.delete_credential();
    Ok(())
}
```

Register all three. `pub mod keychain;` in `commands/mod.rs`.

- [ ] **Step 3: Bridge**

In `src/lib/bridge.ts`:
```ts
export const keychain = {
  set: (account: string, secret: string) => invoke<void>('keychain_set', { account, secret }),
  get: (account: string) => invoke<string | null>('keychain_get', { account }),
  delete: (account: string) => invoke<void>('keychain_delete', { account }),
};
```

- [ ] **Step 4: Build + commit**

```bash
cd src-tauri && cargo build && cd ..
git add -A && git commit -m "feat: macOS Keychain bridge for API key storage

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Settings UI

**Files:**
- Create: `src/ui/Settings.tsx`

- [ ] **Step 1: Implement**

Create `src/ui/Settings.tsx`:
```tsx
import { useEffect, useState } from 'react';
import { useSettings } from '@/state/settings';
import { keychain } from '@/lib/bridge';

export function Settings({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const [anthropicKey, setAnthropicKey] = useState('');
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    keychain.get('anthropic').then((v) => { if (v) setAnthropicKey(v); });
  }, []);

  async function saveKey() {
    await keychain.set('anthropic', anthropicKey);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-[480px] bg-bg-1 border border-line rounded-lg p-5 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold">Settings</h3>
          <button onClick={onClose} className="text-text-3">✕</button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">Anthropic API key (BYOK)</label>
          <div className="flex gap-1">
            <input type={revealed ? 'text' : 'password'} value={anthropicKey} onChange={(e) => setAnthropicKey(e.target.value)} className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1" />
            <button onClick={() => setRevealed((v) => !v)} className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded">{revealed ? 'hide' : 'show'}</button>
            <button onClick={saveKey} className="text-2xs px-2 py-1.5 bg-accent text-black rounded font-semibold">save</button>
          </div>
          <span className="text-2xs text-text-4">Stored in macOS Keychain. Required for chat. Get one at console.anthropic.com.</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">Model</label>
          <select value={s.model} onChange={(e) => s.setModel(e.target.value as any)} className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1">
            <option value="claude-opus-4-7">Claude Opus 4.7 (default)</option>
            <option value="claude-sonnet-4-6">Claude Sonnet 4.6 (faster, cheaper)</option>
            <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (fastest)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">Freesound API key (optional)</label>
          <input value={s.freesoundKey} onChange={(e) => s.setFreesoundKey(e.target.value)} className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit + wire Settings button**

Add to TopBar: `<button onClick={onOpenSettings}><Settings size={12}/></button>`. Lift `showSettings` state in App.

```bash
git add -A && git commit -m "feat(ui): Settings modal — BYOK key, model, Freesound, theme

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: First-run onboarding

**Files:**
- Create: `src/ui/Onboarding.tsx`

- [ ] **Step 1: Implement**

Create `src/ui/Onboarding.tsx`:
```tsx
import { useState } from 'react';
import { keychain } from '@/lib/bridge';

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [apiKey, setApiKey] = useState('');

  async function finish() {
    if (apiKey) await keychain.set('anthropic', apiKey);
    localStorage.setItem('AURA_ONBOARDED', '1');
    onDone();
  }

  return (
    <div className="fixed inset-0 bg-bg-0 flex flex-col items-center justify-center z-50 p-12 text-center">
      {step === 0 && <>
        <h1 className="text-3xl font-bold mb-3 bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">Welcome to Aura</h1>
        <p className="text-text-2 mb-8 max-w-md">Hum, sing, beatbox, or describe — Aura captures it as a real instrument part. You direct. The AI engineers.</p>
        <button onClick={() => setStep(1)} className="px-6 py-2 bg-accent text-black rounded font-semibold">Get started</button>
      </>}
      {step === 1 && <>
        <h2 className="text-xl font-semibold mb-3">Bring your Claude key</h2>
        <p className="text-text-2 mb-4 max-w-md">Aura uses Claude as its production agent. Paste your Anthropic API key — it's stored in your macOS Keychain.</p>
        <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-ant-…" className="w-80 bg-bg-3 border border-line text-xs px-3 py-2 rounded text-text-1 mb-4" />
        <div className="flex gap-2">
          <button onClick={() => setStep(2)} className="px-4 py-2 text-2xs text-text-3">Skip for now</button>
          <button onClick={() => setStep(2)} className="px-4 py-2 bg-accent text-black rounded text-2xs font-semibold">Continue</button>
        </div>
      </>}
      {step === 2 && <>
        <h2 className="text-xl font-semibold mb-3">You're set</h2>
        <p className="text-text-2 mb-6 max-w-md">Click the red mic to capture. Type a description in chat to direct. Spacebar toggles the mic. ⌘K opens the command palette (later).</p>
        <button onClick={finish} className="px-6 py-2 bg-accent text-black rounded font-semibold">Start composing</button>
      </>}
    </div>
  );
}
```

In `App.tsx`:
```tsx
const onboarded = localStorage.getItem('AURA_ONBOARDED') === '1';
const [showOnboarding, setShowOnboarding] = useState(!onboarded);
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat(ui): 3-step first-run onboarding flow

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: Top-level error boundary

**Files:**
- Create: `src/ui/ErrorBoundary.tsx`

- [ ] **Step 1: Implement**

Create `src/ui/ErrorBoundary.tsx`:
```tsx
import { Component, type ReactNode } from 'react';

type State = { error: Error | null };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: unknown) { console.error('Aura error boundary:', error, info); }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-bg-0 p-8">
        <div className="max-w-lg w-full bg-bg-1 border border-accent-bad rounded p-5">
          <h3 className="text-sm font-semibold text-accent-bad mb-2">Something went wrong</h3>
          <pre className="text-2xs text-text-3 whitespace-pre-wrap break-all bg-bg-3 p-3 rounded">{this.state.error.message}</pre>
          <button onClick={() => location.reload()} className="mt-4 px-3 py-1.5 bg-accent text-black rounded text-xs font-semibold">Reload</button>
        </div>
      </div>
    );
  }
}
```

In `src/main.tsx` wrap `<App />` with `<ErrorBoundary>`.

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat(ui): top-level error boundary

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Auto-update plugin

**Files:**
- Modify: `src-tauri/Cargo.toml`, `src-tauri/src/lib.rs`, `tauri.conf.json`

- [ ] **Step 1: Install plugin**

```bash
cd src-tauri && cargo add tauri-plugin-updater && cd ..
npm install @tauri-apps/plugin-updater @tauri-apps/plugin-process
```

- [ ] **Step 2: Register**

In `src-tauri/src/lib.rs`:
```rust
.plugin(tauri_plugin_updater::Builder::new().build())
.plugin(tauri_plugin_process::init())
```

In `tauri.conf.json`, add a `plugins.updater` section:
```json
"plugins": {
  "updater": {
    "active": true,
    "endpoints": ["https://aura.example.com/updates/{{target}}-{{arch}}/{{current_version}}"],
    "dialog": true,
    "pubkey": "REPLACE_WITH_TAURI_SIGNING_PUBKEY"
  }
}
```

Generate the keypair:
```bash
npm run tauri signer generate -- -w ~/.tauri/aura.key
```

Set `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` env vars at build time.

- [ ] **Step 3: Check-for-update on app start**

In `App.tsx`:
```tsx
import { check } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';

useEffect(() => {
  (async () => {
    try {
      const update = await check();
      if (update?.available) {
        const accepted = confirm(`Aura ${update.version} available. Install now?`);
        if (accepted) { await update.downloadAndInstall(); await relaunch(); }
      }
    } catch (e) { console.warn('updater:', e); }
  })();
}, []);
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: auto-update plugin + check-on-launch

Endpoint placeholder (replace before release). Update manifest pubkey from tauri signer.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Code signing + notarization

**Files:**
- Modify: `tauri.conf.json`
- Create: `scripts/build-release.sh`

- [ ] **Step 1: Add signing identity**

In `tauri.conf.json` → `bundle.macOS`:
```json
{
  "macOS": {
    "signingIdentity": "Developer ID Application: Your Name (TEAMID)",
    "hardenedRuntime": true,
    "entitlements": "entitlements.plist",
    "minimumSystemVersion": "12.0",
    "providerShortName": null
  },
  "category": "public.app-category.music"
}
```

Create `src-tauri/entitlements.plist`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>com.apple.security.device.audio-input</key><true/>
  <key>com.apple.security.network.client</key><true/>
  <key>com.apple.security.files.user-selected.read-write</key><true/>
</dict>
</plist>
```

- [ ] **Step 2: Release script**

Create `scripts/build-release.sh`:
```bash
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
```

```bash
chmod +x scripts/build-release.sh
```

- [ ] **Step 3: Commit**

```bash
git add tauri.conf.json src-tauri/entitlements.plist scripts/build-release.sh && git commit -m "build: code signing + notarization config + release script

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: Final release build

- [ ] **Step 1: Run release script** (requires env vars + Apple Developer cert in keychain)

```bash
bash scripts/build-release.sh
```

- [ ] **Step 2: Verify dmg opens, app launches, gatekeeper accepts**

```bash
spctl --assess --type exec -v src-tauri/target/aarch64-apple-darwin/release/bundle/macos/Aura.app
# Expected: "Aura.app: accepted source=Notarized Developer ID"
```

- [ ] **Step 3: Final commit / tag**

```bash
git tag v0.1.0
git commit --allow-empty -m "release: Aura v0.1.0 — Mac universal/arm64 signed + notarized

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Spec coverage: §13 BYOK + subscription scaffolding (BYOK only in v1, subscription deferred); §15 packaging/signing/notarization ✓; settings + first-run onboarding ✓; auto-update ✓; error boundary ✓.

Placeholder scan: `aura.example.com` update endpoint, `TEAMID` in signing identity — these are intentional placeholders to be filled in at first release; clearly marked.

Type consistency: `keychain` bridge API names consistent across Rust + TS.

Deferred: telemetry/crash reporting (Sentry), licensing/payment flow, Sparkle-style staged rollouts.

---

*End of plan.*
