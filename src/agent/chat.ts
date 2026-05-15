import { llmCall, findSample, type LlmMessage } from '@/lib/bridge';
import { TOOLS, applyToolCall } from '@/ir/tools';
import { useIRStore } from '@/ir/store';

const SYSTEM = `You are Aura's production agent. The user is composing music.
You have a small set of tools to mutate the session IR. Each user message may map to one or more tool calls.
Do not generate full songs. Make minimal, precise changes that match what the user described.
Current key/tempo are provided in each turn. Track ids you create must be lowercase ascii.`;

export async function sendChat(apiKey: string, userText: string, history: LlmMessage[]): Promise<{ assistantText: string; actions: { label: string; key: string }[] }> {
  const project = useIRStore.getState().project;
  const stateBlurb = `Project state: tempo=${project.meta.tempo}, key=${project.meta.key.root}${project.meta.key.mode === 'minor' ? 'm' : ''}, tracks=${project.tracks.map((t) => `${t.id}:${t.kind}`).join(', ') || '(none)'}.`;
  const messages: LlmMessage[] = [...history, { role: 'user', content: `${stateBlurb}\n\nUser: ${userText}` }];
  const r = await llmCall({ apiKey, system: SYSTEM, messages, tools: TOOLS });
  const blocks = Array.isArray(r.content) ? (r.content as Array<Record<string, unknown>>) : [];
  let assistantText = '';
  const actions: { label: string; key: string }[] = [];
  for (const block of blocks) {
    if (block.type === 'text' && typeof block.text === 'string') {
      assistantText += block.text;
    } else if (block.type === 'tool_use' && typeof block.name === 'string' && block.input && typeof block.input === 'object') {
      if (block.name === 'findSample') {
        const input = block.input as { query?: unknown; k?: unknown };
        const results = await findSample(
          String(input.query ?? ''),
          Number(input.k ?? 8),
        );
        const preview = results
          .slice(0, 3)
          .map((r) => r.filename)
          .join(', ');
        assistantText += `\nFound ${results.length} samples${preview ? `: ${preview}` : ''}`;
        actions.push({ label: 'findSample', key: String(block.id ?? Math.random()) });
        continue;
      }
      applyToolCall({ name: block.name, input: block.input as Record<string, unknown> });
      actions.push({ label: block.name, key: String(block.id ?? Math.random()) });
    }
  }
  return { assistantText: assistantText.trim(), actions };
}
