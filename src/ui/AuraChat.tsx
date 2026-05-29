import { useEffect, useRef, useState } from 'react';
import {
  ThreadPrimitive,
  MessagePrimitive,
  ComposerPrimitive,
  useMessage,
} from '@assistant-ui/react';
import { MarkdownTextPrimitive } from '@assistant-ui/react-markdown';
import remarkGfm from 'remark-gfm';
import { Mic, MicOff, Loader2, ArrowUp, Undo2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { actionStack } from '@/agent/action-stack';
import { createRecorder, type Recorder } from '@/audio/recorder';
import { blobToWav } from '@/audio/encode';
import { transcribeAudio } from '@/lib/bridge';
import { pickTips } from '@/lib/tips';
import { cn } from '@/lib/utils';

// Grouped example prompts for the empty state — surfaces the breadth of
// Aura's tools/recipes (sound design, mixing, arrangement) so a new user
// discovers capabilities instead of guessing. Clicking a chip sends it.
const PROMPT_GROUPS = [
  {
    label: 'Sound design',
    prompts: [
      'make me a tech house kick',
      'design a lush wavetable pad',
      'build a synthetic drum kit',
    ],
  },
  {
    label: 'Mixing',
    prompts: [
      'sidechain the bass to the kick',
      'fix the muddy low-mids',
      'glue the drum bus',
    ],
  },
  {
    label: 'Arrange & write',
    prompts: [
      'create 4 tracks for a house track',
      'give me a lofi chord progression in F minor',
      'add swing to the hats',
    ],
  },
] as const;

// Read-only diagnostics never mutate Live's state, so they must not render
// an undoable pill — undoing one would silently pop the user's real work
// off Live's global undo stack. Pills for these tools are shown non-undoable.
const READ_ONLY_TOOLS = new Set<string>([
  'listTracks',
  'verifyTrack',
  'searchKnowledge',
  'introspectDevice',
  'listDrumPads',
  'listIndexedFolders',
  'listSessionReferences',
  'listProductionRecipes',
  'listChordProgressions',
  'splice_search',
  'findSample',
  'freesound_search',
]);

export function AuraChat() {
  return (
    <ThreadPrimitive.Root className="flex flex-col h-full bg-bg-1">
      <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-6 py-5">
        <ThreadPrimitive.Empty>
          <EmptyState />
        </ThreadPrimitive.Empty>
        <ThreadPrimitive.Messages
          components={{
            UserMessage,
            AssistantMessage,
          }}
        />
        <ThreadPrimitive.If running>
          <RunningIndicator />
        </ThreadPrimitive.If>
      </ThreadPrimitive.Viewport>
      <Composer />
    </ThreadPrimitive.Root>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-4 text-text-3">
      <div className="text-3xl font-bold bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">
        AURA
      </div>
      <p className="text-sm">Tell Aura what to do in Ableton — in plain English.</p>
      <div className="flex flex-col gap-3 mt-2 max-w-md">
        {PROMPT_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col items-center gap-1.5">
            <div className="text-2xs font-semibold uppercase tracking-wider text-text-4">
              {group.label}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {group.prompts.map((p) => (
                <PromptSuggestion key={p} text={p} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <DidYouKnow />
    </div>
  );
}

function PromptSuggestion({ text }: { text: string }) {
  return (
    <ThreadPrimitive.Suggestion prompt={text} method="replace" autoSend asChild>
      <button className="text-xs px-3 py-1.5 rounded-full bg-bg-3 border border-line text-text-2 hover:text-text-1 hover:border-line-strong transition">
        {text}
      </button>
    </ThreadPrimitive.Suggestion>
  );
}

// Rotating "Did you know?" line in the empty state, drawn from the curated
// production tips corpus (the same module that feeds the boot splash). Tips
// are stable for the app run; we cycle through a shuffled subset on an
// interval and clean it up on unmount.
function DidYouKnow() {
  // Lazy state (not a ref) so the tip list is stable for the component's life
  // without reading a ref during render.
  const [tips] = useState(() => pickTips(8));
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (tips.length <= 1) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % tips.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [tips.length]);

  const tip = tips[idx];
  if (!tip) return null;
  return (
    <div className="mt-2 max-w-md text-2xs text-text-4">
      <span className="text-text-3">Did you know?</span> {tip.hint}
    </div>
  );
}

// Assistant-style bubble shown while a turn's tool-use loop is running, so
// the user sees activity during the multi-second probe timeouts before the
// real reply bubble lands. Matches AssistantMessage's bubble styling.
function RunningIndicator() {
  return (
    <div className="flex flex-col items-start mb-4 max-w-[85%]">
      <div className="rounded-2xl rounded-bl-md bg-bg-3 border border-line text-text-2 px-4 py-2.5 text-sm flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-accent-warm" />
        Driving Live…
      </div>
    </div>
  );
}

function UserMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-end mb-3">
      <div className="rounded-2xl rounded-br-md bg-[#1a2435] text-[#cfdcee] px-4 py-2 text-sm max-w-[80%]">
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="flex flex-col items-start mb-4 max-w-[85%]">
      <div className="rounded-2xl rounded-bl-md bg-bg-3 border border-line text-text-1 px-4 py-2.5 text-sm">
        <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
      </div>
      <ActionPills />
    </MessagePrimitive.Root>
  );
}

// Markdown text part renderer. Wires Tailwind prose-style spacing so
// **bold**, ordered/unordered lists, inline code, and code blocks all
// render correctly inside the assistant bubble.
function MarkdownText() {
  return (
    <MarkdownTextPrimitive
      className="aura-md"
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="my-1.5 leading-relaxed">{children}</p>,
        ul: ({ children }) => (
          <ul className="my-1.5 ml-5 list-disc space-y-0.5">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="my-1.5 ml-5 list-decimal space-y-0.5">{children}</ol>
        ),
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }) => (
          <strong className="font-semibold text-text-1">{children}</strong>
        ),
        em: ({ children }) => <em className="italic text-text-2">{children}</em>,
        code: ({ children }) => (
          <code className="rounded bg-bg-0 px-1 py-0.5 text-[12px] font-mono text-accent-warm">
            {children}
          </code>
        ),
        pre: ({ children }) => (
          <pre className="my-2 overflow-x-auto rounded-md border border-line bg-bg-0 p-2.5 text-[12px] font-mono leading-relaxed text-text-1">
            {children}
          </pre>
        ),
        h1: ({ children }) => <h1 className="mt-2 mb-1 text-base font-semibold">{children}</h1>,
        h2: ({ children }) => <h2 className="mt-2 mb-1 text-sm font-semibold">{children}</h2>,
        h3: ({ children }) => <h3 className="mt-1.5 mb-1 text-sm font-semibold">{children}</h3>,
        // GFM tables — for agent's pad-by-pad / verifyTrack tables
        table: ({ children }) => (
          <div className="my-2 overflow-x-auto rounded-md border border-line">
            <table className="w-full border-collapse text-[12px]">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-bg-2">{children}</thead>,
        tbody: ({ children }) => <tbody>{children}</tbody>,
        tr: ({ children }) => <tr className="border-b border-line last:border-b-0">{children}</tr>,
        th: ({ children }) => (
          <th className="px-2.5 py-1.5 text-left font-semibold text-text-1">{children}</th>
        ),
        td: ({ children }) => (
          <td className="px-2.5 py-1 text-text-2 font-mono">{children}</td>
        ),
        // GFM: strikethrough + task list checkboxes
        del: ({ children }) => <del className="text-text-4 line-through">{children}</del>,
        input: ({ checked, type }) =>
          type === 'checkbox' ? (
            <input
              type="checkbox"
              checked={checked}
              readOnly
              className="mr-1.5 align-middle accent-accent"
            />
          ) : null,
        // Blockquote — agent uses these for callouts
        blockquote: ({ children }) => (
          <blockquote className="my-2 border-l-2 border-accent-warm pl-3 text-text-2 italic">
            {children}
          </blockquote>
        ),
        // Horizontal rule
        hr: () => <hr className="my-3 border-line" />,
        // Anchor — agent occasionally surfaces Splice URLs etc
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-warm underline decoration-dotted hover:decoration-solid"
          >
            {children}
          </a>
        ),
      }}
    />
  );
}

function ActionPills() {
  const message = useMessage();
  const meta = message.metadata?.custom as { actions?: { label: string; key: string }[] } | undefined;
  const actions = meta?.actions;
  if (!actions || actions.length === 0) return null;
  return (
    <div className="mt-1.5 ml-3 flex flex-wrap gap-1">
      {actions.map((a) => {
        const isReadOnly = READ_ONLY_TOOLS.has(a.label);
        if (isReadOnly) {
          // Non-undoable: diagnostics don't touch Live's state. Render as a
          // plain, non-clickable tag so it can't pop the global undo stack.
          return (
            <span
              key={a.key}
              title="read-only — nothing to undo"
              className="text-[10px] px-2 py-0.5 rounded-full bg-bg-2 text-text-4 border border-line"
            >
              {a.label}
            </span>
          );
        }
        const isDestructive = /^delete(Track|Clip|Device)$/.test(a.label);
        return (
          <button
            key={a.key}
            type="button"
            onClick={() => actionStack.undoTo(a.key)}
            title="Undo this and later changes"
            className={
              isDestructive
                ? 'text-[10px] px-2 py-0.5 rounded-full bg-[#3a1f1f] text-[#f97e7e] border border-[#5a2a2a] hover:bg-[#4a2424] cursor-pointer flex items-center gap-1'
                : 'text-[10px] px-2 py-0.5 rounded-full bg-[#1f2a3a] text-[#8cd] hover:bg-[#243345] cursor-pointer flex items-center gap-1'
            }
          >
            <Undo2 className="w-2.5 h-2.5" />
            {a.label}
          </button>
        );
      })}
    </div>
  );
}

type MicState = 'idle' | 'recording' | 'transcribing';

function Composer() {
  const [micState, setMicState] = useState<MicState>('idle');
  const [micError, setMicError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const recRef = useRef<Recorder>(createRecorder());
  const errorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
    };
  }, []);

  function flashError(msg: string): void {
    setMicError(msg);
    if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
    errorTimerRef.current = window.setTimeout(() => setMicError(null), 2000);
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
    setMicState('transcribing');
    try {
      const blob = await recRef.current.stop();
      if (!blob) {
        setMicState('idle');
        return;
      }
      const wav = await blobToWav(blob, 16000);
      const text = await transcribeAudio(wav);
      if (text) {
        setTranscript(text);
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

  return (
    <ComposerPrimitive.Root className="border-t border-line bg-bg-1 px-4 py-3">
      <div className="flex items-center gap-2 bg-bg-3 border border-line-strong rounded-2xl px-3 py-2">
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
            'w-8 h-8 rounded-lg border flex items-center justify-center shrink-0',
            micState === 'recording'
              ? 'bg-accent-warm/20 border-accent-warm text-accent-warm'
              : 'bg-bg-3 border-line-strong text-text-3 hover:text-text-1',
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
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : micState === 'recording' ? (
            <MicOff className="w-4 h-4" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </motion.button>
        <ComposerPrimitive.Input
          autoFocus
          rows={1}
          placeholder={micState === 'transcribing' ? 'transcribing…' : 'describe a change…'}
          submitOnEnter
          className="flex-1 bg-transparent border-0 outline-none text-sm text-text-1 placeholder-text-5 resize-none max-h-32"
        />
        <TranscriptInjector transcript={transcript} onConsumed={() => setTranscript('')} />
        <ComposerPrimitive.Send asChild>
          <button
            className="w-8 h-8 rounded-lg bg-accent text-black flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-40"
            aria-label="Send message"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </ComposerPrimitive.Send>
      </div>
      {micError !== null ? (
        <div className="mt-1.5 text-[10px] text-accent-warm">{micError}</div>
      ) : (
        <div className="mt-1.5 text-[10px] text-text-5">
          enter = send · mic = voice
        </div>
      )}
    </ComposerPrimitive.Root>
  );
}

// Appends transcribed voice text into the composer input. Uses the
// ComposerPrimitive's hook surface via a small bridge so we don't have to
// reach into refs.
function TranscriptInjector({
  transcript,
  onConsumed,
}: {
  transcript: string;
  onConsumed: () => void;
}) {
  useEffect(() => {
    if (!transcript) return;
    // ComposerPrimitive.Input is a textarea — find it and append the text.
    // This avoids needing assistant-ui's internal composer runtime API.
    const ta = document.querySelector<HTMLTextAreaElement>(
      'textarea[placeholder^="describe"], textarea[placeholder^="transcribing"]',
    );
    if (ta) {
      const sep = ta.value && !ta.value.endsWith(' ') ? ' ' : '';
      const nextValue = ta.value + sep + transcript;
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value',
      )?.set;
      nativeSetter?.call(ta, nextValue);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
    }
    onConsumed();
  }, [transcript, onConsumed]);
  return null;
}
