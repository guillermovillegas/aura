import { useEffect, useState } from 'react';
import { useSettings } from '@/state/settings';
import { secureStore } from '@/lib/secure-store';
import { installAmxd, isMacOS } from '@/ableton/install';
import { SessionLog } from './SessionLog';
import { MaxLogPanel } from './MaxLogPanel';

type Tab = 'general' | 'session-log' | 'max-log';

export function Settings({
  onClose,
  initialTab = 'general',
}: {
  onClose: () => void;
  initialTab?: Tab;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const s = useSettings();
  const [anthropicKey, setAnthropicKey] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [hadStoredKey, setHadStoredKey] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string>('');

  useEffect(() => {
    secureStore
      .get('anthropic')
      .then((v) => {
        if (v) {
          setAnthropicKey(v);
          setHadStoredKey(true);
        }
      })
      .catch((err) => {
        console.warn('[aura] secureStore.get failed:', err);
      });
  }, []);

  async function saveKey() {
    setSaveState('saving');
    setSaveError('');
    try {
      const result = await secureStore.set('anthropic', anthropicKey);
      setHadStoredKey(anthropicKey.length > 0);
      setSaveState('saved');
      if (!result.keychain && result.localStorage) {
        console.info(
          '[aura] Key saved to localStorage only — Keychain rejected the write (likely an unsigned binary).',
        );
      }
      setTimeout(() => setSaveState('idle'), 2000);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setSaveError(msg);
      setSaveState('error');
    }
  }

  const [reinstallState, setReinstallState] = useState<'idle' | 'working' | 'ok' | 'err'>('idle');
  const [reinstallMsg, setReinstallMsg] = useState<string>('');

  async function reinstallDevice(): Promise<void> {
    setReinstallState('working');
    setReinstallMsg('');
    try {
      const r = await installAmxd(true);
      setReinstallState('ok');
      setReinstallMsg(`Installed at ${r.destination}`);
      setTimeout(() => setReinstallState('idle'), 4000);
    } catch (e) {
      setReinstallState('err');
      setReinstallMsg(e instanceof Error ? e.message : String(e));
    }
  }

  async function clearKey() {
    try {
      await secureStore.delete('anthropic');
      setAnthropicKey('');
      setHadStoredKey(false);
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
      setSaveState('error');
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[560px] bg-bg-1 border border-line rounded-lg p-5 flex flex-col gap-4"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold">Settings</h3>
          <button onClick={onClose} className="text-text-3" aria-label="Close settings">
            ✕
          </button>
        </div>

        <div className="flex gap-1 border-b border-line -mx-1 px-1">
          {(
            [
              ['general', 'General'],
              ['session-log', 'Session log'],
              ['max-log', 'Max Log'],
            ] as Array<[Tab, string]>
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`text-2xs px-3 py-1.5 -mb-px border-b ${
                tab === k
                  ? 'border-text-1 text-text-1'
                  : 'border-transparent text-text-3 hover:text-text-2'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'session-log' && <SessionLog />}
        {tab === 'max-log' && <MaxLogPanel />}
        {tab === 'general' && (
          <>
        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3 flex items-center gap-2">
            Anthropic API key (BYOK)
            {hadStoredKey && (
              <span className="text-[10px] text-accent-good normal-case tracking-normal">
                ● stored
              </span>
            )}
          </label>
          <div className="flex gap-1">
            <input
              type={revealed ? 'text' : 'password'}
              value={anthropicKey}
              onChange={(e) => {
                setAnthropicKey(e.target.value);
                if (saveState !== 'idle') setSaveState('idle');
              }}
              placeholder="sk-ant-…"
              className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1 placeholder:text-text-5"
            />
            <button
              onClick={() => setRevealed((v) => !v)}
              className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded"
            >
              {revealed ? 'hide' : 'show'}
            </button>
            <button
              onClick={saveKey}
              disabled={saveState === 'saving' || anthropicKey.length === 0}
              className="text-2xs px-3 py-1.5 bg-accent text-black rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-w-[60px]"
            >
              {saveState === 'saving'
                ? 'saving…'
                : saveState === 'saved'
                  ? 'saved ✓'
                  : saveState === 'error'
                    ? 'retry'
                    : 'save'}
            </button>
          </div>
          {saveState === 'error' && (
            <span className="text-2xs text-accent-bad">
              Save failed: {saveError}. Try again, or check macOS Keychain permissions.
            </span>
          )}
          <div className="flex items-center justify-between">
            <span className="text-2xs text-text-4">
              Stored in macOS Keychain. Get a key at console.anthropic.com.
            </span>
            {hadStoredKey && (
              <button
                onClick={clearKey}
                className="text-2xs text-text-4 hover:text-accent-bad"
                title="Delete the stored key from macOS Keychain"
              >
                clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">Model</label>
          <select
            value={s.model}
            onChange={(e) => s.setModel(e.target.value as Parameters<typeof s.setModel>[0])}
            className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
          >
            <option value="claude-opus-4-8">Claude Opus 4.8 (default, best)</option>
            <option value="claude-opus-4-7">Claude Opus 4.7 (legacy)</option>
            <option value="claude-sonnet-4-6">Claude Sonnet 4.6 (faster, cheaper)</option>
            <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (fastest)</option>
          </select>
          <span className="text-2xs text-text-4">
            Whisper voice transcription requires{' '}
            <code className="text-text-3">src-tauri/resources/models/whisper-base.en.bin</code>{' '}
            (download from huggingface.co/ggerganov/whisper.cpp).
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">
            Freesound API key (optional)
          </label>
          <input
            value={s.freesoundKey}
            onChange={(e) => s.setFreesoundKey(e.target.value)}
            className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
          />
        </div>

        {isMacOS() && (
          <div className="flex flex-col gap-1.5 border-t border-line pt-4">
            <span className="text-2xs uppercase tracking-wider text-text-3">Ableton device</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  void reinstallDevice();
                }}
                disabled={reinstallState === 'working'}
                className="text-2xs px-3 py-1.5 bg-bg-3 border border-line-strong rounded text-text-1 hover:border-accent disabled:opacity-50"
              >
                {reinstallState === 'working'
                  ? 'reinstalling…'
                  : reinstallState === 'ok'
                    ? 'reinstalled ✓'
                    : 'Reinstall Aura device'}
              </button>
              <span
                className={
                  reinstallState === 'err'
                    ? 'text-2xs text-accent-bad'
                    : 'text-2xs text-text-4'
                }
              >
                {reinstallMsg ||
                  'Copies the bundled Aura.amxd to ~/Music/Ableton/User Library — overwrites if present. Drag it onto a track in Live afterwards.'}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">Theme</label>
          <select
            value={s.theme}
            onChange={(e) => s.setTheme(e.target.value as Parameters<typeof s.setTheme>[0])}
            className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
          >
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 border-t border-line pt-4">
          <span className="text-2xs uppercase tracking-wider text-text-3">Crash reporting</span>
          <label className="flex items-center gap-2 text-xs text-text-1">
            <input
              type="checkbox"
              checked={s.telemetryEnabled}
              onChange={(e) => s.setTelemetryEnabled(e.target.checked)}
            />
            Enable crash reporting
          </label>
          {s.telemetryEnabled && (
            <div className="flex flex-col gap-1">
              <label className="text-2xs uppercase tracking-wider text-text-3">
                DSN (optional)
              </label>
              <input
                value={s.telemetryDsn}
                onChange={(e) => s.setTelemetryDsn(e.target.value)}
                placeholder="https://...@sentry.io/..."
                className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
              />
            </div>
          )}
          <span className="text-2xs text-text-4">
            Crash reports help diagnose problems. Disabled by default. Your audio + IR are never
            sent — only error stacks and the React component name.
          </span>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
