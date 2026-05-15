import { useState, KeyboardEvent } from 'react';
import { ChatMessage, type ChatMsg } from './ChatMessage';
import { CapturePill } from './CapturePill';

export function Chat({
  messages,
  onSend,
}: {
  messages: ChatMsg[];
  onSend: (text: string) => void;
}) {
  const [input, setInput] = useState('');

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && input.trim()) {
      onSend(input);
      setInput('');
    }
  }

  return (
    <div className="w-[340px] flex flex-col bg-bg-1 border-l border-line">
      <div className="px-4 py-3 border-b border-line flex justify-between items-center">
        <div className="text-2xs font-semibold tracking-wider text-text-3 uppercase">Session</div>
        <div className="text-2xs text-text-4">Claude · 4.7</div>
      </div>
      <div className="flex-1 px-3.5 py-3 overflow-y-auto flex flex-col gap-2">
        {messages.map((m) => (
          <ChatMessage key={m.id} msg={m} />
        ))}
      </div>
      <div className="px-3.5 py-2.5 border-t border-line bg-bg-1">
        <CapturePill />
        <div className="mt-2 flex items-center gap-2 bg-bg-3 border border-line-strong rounded-xl px-3 py-1.5">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="describe a change…"
            className="flex-1 bg-transparent border-0 outline-none text-xs text-text-1 placeholder-text-5"
          />
          <button
            onClick={() => {
              if (input.trim()) {
                onSend(input);
                setInput('');
              }
            }}
            className="w-7 h-7 rounded-lg bg-bg-3 border border-line-strong text-text-3"
          >
            →
          </button>
        </div>
        <div className="mt-1.5 text-[10px] text-text-5">space = start/stop · enter = send</div>
      </div>
    </div>
  );
}
