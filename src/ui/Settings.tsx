import { useEffect, useState } from 'react';
import { useSettings } from '@/state/settings';
import { keychain } from '@/lib/bridge';

export function Settings({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const [anthropicKey, setAnthropicKey] = useState('');
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    keychain
      .get('anthropic')
      .then((v) => {
        if (v) setAnthropicKey(v);
      })
      .catch(() => {});
  }, []);

  async function saveKey() {
    await keychain.set('anthropic', anthropicKey);
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[480px] bg-bg-1 border border-line rounded-lg p-5 flex flex-col gap-4"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold">Settings</h3>
          <button onClick={onClose} className="text-text-3" aria-label="Close settings">
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">
            Anthropic API key (BYOK)
          </label>
          <div className="flex gap-1">
            <input
              type={revealed ? 'text' : 'password'}
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              className="flex-1 bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
            />
            <button
              onClick={() => setRevealed((v) => !v)}
              className="text-2xs px-2 py-1.5 bg-bg-3 border border-line rounded"
            >
              {revealed ? 'hide' : 'show'}
            </button>
            <button
              onClick={saveKey}
              className="text-2xs px-2 py-1.5 bg-accent text-black rounded font-semibold"
            >
              save
            </button>
          </div>
          <span className="text-2xs text-text-4">
            Stored in macOS Keychain. Required for chat. Get one at console.anthropic.com.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-2xs uppercase tracking-wider text-text-3">Model</label>
          <select
            value={s.model}
            onChange={(e) => s.setModel(e.target.value as Parameters<typeof s.setModel>[0])}
            className="bg-bg-3 border border-line text-xs px-2 py-1.5 rounded text-text-1"
          >
            <option value="claude-opus-4-7">Claude Opus 4.7 (default)</option>
            <option value="claude-sonnet-4-6">Claude Sonnet 4.6 (faster, cheaper)</option>
            <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (fastest)</option>
          </select>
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
      </div>
    </div>
  );
}
