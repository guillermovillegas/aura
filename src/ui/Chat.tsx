import { useEffect, useRef, useState, KeyboardEvent } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { ChatMessage, type ChatMsg } from './ChatMessage';
import { CapturePill } from './CapturePill';
import { createRecorder, type Recorder } from '@/audio/recorder';
import { blobToWav } from '@/audio/encode';
import { transcribeAudio } from '@/lib/bridge';
import { cn } from '@/lib/utils';

type MicState = 'idle' | 'recording' | 'transcribing';

export function Chat({
  messages,
  onSend,
}: {
  messages: ChatMsg[];
  onSend: (text: string) => void;
}) {
  const [input, setInput] = useState('');
  const [micState, setMicState] = useState<MicState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recRef = useRef<Recorder>(createRecorder());
  const errorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
    };
  }, []);

  function flashError(msg: string): void {
    setErrorMsg(msg);
    if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
    errorTimerRef.current = window.setTimeout(() => setErrorMsg(null), 2000);
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && input.trim()) {
      onSend(input);
      setInput('');
    }
  }

  async function toggleMic(): Promise<void> {
    if (micState === 'transcribing') return;
    if (micState === 'idle') {
      try {
        await recRef.current.arm();
        setMicState('recording');
      } catch (e) {
        console.error('mic arm failed', e);
        flashError('mic unavailable');
      }
      return;
    }
    // recording → stop + transcribe
    setMicState('transcribing');
    try {
      const blob = await recRef.current.stop();
      if (!blob) {
        setMicState('idle');
        return;
      }
      // Re-encode webm → 16 kHz mono WAV before handing to the Rust
      // transcribe_audio command (whisper-rs expects 16 kHz PCM).
      const wav = await blobToWav(blob, 16000);
      const text = await transcribeAudio(wav);
      if (text) {
        setInput((prev) => (prev ? `${prev} ${text}` : text));
      } else {
        flashError('no speech detected');
      }
    } catch (e) {
      console.error('transcription failed', e);
      const err = e as { kind?: string; message?: string } | Error | string;
      if (typeof err === 'object' && err !== null && 'kind' in err && err.kind === 'config') {
        flashError('whisper model missing');
      } else {
        flashError('transcription failed');
      }
    } finally {
      setMicState('idle');
    }
  }

  const placeholder = micState === 'transcribing' ? 'transcribing…' : 'describe a change…';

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
          <motion.button
            type="button"
            onClick={() => {
              void toggleMic();
            }}
            disabled={micState === 'transcribing'}
            animate={micState === 'recording' ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={
              micState === 'recording' ? { duration: 1.2, repeat: Infinity } : { duration: 0.1 }
            }
            className={cn(
              'w-7 h-7 rounded-lg border flex items-center justify-center',
              micState === 'recording'
                ? 'bg-accent-warm/20 border-accent-warm text-accent-warm'
                : 'bg-bg-3 border-line-strong text-text-3',
              micState === 'transcribing' && 'opacity-60 cursor-not-allowed',
            )}
            aria-label={
              micState === 'recording'
                ? 'Stop recording and transcribe'
                : micState === 'transcribing'
                  ? 'Transcribing'
                  : 'Start voice transcription'
            }
          >
            {micState === 'transcribing' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : micState === 'recording' ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
          </motion.button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={placeholder}
            disabled={micState === 'transcribing'}
            className="flex-1 bg-transparent border-0 outline-none text-xs text-text-1 placeholder-text-5 disabled:opacity-60"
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
        {errorMsg !== null ? (
          <div className="mt-1.5 text-[10px] text-accent-warm">{errorMsg}</div>
        ) : (
          <div className="mt-1.5 text-[10px] text-text-5">
            space = start/stop · enter = send · mic = voice
          </div>
        )}
      </div>
    </div>
  );
}
