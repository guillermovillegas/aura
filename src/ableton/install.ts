// First-run hook for installing the Aura.amxd Max for Live device into
// the user's Ableton User Library.
//
// Calls the Rust `install_amxd` Tauri command, which copies the bundled
// device into:
//   ~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/Aura.amxd
//
// Idempotent on the Rust side (mtime compare). Safe to call on every launch.
//
// macOS-only: the Ableton User Library path layout assumed here is macOS-
// specific. Callers should gate this on `navigator.platform.includes('Mac')`
// (see `App.tsx`).

import { invoke } from '@tauri-apps/api/core';

export type InstallAmxdResult = {
  installed: boolean;
  destination: string;
  reason?: string;
};

const LOCAL_STORAGE_KEY = 'AURA_AMXD_INSTALLED_AT';

/**
 * Invoke the Rust installer. Surfaces Config errors as thrown Error
 * objects so callers can choose to toast / swallow.
 */
export async function installAmxd(force = false): Promise<InstallAmxdResult> {
  try {
    const result = await invoke<InstallAmxdResult>('install_amxd', { force });
    localStorage.setItem(LOCAL_STORAGE_KEY, new Date().toISOString());
    return result;
  } catch (e) {
    // Re-throw with message preserved. The Rust side returns
    // { kind: 'config', message: '...' } shaped errors via AuraError.
    const message =
      typeof e === 'object' && e !== null && 'message' in e
        ? String((e as { message: unknown }).message)
        : String(e);
    throw new Error(message);
  }
}

/**
 * True only on macOS — the only platform where the Ableton User Library
 * lives at the path we assume.
 */
export function isMacOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  // navigator.platform is deprecated but still the most reliable signal in
  // a Tauri webview; userAgentData.platform is the modern alternative.
  const p = navigator.platform || '';
  const ua = navigator.userAgent || '';
  return /Mac/i.test(p) || /Macintosh/i.test(ua);
}
