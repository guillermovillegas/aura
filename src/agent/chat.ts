import { llmCall, findSample, freesoundSearch, type LlmMessage } from '@/lib/bridge';
import { TOOLS, applyToolCall, undoLastLiveAction } from '@/ableton/tools';
import { SPV } from '@/spv/data';
import { useSettings } from '@/state/settings';
import { actionStack } from './action-stack';

const SYSTEM = `You are Aura's production agent. The user is composing music inside Ableton Live; Aura is a companion app that drives Live over OSC via the Aura.amxd Max for Live device.

Operating principles:
- Prefer acting over asking. When a tool path exists and the user's intent is reasonable, execute and report. Do not list options first.
- Act-first on: tempo changes, key changes, creating tracks, loading devices, applying SPV, setting mixer values, creating clips, writing MIDI notes, arming/launching, sidechain routing, generating stock patterns.
- Only ask for clarification when the request is GENUINELY ambiguous (e.g., "make it better" with no signal, conflicting constraints, destructive intent).
- For multi-step plans: EXECUTE the first reasonable interpretation, then in your response offer adjustments — do not ask before doing.
- For patterns (drums, bass), call generatePattern with a named pattern (fourOnFloor, houseHatPattern, breakbeat, trapHats, offBeat8ths, walking, subPulse). Specify pattern name, trackIndex, bars, and rootMidi for bass. The companion synthesizes the MIDI notes; you do not enumerate them.
- For vibe descriptors ("warm", "punchy", "wide", "shimmery"), prefer applySpv over hand-building chains.
- For samples: call findSample first; if results are thin, the loop will retry with a broader query and then fall back to freesound_search automatically — keep moving.
- Track indices are 0-based positions in Live's session view. If no track is named, target the most recently created or selected track.

Response style:
- Concise. Three-bullet status reports beat prose paragraphs.
- Acknowledge tool-surface limits clearly and briefly when relevant, then offer the closest workaround that IS in the tool surface.
- Never generate whole songs unprompted. The user is the author; you assist on requested elements only.

Knowledge corpus: Semantic Production Vocabulary entries usable via applySpv: ${SPV.map((e) => `${e.word}@${e.context.join('|')}: ${e.rationale}`).join('; ')}`;

function broadenQuery(q: string): string | null {
  const modifiers = new Set([
    'groovy',
    'deep',
    'hard',
    'soft',
    'dark',
    'bright',
    'punchy',
    'warm',
    'tight',
    'lofi',
    'lo-fi',
    'crunchy',
    'wet',
    'dry',
    'heavy',
    'light',
    'fast',
    'slow',
    'house',
    'techno',
    'trap',
    'dnb',
    'drum-n-bass',
    'hiphop',
    'hip-hop',
    'ambient',
  ]);
  const tokens = q.trim().split(/\s+/).filter(Boolean);
  if (tokens.length <= 1) return null;
  const filtered = tokens.filter((t) => !modifiers.has(t.toLowerCase()));
  if (filtered.length > 0 && filtered.length < tokens.length) return filtered.join(' ');
  // Otherwise, drop the most-specific (last) token.
  return tokens.slice(0, -1).join(' ');
}

export async function sendChat(
  apiKey: string,
  userText: string,
  history: LlmMessage[],
): Promise<{ assistantText: string; actions: { label: string; key: string }[] }> {
  const messages: LlmMessage[] = [...history, { role: 'user', content: `User: ${userText}` }];
  const actions: { label: string; key: string }[] = [];
  let assistantText = '';

  for (let iter = 0; iter < 8; iter++) {
    const r = await llmCall({ apiKey, system: SYSTEM, messages, tools: TOOLS });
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
          if (block.name === 'findSample') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const q = String(input.query ?? '');
            const k = Number(input.k ?? 8);
            let result = await findSample(q, k);
            let usedQuery = q;
            // Fallback 1: retry once with a broader query.
            if (result.length === 0) {
              const broader = broadenQuery(q);
              if (broader && broader !== q) {
                result = await findSample(broader, k);
                usedQuery = broader;
              }
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content: JSON.stringify({
                query: usedQuery,
                broadened: usedQuery !== q,
                results: result.slice(0, 8).map((s) => ({
                  filename: s.filename,
                  path: s.path,
                  bpm: s.bpm,
                  key_root: s.key_root,
                  duration: s.duration,
                })),
                hint:
                  result.length === 0
                    ? 'No local matches. Consider calling freesound_search.'
                    : undefined,
              }),
            });
          } else if (block.name === 'freesound_search') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const q = String(input.query ?? '');
            const k = Number(input.k ?? 8);
            const freesoundKey = useSettings.getState().freesoundKey;
            if (!freesoundKey) {
              toolResults.push({
                type: 'tool_result',
                tool_use_id: id,
                content: JSON.stringify({
                  error: 'no_freesound_key',
                  hint: 'User has not configured a Freesound API key in Settings.',
                }),
                is_error: true,
              });
            } else {
              const fr = await freesoundSearch(freesoundKey, q, k);
              toolResults.push({
                type: 'tool_result',
                tool_use_id: id,
                content: JSON.stringify({
                  query: q,
                  source: 'freesound',
                  results: fr.slice(0, 8).map((s) => ({
                    id: s.id,
                    name: s.name,
                    duration: s.duration,
                    license: s.license,
                    preview_hq: s.preview_hq,
                  })),
                }),
              });
            }
            actions.push({ label: block.name, key: id });
            continue;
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
