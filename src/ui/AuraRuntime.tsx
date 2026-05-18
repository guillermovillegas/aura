import { useCallback, useState } from 'react';
import {
  useExternalStoreRuntime,
  AssistantRuntimeProvider,
  type AppendMessage,
} from '@assistant-ui/react';
import type { ThreadMessageLike } from '@assistant-ui/react';
import { sendChat } from '@/agent/chat';
import type { LlmMessage } from '@/lib/bridge';

// Aura's "fat" message shape — adds the action pills we attach to assistant
// turns so the Thread renderer can show undo affordances. The text/role
// fields map to assistant-ui's ThreadMessageLike directly.
export type AuraMsg = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: { label: string; key: string }[];
  createdAt: Date;
};

function convert(m: AuraMsg): ThreadMessageLike {
  return {
    id: m.id,
    role: m.role,
    content: [{ type: 'text', text: m.text }],
    createdAt: m.createdAt,
    metadata: m.actions ? { custom: { actions: m.actions } } : undefined,
  };
}

function extractText(message: AppendMessage): string {
  return message.content
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('')
    .trim();
}

export function AuraRuntimeProvider({
  apiKey,
  children,
}: {
  apiKey: string;
  children: React.ReactNode;
}) {
  const [messages, setMessages] = useState<AuraMsg[]>([]);
  const [history, setHistory] = useState<LlmMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const onNew = useCallback(
    async (message: AppendMessage) => {
      const text = extractText(message);
      if (!text) return;

      const userMsg: AuraMsg = {
        id: crypto.randomUUID(),
        role: 'user',
        text,
        createdAt: new Date(),
      };
      setMessages((m) => [...m, userMsg]);

      if (!apiKey) {
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            text: 'No Anthropic API key. Open Settings (gear icon) to add one.',
            createdAt: new Date(),
          },
        ]);
        return;
      }

      setIsRunning(true);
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
            createdAt: new Date(),
          },
        ]);
      } catch (e) {
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            text: `Error: ${e instanceof Error ? e.message : String(e)}`,
            createdAt: new Date(),
          },
        ]);
      } finally {
        setIsRunning(false);
      }
    },
    [apiKey, history],
  );

  const runtime = useExternalStoreRuntime({
    messages,
    setMessages: (next) => setMessages([...next]),
    isRunning,
    convertMessage: convert,
    onNew,
  });

  return <AssistantRuntimeProvider runtime={runtime}>{children}</AssistantRuntimeProvider>;
}
