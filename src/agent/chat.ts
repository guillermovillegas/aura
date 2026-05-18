import { llmCall, findSample, searchKnowledge, type LlmMessage } from '@/lib/bridge';
import { TOOLS, applyToolCall, undoLastLiveAction, listTracks } from '@/ableton/tools';
import { SPV } from '@/spv/data';
import { actionStack } from './action-stack';

const SYSTEM = `You are Aura's production agent. The user is composing music inside Ableton Live; Aura is a companion app that drives Live over OSC via the Aura.amxd Max for Live device.

You have a tool surface (the Ableton Live tools below) that mutate the live Ableton session over OSC. The user is the author; do not generate whole songs.

Rules:
- Make minimal, precise mutations matching what the user asks.
- Prefer applySpv for vibe descriptors ("warm", "punchy", "wide", "shimmery") over building chains by hand.
- For new MIDI parts: prefer letting the user capture; only generate chord/bass MIDI when explicitly asked.
- Track indices are 0-based positions in Live's session view.
- When unsure which track to target, ask for clarification rather than guessing.

Semantic Production Vocabulary entries you may use via applySpv: ${SPV.map((e) => `${e.word}@${e.context.join('|')}: ${e.rationale}`).join('; ')}

Knowledge corpus: each turn includes a "Relevant knowledge" block of top-K markdown snippets retrieved from the producer-vocabulary corpus. Treat those as grounding for what the user means and which Live 12 stock-device moves implement it. When that auto-retrieved set looks off-topic or thin, call the searchKnowledge tool with a better query.`;

/**
 * Best-effort auto-RAG. Pulls up to k snippets relevant to userText and
 * formats them as a system-prompt extension. Failures are swallowed; the
 * agent still runs without retrieval if the corpus isn't indexed yet.
 */
async function autoRagBlock(userText: string, k = 4): Promise<string> {
  try {
    const rows = await searchKnowledge(userText, k);
    if (!rows.length) return '';
    const parts = rows.map((r) => {
      const syn = r.synonyms.length ? ` (also: ${r.synonyms.join(', ')})` : '';
      const spv = r.spv.length ? ` [spv: ${r.spv.join(', ')}]` : '';
      // Trim the body to keep tokens reasonable.
      const body = r.body.length > 1200 ? r.body.slice(0, 1200) + '…' : r.body;
      return `### ${r.title}${syn}${spv}\n${body}`;
    });
    return `\n\nRelevant knowledge (auto-retrieved):\n${parts.join('\n\n')}`;
  } catch (e) {
    console.warn('[aura] auto-rag retrieval failed (continuing without):', e);
    return '';
  }
}

export async function sendChat(
  apiKey: string,
  userText: string,
  history: LlmMessage[],
): Promise<{ assistantText: string; actions: { label: string; key: string }[] }> {
  const messages: LlmMessage[] = [...history, { role: 'user', content: `User: ${userText}` }];
  const actions: { label: string; key: string }[] = [];
  let assistantText = '';

  // Auto-RAG: retrieve relevant knowledge for this user turn and prepend
  // it to the system prompt. Cheap (FTS5), high recall, and graceful when
  // the corpus is empty.
  const ragBlock = await autoRagBlock(userText, 4);
  const systemForTurn = SYSTEM + ragBlock;

  for (let iter = 0; iter < 8; iter++) {
    const r = await llmCall({ apiKey, system: systemForTurn, messages, tools: TOOLS });
    const blocks = Array.isArray(r.content) ? (r.content as Array<Record<string, unknown>>) : [];

    let hadToolUse = false;
    const toolResults: Array<{
      type: 'tool_result';
      tool_use_id: string;
      content: string;
      is_error?: boolean;
    }> = [];
    const assistantBlocks: unknown[] = [];

    for (const block of blocks) {
      assistantBlocks.push(block);
      if (block.type === 'text' && typeof block.text === 'string') {
        assistantText += (assistantText ? '\n' : '') + block.text;
      } else if (block.type === 'tool_use' && typeof block.name === 'string') {
        hadToolUse = true;
        const id = String(block.id ?? `tu-${Math.random().toString(36).slice(2)}`);
        try {
          if (block.name === 'listTracks') {
            // Read-only — mirrors findSample's inline handling pattern.
            const tracks = await listTracks();
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content: JSON.stringify(tracks),
            });
            actions.push({ label: block.name, key: id });
          } else if (block.name === 'findSample') {
            const q = String((block.input as Record<string, unknown>).query ?? '');
            const k = Number((block.input as Record<string, unknown>).k ?? 8);
            const result = await findSample(q, k);
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content: JSON.stringify(
                result.slice(0, 8).map((s) => ({
                  filename: s.filename,
                  bpm: s.bpm,
                  key_root: s.key_root,
                  duration: s.duration,
                })),
              ),
            });
          } else if (block.name === 'searchKnowledge') {
            const q = String((block.input as Record<string, unknown>).query ?? '');
            const k = Number((block.input as Record<string, unknown>).k ?? 4);
            const result = await searchKnowledge(q, k);
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content: JSON.stringify(
                result.map((r) => ({
                  id: r.id,
                  title: r.title,
                  synonyms: r.synonyms,
                  spv: r.spv,
                  snippet: r.snippet,
                })),
              ),
            });
            actions.push({ label: `searchKnowledge: ${q}`, key: id });
          } else {
            // LOM-level undo via Live's native undo stack. Each tool call
            // creates a Live undo entry, so the reverse closure simply pops
            // that entry by emitting /aura/tapUndo. See undoLastLiveAction
            // in src/ableton/tools.ts for the global-stack caveat.
            actionStack.push(
              `tool:${block.name}`,
              async () => {
                await undoLastLiveAction();
              },
              id,
            );
            await applyToolCall({
              name: block.name,
              input: (block.input as Record<string, unknown>) ?? {},
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content: 'ok' });
          }
          actions.push({ label: block.name, key: id });
        } catch (e) {
          toolResults.push({
            type: 'tool_result',
            tool_use_id: id,
            content: `error: ${e instanceof Error ? e.message : String(e)}`,
            is_error: true,
          });
        }
      }
    }

    messages.push({ role: 'assistant', content: assistantBlocks });
    if (!hadToolUse || r.stop_reason === 'end_turn') break;
    messages.push({ role: 'user', content: toolResults });
  }

  return { assistantText: assistantText.trim(), actions };
}
