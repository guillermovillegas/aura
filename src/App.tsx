import { useState, useEffect, useCallback } from 'react';
import { SampleBrowser } from '@/ui/SampleBrowser';
import { Settings } from '@/ui/Settings';
import { Onboarding } from '@/ui/Onboarding';
import { AuraChat } from '@/ui/AuraChat';
import { AuraRuntimeProvider } from '@/ui/AuraRuntime';
import type { SampleRow } from '@/lib/bridge';
import { secureStore } from '@/lib/secure-store';
import {
  indexKnowledge,
  indexLivePresets,
  detectSampleLibraries,
  indexFolders,
  startSampleWatcher,
} from '@/lib/bridge';
import {
  Settings as SettingsIcon,
  Music2,
  BookOpen,
  LayoutPanelLeft,
  LayoutGrid,
  History,
} from 'lucide-react';
import { KnowledgeBrowser } from '@/ui/KnowledgeBrowser';
import { BootSplash } from '@/ui/BootSplash';
import { resetBreakFlags } from '@/agent/context';

// Minimum splash duration so the BootSplash doesn't flash for a single
// frame on warm restarts. Aura's startup is fast in dev (~100ms) but
// the splash is also a friendly first impression — keep it visible
// long enough to read at least one tip.
const MIN_SPLASH_MS = 1400;

function App() {
  const [showSettings, setShowSettings] = useState(false);
  // Which Settings tab to open on. The header gear opens 'general'; the
  // history button opens the Session log directly. Settings reads this only
  // at mount (it's remounted each time it opens), so set it before showing.
  const [settingsTab, setSettingsTab] = useState<'general' | 'session-log' | 'max-log'>(
    'general',
  );
  const [showKnowledge, setShowKnowledge] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('AURA_ONBOARDED') !== '1',
  );
  // Carry the real health state instead of collapsing it to connected|offline:
  //   'connecting' — probe in flight (boot)
  //   'ok'         — Aura.amxd loaded + LiveAPI responding
  //   'unreachable'— sender works but the device never answered (most often
  //                  Aura.amxd hasn't been dragged onto a track yet)
  //   'osc-error'  — the OSC sender/probe itself threw (init failure)
  const [liveStatus, setLiveStatus] = useState<
    'connecting' | 'ok' | 'unreachable' | 'osc-error'
  >('connecting');
  const [apiKey, setApiKey] = useState<string>('');
  const [apiKeyLoaded, setApiKeyLoaded] = useState(false);
  const [splashElapsed, setSplashElapsed] = useState(false);
  const [deviceBannerDismissed, setDeviceBannerDismissed] = useState(false);
  const [reinstalling, setReinstalling] = useState(false);
  // Tracks the last view Aura asked Live to show. Initial state assumes
  // Session — Live's default — and clicking the toggle flips to
  // Arrangement. We can't read Live's actual view state over OSC; this
  // is a UI-only memory of the last requested mode.
  const [liveView, setLiveView] = useState<'Session' | 'Arrangement'>('Session');

  const refreshApiKey = useCallback(async () => {
    try {
      const k = await secureStore.get('anthropic');
      setApiKey(k ?? '');
    } catch (e) {
      console.warn('[aura] secureStore.get failed:', e);
      setApiKey('');
    }
    setApiKeyLoaded(true);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setSplashElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    // Loading the API key from the OS keychain is an async external read,
    // not a state-derivation that should be moved out of an effect. The
    // lint rule flags the synchronous setState inside the callback, but
    // refreshApiKey itself awaits before setting — false positive.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshApiKey();
  }, [refreshApiKey]);

  // Task 7: zero out compatibility break flags at app boot so a prior
  // session's toggled state doesn't bleed into a fresh launch. Flags
  // otherwise persist across turns within a session via context.ts's
  // module-level store.
  useEffect(() => {
    resetBreakFlags();
  }, []);

  // Index the knowledge corpus once at startup so auto-RAG retrieval
  // has something to query. The Rust side walks the directory and
  // upserts FTS5 rows; the cost is sub-second on a few-hundred-file
  // corpus and graceful when the folder is missing in prod.
  useEffect(() => {
    void (async () => {
      const candidates = [
        '/Users/guillermovillegas/development/aura/knowledge',
      ];
      for (const folder of candidates) {
        try {
          const n = await indexKnowledge(folder);
          console.info(`[aura] knowledge corpus indexed: ${n} entries from ${folder}`);
          return;
        } catch (e) {
          console.warn(`[aura] knowledge index failed for ${folder}:`, e);
        }
      }
    })();
  }, []);

  // Index the Ableton Live preset library (stock + user) at startup so the
  // agent can call listLivePresets to find factory .adg/.adv presets
  // instead of loading bare devices. Silent failure like the knowledge
  // indexer — Live may not be installed at the expected path on every box.
  useEffect(() => {
    void (async () => {
      try {
        const res = await indexLivePresets();
        console.info(
          `[aura] live presets indexed: ${res.stock} stock + ${res.user} user (${res.errors} errors)`,
        );
      } catch (e) {
        console.warn('[aura] live preset index failed (continuing):', e);
      }
    })();
  }, []);

  // Auto-discover and index well-known sample roots (Splice cache,
  // ~/Splice, Ableton User Library Samples, Apple Loops, etc.). Splice's
  // native Live 12 browser stages downloads under
  // ~/Library/Caches/SpliceAbletonLive; once indexed, findSample searches
  // that content alongside everything else. Silent failure when no Splice
  // folder exists — not every user uses Splice.
  useEffect(() => {
    void (async () => {
      try {
        const libs = await detectSampleLibraries();
        const presentPaths: string[] = [];
        for (const lib of libs) {
          if (!lib.exists) continue;
          presentPaths.push(lib.path);
          try {
            const res = await indexFolders([lib.path]);
            console.info(
              `[aura] ${lib.label.toLowerCase().includes('splice') ? 'splice' : 'samples'} indexed: ${res.indexed} samples from ${lib.path}`,
            );
          } catch (e) {
            console.warn(`[aura] sample index failed for ${lib.path}:`, e);
          }
        }
        // After the initial scan, hand the discovered roots to the
        // Rust-side filesystem watcher so new Splice downloads (and any
        // other drops into ~/Splice, Apple Loops, etc.) are picked up
        // without an app restart.
        if (presentPaths.length > 0) {
          try {
            await startSampleWatcher(presentPaths);
          } catch (e) {
            console.warn('[aura] start_sample_watcher failed (continuing):', e);
          }
        }
      } catch (e) {
        console.warn('[aura] detect_sample_libraries failed (continuing):', e);
      }
    })();
  }, []);

  // Use the same probe-file roundtrip chat.ts uses, not a fire-and-forget
  // /aura/ping send. /aura/ping returns OK as soon as the sender socket
  // opens, even when Aura.amxd isn't loaded — which made the header light
  // up "connected" while chat tools no-oped. verifyMaxLoaded waits for the
  // device to write aura-health.json, so we can distinguish "device not
  // loaded" (unreachable) from a sender/init failure (osc-error).
  const runProbe = useCallback(async () => {
    try {
      const { verifyMaxLoaded } = await import('@/lib/bridge');
      const res = await verifyMaxLoaded(900);
      setLiveStatus(res.status === 'ok' ? 'ok' : 'unreachable');
    } catch {
      setLiveStatus('osc-error');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      void (async () => {
        if (cancelled) return;
        await runProbe();
      })();
    };
    tick();
    const id = setInterval(tick, 3000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [runProbe]);

  // Tell the Max device where to write probe JSON files (listTracks,
  // verifyTrack). Eliminates the manual [route → text @write] patcher
  // wiring that used to be required. Fires once after the OSC sender
  // is up — retried a few times in case the device loads after Aura.
  useEffect(() => {
    let attempts = 0;
    const id = setInterval(() => {
      attempts++;
      void (async () => {
        try {
          const { send, arg } = await import('@/ableton/osc');
          const { homeDir } = await import('@tauri-apps/api/path');
          const home = await homeDir();
          const probeRoot = `${home.replace(/\/$/, '')}/Music/Ableton`;
          await send('/aura/setProbeRoot', arg.s(probeRoot));
        } catch (e) {
          console.warn('[aura] setProbeRoot send failed:', e);
        }
      })();
      if (attempts >= 3) clearInterval(id);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  async function handleSamplePick(s: SampleRow) {
    try {
      const { send, arg } = await import('@/ableton/osc');
      await send('/aura/dropSample', arg.s(s.path), arg.i(0));
    } catch (e) {
      console.error('drop failed', e);
    }
  }

  const booting = !apiKeyLoaded || !splashElapsed;
  if (booting) return <BootSplash />;

  return (
    <AuraRuntimeProvider apiKey={apiKey}>
      <div className="h-screen w-screen flex flex-col bg-bg-0 text-text-1">
        <header className="flex items-center gap-3 px-4 h-10 bg-bg-3 border-b border-line shrink-0">
          <div className="font-bold text-sm tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
            AURA
          </div>
          <div className="text-xs text-text-3">Ableton Companion</div>
          <div className="flex-1" />
          <KeyBadge present={apiKeyLoaded && apiKey.length > 0} />
          <StatusBadge status={liveStatus} />
          <button
            onClick={() => setShowKnowledge(true)}
            className="w-7 h-7 rounded bg-bg-2 border border-line-strong flex items-center justify-center text-text-3 hover:text-text-1"
            aria-label="Knowledge corpus"
            title="Browse the knowledge corpus"
          >
            <BookOpen size={14} />
          </button>
          <button
            onClick={() => {
              const next = liveView === 'Session' ? 'Arrangement' : 'Session';
              setLiveView(next);
              void (async () => {
                try {
                  const { send, arg } = await import('@/ableton/osc');
                  await send('/aura/showView', arg.s(next));
                } catch (e) {
                  console.warn('[aura] showView send failed:', e);
                }
              })();
            }}
            className="w-7 h-7 rounded bg-bg-2 border border-line-strong flex items-center justify-center text-text-3 hover:text-text-1"
            aria-label={`Switch Live to ${liveView === 'Session' ? 'Arrangement' : 'Session'} view`}
            title={`Live: ${liveView} (click to switch to ${
              liveView === 'Session' ? 'Arrangement' : 'Session'
            })`}
          >
            {liveView === 'Session' ? <LayoutGrid size={14} /> : <LayoutPanelLeft size={14} />}
          </button>
          <button
            onClick={() => setShowSamples((v) => !v)}
            className={`w-7 h-7 rounded bg-bg-2 border flex items-center justify-center text-text-3 hover:text-text-1 ${
              showSamples ? 'border-accent text-accent' : 'border-line-strong'
            }`}
            aria-label="Toggle sample browser"
            title="Sample browser"
          >
            <Music2 size={14} />
          </button>
          <button
            onClick={() => {
              setSettingsTab('session-log');
              setShowSettings(true);
            }}
            className="w-7 h-7 rounded bg-bg-2 border border-line-strong flex items-center justify-center text-text-3 hover:text-text-1"
            aria-label="Session log"
            title="Session log — tool latency, tokens, compatibility"
          >
            <History size={14} />
          </button>
          <button
            onClick={() => {
              setSettingsTab('general');
              setShowSettings(true);
            }}
            className="w-7 h-7 rounded bg-bg-2 border border-line-strong flex items-center justify-center text-text-3 hover:text-text-1"
            aria-label="Settings"
          >
            <SettingsIcon size={14} />
          </button>
        </header>

        {liveStatus === 'unreachable' &&
          apiKeyLoaded &&
          apiKey.length > 0 &&
          !deviceBannerDismissed && (
            <div className="flex items-start gap-3 px-4 py-2.5 bg-accent-warm/10 border-b border-accent-warm/30 shrink-0">
              <div className="flex-1 text-xs text-text-2 leading-relaxed">
                <span className="font-semibold text-text-1">Aura.amxd isn't loaded in Live</span>{' '}
                — drag it from User Library → Audio Effects → Max Audio Effect onto any track.
              </div>
              <button
                onClick={() => {
                  void runProbe();
                }}
                className="text-2xs px-2.5 py-1 rounded bg-bg-2 border border-line-strong text-text-1 hover:border-accent shrink-0"
              >
                Recheck
              </button>
              <button
                onClick={() => {
                  setReinstalling(true);
                  void (async () => {
                    try {
                      const { installAmxd } = await import('@/ableton/install');
                      await installAmxd(true);
                      await runProbe();
                    } catch (err) {
                      console.warn('[aura] reinstall device failed:', err);
                    } finally {
                      setReinstalling(false);
                    }
                  })();
                }}
                disabled={reinstalling}
                className="text-2xs px-2.5 py-1 rounded bg-bg-2 border border-line-strong text-text-1 hover:border-accent shrink-0 disabled:opacity-50"
              >
                {reinstalling ? 'reinstalling…' : 'Reinstall device'}
              </button>
              <button
                onClick={() => setDeviceBannerDismissed(true)}
                className="text-text-4 hover:text-text-1 text-sm leading-none shrink-0 px-1"
                aria-label="Dismiss"
              >
                ×
              </button>
            </div>
          )}

        {showSettings && (
          <Settings
            initialTab={settingsTab}
            onClose={() => {
              setShowSettings(false);
              void refreshApiKey();
            }}
          />
        )}
        {showKnowledge && <KnowledgeBrowser onClose={() => setShowKnowledge(false)} />}
        {showOnboarding && (
          <Onboarding
            onDone={() => {
              setShowOnboarding(false);
              void refreshApiKey();
              void (async () => {
                try {
                  const { installAmxd, isMacOS } = await import('@/ableton/install');
                  if (!isMacOS()) return;
                  await installAmxd();
                } catch (err) {
                  console.warn('[aura] install_amxd failed:', err);
                }
              })();
            }}
          />
        )}

        <main className="flex-1 flex overflow-hidden">
          <section className="flex-1 min-w-0">
            <AuraChat />
          </section>
          {showSamples && (
            <aside className="w-[360px] border-l border-line bg-bg-1 flex flex-col overflow-hidden">
              <div className="px-4 h-9 border-b border-line flex items-center justify-between">
                <div className="text-2xs font-semibold tracking-wider text-text-3 uppercase">
                  Sample Browser
                </div>
                <button
                  onClick={() => setShowSamples(false)}
                  className="text-text-4 hover:text-text-1 text-sm leading-none"
                  aria-label="Close sample browser"
                >
                  ×
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SampleBrowser onPick={handleSamplePick} />
              </div>
            </aside>
          )}
        </main>
      </div>
    </AuraRuntimeProvider>
  );
}

function StatusBadge({
  status,
}: {
  status: 'connecting' | 'ok' | 'unreachable' | 'osc-error';
}) {
  const color =
    status === 'ok'
      ? 'bg-accent-good'
      : status === 'connecting'
        ? 'bg-accent'
        : status === 'unreachable'
          ? 'bg-accent-warm'
          : 'bg-accent-bad';
  const label =
    status === 'ok'
      ? 'Live ready'
      : status === 'connecting'
        ? 'starting…'
        : status === 'unreachable'
          ? 'Device not loaded'
          : 'OSC error';
  const title =
    status === 'ok'
      ? 'Aura.amxd is loaded in Live and responding over OSC.'
      : status === 'connecting'
        ? 'Bringing up the OSC sender…'
        : status === 'unreachable'
          ? 'OSC sender is up but Aura.amxd never answered — drag the device onto a track in Live.'
          : 'OSC sender failed to initialize. Check Tauri logs.';
  return (
    <div
      title={title}
      className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-bg-2 border border-line text-2xs text-text-2 cursor-help"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
      {label}
    </div>
  );
}

function KeyBadge({ present }: { present: boolean }) {
  const title = present
    ? 'Anthropic API key loaded'
    : 'No Anthropic API key — open Settings to add one';
  return (
    <div
      title={title}
      className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-bg-2 border border-line text-2xs text-text-2 cursor-help"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${present ? 'bg-accent-good' : 'bg-accent-bad'}`} />
      {present ? 'key ✓' : 'no key'}
    </div>
  );
}

export default App;
