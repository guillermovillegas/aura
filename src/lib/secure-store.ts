/**
 * Dual-storage for sensitive values like API keys.
 *
 * macOS Keychain via `keyring-rs` is the ideal home for these — encrypted at
 * rest, system-managed access control. But for unsigned dev binaries (and
 * apparently some signed cases too), the Rust `keyring` crate returns Ok(())
 * from `set_password` while macOS silently drops the write. Result: the
 * companion thinks the save succeeded, the user thinks the save succeeded,
 * but the key vanishes on next launch.
 *
 * To make the UX trustworthy, every write goes to *both* Keychain (best
 * effort) and `localStorage` (durable primary). Reads prefer localStorage
 * since Keychain may have lost the data. The contract:
 *
 *   - `set` resolves once at least one store accepted the write. Errors only
 *     bubble up when *both* failed.
 *   - `get` returns the value from whichever store has it, preferring
 *     localStorage (because we know that one actually persisted).
 *   - `delete` clears both stores.
 *
 * Once Aura ships signed-and-notarized for release, Keychain becomes
 * reliable and we can revisit which side is "primary." For v1 the dual
 * write is the honest answer.
 */
import { keychain as kc } from './bridge';

function lsKey(account: string): string {
  return `AURA_SECURE_${account.toUpperCase()}`;
}

export type SecureStore = {
  set: (account: string, value: string) => Promise<{ keychain: boolean; localStorage: boolean }>;
  get: (account: string) => Promise<string | null>;
  delete: (account: string) => Promise<void>;
};

async function tryKeychainSet(account: string, value: string): Promise<boolean> {
  try {
    await kc.set(account, value);
    return true;
  } catch (e) {
    console.warn(`[secure-store] keychain set failed for ${account}:`, e);
    return false;
  }
}

async function tryKeychainGet(account: string): Promise<string | null> {
  try {
    return await kc.get(account);
  } catch (e) {
    console.warn(`[secure-store] keychain get failed for ${account}:`, e);
    return null;
  }
}

async function tryKeychainDelete(account: string): Promise<void> {
  try {
    await kc.delete(account);
  } catch (e) {
    console.warn(`[secure-store] keychain delete failed for ${account}:`, e);
  }
}

export const secureStore: SecureStore = {
  async set(account, value) {
    // Always write localStorage first — that's the durable store. Then
    // best-effort Keychain so we move toward "secured at rest" when the
    // binary is signed.
    let lsOk = false;
    try {
      localStorage.setItem(lsKey(account), value);
      lsOk = true;
    } catch (e) {
      console.warn(`[secure-store] localStorage set failed for ${account}:`, e);
    }
    const kcOk = await tryKeychainSet(account, value);
    if (!lsOk && !kcOk) {
      throw new Error('Both Keychain and localStorage failed to save the value.');
    }
    return { keychain: kcOk, localStorage: lsOk };
  },

  async get(account) {
    const fromLs = localStorage.getItem(lsKey(account));
    if (fromLs) return fromLs;
    return await tryKeychainGet(account);
  },

  async delete(account) {
    try {
      localStorage.removeItem(lsKey(account));
    } catch (e) {
      console.warn(`[secure-store] localStorage delete failed for ${account}:`, e);
    }
    await tryKeychainDelete(account);
  },
};
