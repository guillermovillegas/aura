import { useEffect, useState, useMemo } from 'react';
import { TopBar } from '@/ui/TopBar';
import { Stage } from '@/ui/Stage';
import { Ruler } from '@/ui/Ruler';
import { TrackLane } from '@/ui/TrackLane';
import { Mixer } from '@/ui/Mixer';
import { Inspector } from '@/ui/Inspector';
import { Chat } from '@/ui/Chat';
import type { ChatMsg } from '@/ui/ChatMessage';
import { useIRStore } from '@/ir/store';
import { irToStrudel } from '@/ir/transpile';
import { createEngine } from '@/engine/strudel';
import { sendChat } from '@/agent/chat';
import type { LlmMessage } from '@/lib/bridge';
import { exportStems as invokeExportStems } from '@/lib/bridge';
import { renderStems } from '@/audio/render';
import { open as openDialog } from '@tauri-apps/plugin-dialog';

const engine = createEngine();

function App() {
  const project = useIRStore((s) => s.project);
  const [playing, setPlaying] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [history, setHistory] = useState<LlmMessage[]>([]);
  const apiKey = useMemo(() => localStorage.getItem('AURA_ANTHROPIC_KEY') ?? '', []);

  useEffect(() => {
    const code = irToStrudel(project);
    engine.evaluate(code);
  }, [project]);

  async function handleExportStems() {
    const dir = await openDialog({ directory: true, multiple: false });
    if (typeof dir !== 'string') return;
    const current = useIRStore.getState().project;
    const stems = await renderStems(current, 16);
    const payload = stems.map((s) => ({ track_id: s.trackId, wav_bytes: Array.from(s.wav) }));
    await invokeExportStems(dir, payload);
  }

  async function togglePlay() {
    if (playing) { engine.stop(); setPlaying(false); }
    else { await engine.start(); setPlaying(true); }
  }

  async function handleSend(text: string) {
    const userMsg: ChatMsg = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    if (!apiKey) {
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', text: 'Set AURA_ANTHROPIC_KEY in localStorage to enable Claude. (Open devtools → Application → Local Storage.)' }]);
      return;
    }
    try {
      const r = await sendChat(apiKey, text, history);
      setHistory((h) => [...h, { role: 'user', content: text }, { role: 'assistant', content: r.assistantText }]);
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', text: r.assistantText || '(no text response)', actions: r.actions }]);
    } catch (e) {
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', text: `Error: ${e instanceof Error ? e.message : String(e)}` }]);
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-bg-0">
      <TopBar playing={playing} onTogglePlay={togglePlay} onExportStems={handleExportStems} />
      <div className="flex-1 flex overflow-hidden">
        <Stage>
          <Ruler bars={12} />
          <div className="flex-1 overflow-y-auto bg-bg-1">
            {project.tracks.map((t) => <TrackLane key={t.id} track={t} />)}
            {project.tracks.length === 0 && (
              <div className="h-full flex items-center justify-center text-text-4 text-xs">
                Empty session. Try: "give me drums at 90 bpm" in chat.
              </div>
            )}
          </div>
          <Mixer />
          <Inspector />
        </Stage>
        <Chat messages={messages} onSend={handleSend} />
      </div>
    </div>
  );
}

export default App;
