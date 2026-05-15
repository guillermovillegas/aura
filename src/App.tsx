import { useEffect, useState, useMemo } from 'react';
import { TopBar } from '@/ui/TopBar';
import { Stage } from '@/ui/Stage';
import { Ruler } from '@/ui/Ruler';
import { TrackLane } from '@/ui/TrackLane';
import { Mixer } from '@/ui/Mixer';
import { Inspector } from '@/ui/Inspector';
import { Chat } from '@/ui/Chat';
import { SampleBrowser } from '@/ui/SampleBrowser';
import type { ChatMsg } from '@/ui/ChatMessage';
import { useIRStore } from '@/ir/store';
import { irToStrudel } from '@/ir/transpile';
import { createEngine } from '@/engine/strudel';
import { sendChat } from '@/agent/chat';
import { applyToolCall } from '@/ir/tools';
import type { LlmMessage, SampleRow } from '@/lib/bridge';
import { exportStems as invokeExportStems } from '@/lib/bridge';
import { renderStems } from '@/audio/render';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { Settings } from '@/ui/Settings';
import { Onboarding } from '@/ui/Onboarding';
import { Playhead } from '@/ui/Playhead';
import { check } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';

const engine = createEngine();

function App() {
  const project = useIRStore((s) => s.project);
  const [playing, setPlaying] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [history, setHistory] = useState<LlmMessage[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('AURA_ONBOARDED') !== '1',
  );
  const apiKey = useMemo(() => localStorage.getItem('AURA_ANTHROPIC_KEY') ?? '', []);

  useEffect(() => {
    const code = irToStrudel(project);
    engine.evaluate(code);
  }, [project]);

  useEffect(() => {
    (async () => {
      try {
        const update = await check();
        if (update?.available) {
          const accepted = confirm(`Aura ${update.version} available. Install now?`);
          if (accepted) {
            await update.downloadAndInstall();
            await relaunch();
          }
        }
      } catch (e) {
        console.warn('updater:', e);
      }
    })();
  }, []);

  async function handleExportStems() {
    const dir = await openDialog({ directory: true, multiple: false });
    if (typeof dir !== 'string') return;
    const current = useIRStore.getState().project;
    const stems = await renderStems(current, 16);
    const payload = stems.map((s) => ({ track_id: s.trackId, wav_bytes: Array.from(s.wav) }));
    await invokeExportStems(dir, payload);
  }

  async function togglePlay() {
    if (playing) {
      engine.stop();
      setPlaying(false);
    } else {
      await engine.start();
      setPlaying(true);
    }
  }

  function handleSamplePick(s: SampleRow) {
    const state = useIRStore.getState();
    const trackId = `t${state.project.tracks.length + 1}`;
    const tempo = state.project.meta.tempo;
    const beats = Math.max(1, Math.ceil(s.duration / (60 / tempo)));
    applyToolCall({
      name: 'addTrack',
      input: {
        id: trackId,
        name: s.filename.slice(0, 16),
        kind: 'sample',
        color: '#3ddc97',
      },
    });
    applyToolCall({
      name: 'addClip',
      input: {
        trackId,
        id: `c${Date.now()}`,
        start: 0,
        length: beats,
        pattern: `s("${s.path}")`,
      },
    });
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
          text: 'Set AURA_ANTHROPIC_KEY in localStorage to enable Claude. (Open devtools → Application → Local Storage.)',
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
          text: r.assistantText || '(no text response)',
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
    <div className="h-screen w-screen flex flex-col bg-bg-0">
      <TopBar
        playing={playing}
        onTogglePlay={togglePlay}
        onExportStems={handleExportStems}
        onOpenSettings={() => setShowSettings(true)}
      />
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {showOnboarding && <Onboarding onDone={() => setShowOnboarding(false)} />}
      <div className="flex-1 flex overflow-hidden">
        <Stage>
          <div className="flex-1 flex flex-col relative overflow-hidden">
            <Ruler bars={Math.max(project.arrangement.length, 12)} />
            <div className="flex-1 overflow-y-auto bg-bg-1">
              {project.tracks.map((t) => (
                <TrackLane
                  key={t.id}
                  track={t}
                  selected={selectedTrackId === t.id}
                  selectedClipId={selectedClipId}
                  onSelectTrack={(id) => {
                    setSelectedTrackId(id);
                    setSelectedClipId(null);
                  }}
                  onSelectClip={(clipId, trackId) => {
                    setSelectedClipId(clipId);
                    setSelectedTrackId(trackId);
                  }}
                />
              ))}
              {project.tracks.length === 0 && (
                <div className="h-full flex items-center justify-center text-text-4 text-xs">
                  Empty session. Try: "give me drums at 90 bpm" in chat.
                </div>
              )}
            </div>
            <Playhead playing={playing} getElapsedSec={() => engine.elapsedSec()} />
          </div>
          <Mixer />
          <Inspector
            selectedTrackId={selectedTrackId}
            selectedClipId={selectedClipId}
            onClearClipSelection={() => setSelectedClipId(null)}
          />
        </Stage>
        <div className="flex flex-col">
          <SampleBrowser onPick={handleSamplePick} />
          <Chat messages={messages} onSend={handleSend} />
        </div>
      </div>
    </div>
  );
}

export default App;
