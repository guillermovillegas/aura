import { useState } from 'react';
import { keychain } from '@/lib/bridge';

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [apiKey, setApiKey] = useState('');

  async function saveKeyAndMark(): Promise<void> {
    if (apiKey) {
      try {
        await keychain.set('anthropic', apiKey);
        localStorage.setItem('AURA_ANTHROPIC_KEY', apiKey);
      } catch (e) {
        console.warn('keychain set failed:', e);
      }
    }
    localStorage.setItem('AURA_ONBOARDED', '1');
  }

  async function finish(): Promise<void> {
    await saveKeyAndMark();
    onDone();
  }

  return (
    <div className="fixed inset-0 bg-bg-0 flex flex-col items-center justify-center z-50 p-12 text-center">
      {step === 0 && (
        <>
          <h1 className="text-3xl font-bold mb-3 bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
            Welcome to Aura
          </h1>
          <p className="text-text-2 mb-8 max-w-md">
            Your Ableton Live companion. Chat with Claude to drive the LOM — set tempo, load
            devices, dial in tones with the Semantic Production Vocabulary.
          </p>
          <button
            onClick={() => setStep(1)}
            className="px-6 py-2 bg-accent text-black rounded font-semibold"
          >
            Get started
          </button>
        </>
      )}
      {step === 1 && (
        <>
          <h2 className="text-xl font-semibold mb-3">Bring your Claude key</h2>
          <p className="text-text-2 mb-4 max-w-md">
            Aura uses Claude as its production agent. Paste your Anthropic API key — it's stored in
            your macOS Keychain.
          </p>
          <input
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-…"
            className="w-80 bg-bg-3 border border-line text-xs px-3 py-2 rounded text-text-1 mb-4"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                void finish();
              }}
              className="px-4 py-2 text-2xs text-text-3"
            >
              Skip for now
            </button>
            <button
              onClick={() => {
                void finish();
              }}
              className="px-4 py-2 bg-accent text-black rounded text-2xs font-semibold"
            >
              Continue
            </button>
          </div>
        </>
      )}
    </div>
  );
}
