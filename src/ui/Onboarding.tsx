import { useState } from 'react';
import { resolveResource } from '@tauri-apps/api/path';
import { keychain, loadProject } from '@/lib/bridge';
import { ProjectIRSchema } from '@/ir/schema';
import { useIRStore } from '@/ir/store';

type Starter = {
  slug: string;
  title: string;
  tempo: number;
  keyLabel: string;
  description: string;
};

const STARTERS: Starter[] = [
  {
    slug: 'lo-fi-loop',
    title: 'Lo-fi loop',
    tempo: 78,
    keyLabel: 'F minor',
    description: 'Mellow drums under a saturated Rhodes-style chord vamp.',
  },
  {
    slug: 'boom-bap',
    title: 'Boom-bap',
    tempo: 90,
    keyLabel: 'C minor',
    description: 'Knocking drums, a low bass riff, and a Rhodes pad in C minor.',
  },
  {
    slug: 'ambient-pad',
    title: 'Ambient pad',
    tempo: 70,
    keyLabel: 'D minor',
    description: 'Slow evolving pad and texture with long reverb and chorus.',
  },
  {
    slug: 'techno-sketch',
    title: 'Techno sketch',
    tempo: 128,
    keyLabel: 'A minor',
    description: 'Four-on-the-floor pump with a filtered stab and driving bass.',
  },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [apiKey, setApiKey] = useState('');
  const [openingSlug, setOpeningSlug] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  const replace = useIRStore((s) => s.replace);

  async function saveKeyAndMark(): Promise<void> {
    if (apiKey) {
      try {
        await keychain.set('anthropic', apiKey);
      } catch (e) {
        console.warn('keychain set failed:', e);
      }
    }
    localStorage.setItem('AURA_ONBOARDED', '1');
  }

  async function finishBlank(): Promise<void> {
    await saveKeyAndMark();
    onDone();
  }

  async function openStarter(slug: string): Promise<void> {
    setOpenError(null);
    setOpeningSlug(slug);
    try {
      const path = await resolveResource(`resources/examples/${slug}.aura`);
      const resp = await loadProject(path);
      const parsed: unknown = JSON.parse(resp.project_json);
      const project = ProjectIRSchema.parse(parsed);
      replace(project);
      await saveKeyAndMark();
      onDone();
    } catch (e) {
      console.error('open starter failed:', e);
      setOpenError(e instanceof Error ? e.message : String(e));
    } finally {
      setOpeningSlug(null);
    }
  }

  return (
    <div className="fixed inset-0 bg-bg-0 flex flex-col items-center justify-center z-50 p-12 text-center">
      {step === 0 && (
        <>
          <h1 className="text-3xl font-bold mb-3 bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
            Welcome to Aura
          </h1>
          <p className="text-text-2 mb-8 max-w-md">
            Hum, sing, beatbox, or describe — Aura captures it as a real instrument part. You
            direct. The AI engineers.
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
            <button onClick={() => setStep(2)} className="px-4 py-2 text-2xs text-text-3">
              Skip for now
            </button>
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 bg-accent text-black rounded text-2xs font-semibold"
            >
              Continue
            </button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <h2 className="text-xl font-semibold mb-3">Open a starter</h2>
          <p className="text-text-2 mb-6 max-w-xl">
            Pick a sketch to begin from — drums, synths, and effects are already wired. Or start
            from an empty canvas. Spacebar toggles the mic.
          </p>
          <div className="grid grid-cols-2 gap-3 max-w-2xl w-full mb-4">
            {STARTERS.map((s) => (
              <div
                key={s.slug}
                className="bg-bg-2 border border-line rounded p-4 text-left flex flex-col gap-2"
              >
                <div className="flex items-baseline justify-between">
                  <div className="font-semibold text-text-1">{s.title}</div>
                  <div className="text-2xs text-text-3">
                    {s.tempo} BPM · {s.keyLabel}
                  </div>
                </div>
                <p className="text-xs text-text-2 flex-1">{s.description}</p>
                <button
                  onClick={() => {
                    void openStarter(s.slug);
                  }}
                  disabled={openingSlug !== null}
                  className="self-start px-3 py-1 bg-accent text-black rounded text-2xs font-semibold disabled:opacity-50"
                >
                  {openingSlug === s.slug ? 'Opening…' : 'Open'}
                </button>
              </div>
            ))}
          </div>
          {openError && <p className="text-xs text-red-400 mb-2">{openError}</p>}
          <button
            onClick={() => {
              void finishBlank();
            }}
            className="px-6 py-2 text-2xs text-text-3 underline"
          >
            Start from scratch
          </button>
        </>
      )}
    </div>
  );
}
