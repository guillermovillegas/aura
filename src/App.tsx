import { useState, useEffect, useCallback } from 'react';
import { Chat } from '@/ui/Chat';
import type { ChatMsg } from '@/ui/ChatMessage';
import { SampleBrowser } from '@/ui/SampleBrowser';
import { Settings } from '@/ui/Settings';
import { Onboarding } from '@/ui/Onboarding';
import { sendChat } from '@/agent/chat';
import type { LlmMessage, SampleRow } from '@/lib/bridge';
import { secureStore } from '@/lib/secure-store';
import { Settings as SettingsIcon } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [history, setHistory] = useState<LlmMessage[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('AURA_ONBOARDED') !== '1',
  );
  const [liveStatus, setLiveStatus] = useState<'connecting' | 'connected' | 'offline'>(
    'connecting',
  );
  const [apiKey, setApiKey] = useState<string>('');
  const [apiKeyLoaded, setApiKeyLoaded] = useState(false);

  // Load the API key from macOS Keychain on mount, with a localStorage fallback
  // for the standalone-era key. Re-run when Settings closes so a freshly-saved
  // key takes effect without a reload.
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
    void refreshApiKey();
  }, [refreshApiKey]);

  // Probe the Aura.amxd OSC server every 3s by sending a no-op /aura/ping.
  useEffect(() => {
    let cancelled = false;
    const probe = async () => {
      try {
        const { send } = await import('@/ableton/osc');
        await send('/aura/ping');
        if (!cancelled) setLiveStatus('connected');
      } catch {
        if (!cancelled) setLiveStatus('offline');
      }
    };
    void probe();
    const id = setInterval(probe, 3000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function handleSamplePick(s: SampleRow) {
    try {
      const { send, arg } = await import('@/ableton/osc');
      await send('/aura/dropSample', arg.s(s.path), arg.i(0));
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: `Sent ${s.filename} → /aura/dropSample (track 0).`,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: `Drop failed: ${e instanceof Error ? e.message : String(e)}`,
        },
      ]);
    }
  }

  async function handleSend(text: string) {
    const userMsg: ChatMsg = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    if (!apiKey) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text:
            'No Anthropic API key. Open Settings (gear icon), paste a key from console.anthropic.com, click Save. The key lives in macOS Keychain.',
        },
      ]);
      return;
    }
    try {
      const r = await sendChat(apiKey, text, history);
      setHistory((h) => [
        ...h,
        { role: 'user', content: text },
        { role: 'assistant', content: r.assistantText },
      ]);
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: r.assistantText || '(no text)',
          actions: r.actions,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: `Error: ${e instanceof Error ? e.message : String(e)}`,
        },
      ]);
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-bg-0 text-text-1">
      <header className="flex items-center gap-3 px-4 py-2 bg-bg-3 border-b border-line">
        <div className="font-bold text-sm tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
          AURA
        </div>
        <div className="text-xs text-text-3">Ableton Companion</div>
        <div className="flex-1" />
        <KeyBadge present={apiKeyLoaded && apiKey.length > 0} />
        <StatusBadge status={liveStatus} />
        <button
          onClick={() => setShowSettings(true)}
          className="w-7 h-7 rounded bg-bg-2 border border-line-strong flex items-center justify-center text-text-3 hover:text-text-1"
          aria-label="Settings"
        >
          <SettingsIcon size={14} />
        </button>
      </header>

      {showSettings && (
        <Settings
          onClose={() => {
            setShowSettings(false);
            void refreshApiKey();
          }}
        />
      )}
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
        <section className="flex-1 flex flex-col bg-bg-1">
          <SampleBrowser onPick={handleSamplePick} />
        </section>
        <aside className="w-[420px] flex flex-col border-l border-line">
          <Chat messages={messages} onSend={handleSend} />
        </aside>
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: 'connecting' | 'connected' | 'offline' }) {
  // Honesty: this only tells us the OSC sender is up. UDP sends don't fail
  // even when nothing is listening, so we cannot prove Aura.amxd received
  // anything without a return channel. Bidirectional probe lands in v1.1.
  const color =
    status === 'connected'
      ? 'bg-accent'
      : status === 'connecting'
        ? 'bg-accent'
        : 'bg-accent-bad';
  const label =
    status === 'connected' ? 'osc ready' : status === 'connecting' ? 'starting…' : 'osc ✗';
  const title =
    status === 'connected'
      ? 'OSC sender ready on 127.0.0.1:8765. Note: this does NOT verify that Aura.amxd is loaded in Live — only that the companion can send. Bidirectional check lands in v1.1.'
      : status === 'connecting'
        ? 'Bringing up the OSC sender…'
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
    ? 'Anthropic API key loaded from macOS Keychain'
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
