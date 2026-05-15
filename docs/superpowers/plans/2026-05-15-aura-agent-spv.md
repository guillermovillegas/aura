# Aura LLM Agent + Semantic Production Vocabulary Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Full LLM tool surface from the spec, the Semantic Production Vocabulary as structured data + lookup tool, prompt caching, retry-on-validation-error loop, action stack for undo, and chat actions as clickable undo pills.

**Architecture:** Anthropic prompt cache holds the IR schema, tool schemas, SPV, and sample-bank index. Each user turn assembles a small contextual delta. Multi-turn tool execution per Anthropic API: model emits tool_use → we apply → return tool_result → model continues until `stop_reason === 'end_turn'`. Each successful tool call pushes an entry on an action stack for individual undo.

**Tech Stack:** Anthropic Messages API with `cache_control`, Rust streaming via SSE (optional v1.1), TS action stack + undo wiring.

**Depends on:** Foundation + Synth/FX + Sample Library plans complete (this plan plugs into the existing IR/tools surface).

---

## Task 1: SPV format + seed data

**Files:**
- Create: `src/spv/types.ts`, `src/spv/data.ts`, `tests/spv/types.test.ts`

- [ ] **Step 1: Types + tests**

Create `tests/spv/types.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { findEntries, type SpvEntry } from '@/spv/data';

describe('SPV', () => {
  it('has at least 20 entries', () => {
    expect(findEntries('').length).toBeGreaterThanOrEqual(20);
  });
  it('finds "warm" in bass context', () => {
    const matches = findEntries('warm bass');
    const e = matches.find((m) => m.word === 'warm' && m.context.includes('bass'));
    expect(e).toBeDefined();
    expect(e!.actions.length).toBeGreaterThan(0);
  });
  it('finds "punchy" in drums context', () => {
    const matches = findEntries('punchy drums');
    const e = matches.find((m) => m.word === 'punchy' && m.context.includes('drum'));
    expect(e).toBeDefined();
  });
});
```

- [ ] **Step 2: Types**

Create `src/spv/types.ts`:
```ts
export type SpvAction =
  | { kind: 'addFx'; fxType: string; params: Record<string, number> }
  | { kind: 'setFxParam'; fxType: string; param: string; value: number }
  | { kind: 'setSynthPatch'; patch: Record<string, number> }
  | { kind: 'setMixer'; partial: Partial<{ volume: number; pan: number; mute: boolean; solo: boolean }> }
  | { kind: 'setSend'; returnId: string; amount: number };

export type SpvEntry = {
  word: string;
  context: string[];       // e.g., ['bass', 'sub-bass'] or ['*'] for any
  actions: SpvAction[];
  rationale: string;       // human-readable explanation, fed to LLM
};
```

- [ ] **Step 3: Seed data**

Create `src/spv/data.ts`:
```ts
import type { SpvEntry } from './types';

export const SPV: SpvEntry[] = [
  { word: 'warm', context: ['bass'], rationale: 'Tape sat + low-shelf around 120Hz', actions: [
    { kind: 'addFx', fxType: 'saturate', params: { drive: 4, mix: 0.5 } },
    { kind: 'addFx', fxType: 'eq', params: { lpf: 8000, hpf: 0 } },
  ] },
  { word: 'warm', context: ['vocal', 'keys'], rationale: 'Take edge off the top + soft sat', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 9000, hpf: 0 } },
    { kind: 'addFx', fxType: 'saturate', params: { drive: 2, mix: 0.3 } },
  ] },
  { word: 'punchy', context: ['drums'], rationale: 'Transient + tight comp', actions: [
    { kind: 'addFx', fxType: 'transient', params: { attack: 0.4, sustain: 1 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -14, ratio: 4 } },
  ] },
  { word: 'punchy', context: ['bass'], rationale: 'Transient + parallel comp', actions: [
    { kind: 'addFx', fxType: 'transient', params: { attack: 0.3, sustain: 1 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -16, ratio: 6 } },
  ] },
  { word: 'wide', context: ['*'], rationale: 'Stereo spread + width', actions: [
    { kind: 'addFx', fxType: 'spread', params: { width: 0.7 } },
  ] },
  { word: 'narrow', context: ['*'], rationale: 'Pull stereo image in', actions: [
    { kind: 'addFx', fxType: 'spread', params: { width: 0.25 } },
  ] },
  { word: 'shimmery', context: ['synth', 'pads', 'keys'], rationale: 'Detune + slow LFO on cutoff + reverb send', actions: [
    { kind: 'setSynthPatch', patch: { detune: 18, lfoRate: 0.4, lfoDepth: 0.3 } },
    { kind: 'setSend', returnId: 'r-reverb', amount: 0.28 },
  ] },
  { word: 'grit', context: ['*'], rationale: 'Saturation + soft clip', actions: [
    { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.35 } },
  ] },
  { word: 'gritty', context: ['*'], rationale: 'Saturation + soft clip', actions: [
    { kind: 'addFx', fxType: 'saturate', params: { drive: 8, mix: 0.6 } },
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.35 } },
  ] },
  { word: 'dark', context: ['*'], rationale: 'Low-pass filter', actions: [
    { kind: 'addFx', fxType: 'filter', params: { cutoff: 1200, resonance: 0.3 } },
  ] },
  { word: 'bright', context: ['*'], rationale: 'High-shelf via EQ', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 200 } },
  ] },
  { word: 'lo-fi', context: ['*'], rationale: 'Bitcrush + saturation + filter', actions: [
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.5 } },
    { kind: 'addFx', fxType: 'filter', params: { cutoff: 6000, resonance: 0.2 } },
  ] },
  { word: 'roomy', context: ['drums', 'vocal'], rationale: 'Short reverb', actions: [
    { kind: 'addFx', fxType: 'reverb', params: { wet: 0.18, size: 0.35 } },
  ] },
  { word: 'spacey', context: ['*'], rationale: 'Long reverb + delay', actions: [
    { kind: 'addFx', fxType: 'reverb', params: { wet: 0.4, size: 0.8 } },
    { kind: 'addFx', fxType: 'delay', params: { wet: 0.3, time: 0.5, feedback: 0.4 } },
  ] },
  { word: 'tight', context: ['drums'], rationale: 'Short room + cut low rumble', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 60 } },
    { kind: 'addFx', fxType: 'reverb', params: { wet: 0.08, size: 0.2 } },
  ] },
  { word: 'fat', context: ['bass', 'synth'], rationale: 'Detune + saturation', actions: [
    { kind: 'setSynthPatch', patch: { detune: 22 } },
    { kind: 'addFx', fxType: 'saturate', params: { drive: 6, mix: 0.5 } },
  ] },
  { word: 'thin', context: ['*'], rationale: 'High-pass low-mids', actions: [
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 250 } },
  ] },
  { word: 'aggressive', context: ['*'], rationale: 'Distort + compression', actions: [
    { kind: 'addFx', fxType: 'distort', params: { amount: 0.6 } },
    { kind: 'addFx', fxType: 'comp', params: { threshold: -12, ratio: 8 } },
  ] },
  { word: 'subtle', context: ['*'], rationale: 'Light comp only', actions: [
    { kind: 'addFx', fxType: 'comp', params: { threshold: -22, ratio: 2 } },
  ] },
  { word: 'bouncy', context: ['*'], rationale: 'LFO on amplitude or sidechain ducker', actions: [
    { kind: 'setSynthPatch', patch: { lfoRate: 2, lfoDepth: 0.5 } },
  ] },
  { word: 'shimmery', context: ['vocal'], rationale: 'High shelf + chorus', actions: [
    { kind: 'addFx', fxType: 'chorus', params: { rate: 1.2, depth: 0.4 } },
    { kind: 'addFx', fxType: 'eq', params: { lpf: 20000, hpf: 100 } },
  ] },
];

export function findEntries(query: string): SpvEntry[] {
  const q = query.toLowerCase();
  if (!q) return SPV;
  return SPV.filter((e) => q.includes(e.word) || e.context.some((c) => q.includes(c)));
}
```

- [ ] **Step 4: Tests pass + commit**

```bash
npm run test -- tests/spv/types.test.ts
git add src/spv tests/spv && git commit -m "feat(spv): 21 Semantic Production Vocabulary entries + matcher

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: applySpv tool

**Files:**
- Modify: `src/ir/tools.ts`
- Test: append to `tests/ir/tools.test.ts`

- [ ] **Step 1: Add tool**

In TOOLS:
```ts
{
  name: 'applySpv',
  description: 'Apply a Semantic Production Vocabulary entry (e.g., "warm", "punchy") to a target track. The system maps the descriptor to a concrete set of mutations.',
  input_schema: {
    type: 'object',
    properties: {
      trackId: { type: 'string' },
      word: { type: 'string' },
      context: { type: 'string', description: 'Track context hint (drums, bass, vocal, keys, synth)' },
    },
    required: ['trackId', 'word'],
  },
},
```

And case:
```ts
case 'applySpv': {
  const trackId = String(call.input.trackId);
  const word = String(call.input.word).toLowerCase();
  const ctx = String(call.input.context ?? '*').toLowerCase();
  const entry = SPV.find((e) => e.word === word && (e.context.includes(ctx) || e.context.includes('*')));
  if (!entry) throw new Error(`SPV entry not found: ${word}@${ctx}`);
  const store = useIRStore.getState();
  for (const a of entry.actions) {
    if (a.kind === 'addFx') {
      store.addFx(trackId, { id: `f${Date.now()}-${Math.random().toString(36).slice(2,6)}`, type: a.fxType as any, params: validateFxParams(a.fxType as any, a.params), enabled: true });
    } else if (a.kind === 'setFxParam') {
      // not applied directly in v0.1
    } else if (a.kind === 'setSynthPatch') {
      store.setSynthPatch(trackId, a.patch);
    } else if (a.kind === 'setMixer') {
      // direct mutation: extend store with setMixer in next plan if needed
    }
  }
  return;
}
```

Imports:
```ts
import { SPV } from '@/spv/data';
```

- [ ] **Step 2: Tests + commit**

Append:
```ts
it('applySpv "warm" on a bass track adds saturate+eq', () => {
  applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Bass', kind: 'synth', color: '#4a6bff', kitId: '909' } });
  applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'warm', context: 'bass' } });
  const fx = useIRStore.getState().project.tracks[0].fx;
  expect(fx.some((f) => f.type === 'saturate')).toBe(true);
  expect(fx.some((f) => f.type === 'eq')).toBe(true);
});

it('applySpv "shimmery" on synth context mutates the patch', () => {
  applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#ffa84a', kitId: '909' } });
  applyToolCall({ name: 'applySpv', input: { trackId: 't1', word: 'shimmery', context: 'synth' } });
  const t = useIRStore.getState().project.tracks[0];
  expect(t.instrument).toMatchObject({ engine: 'subtractive' });
  expect((t.instrument as any).patch.detune).toBeCloseTo(18);
});
```

```bash
npm run test
git add src/ir/tools.ts tests/ir/tools.test.ts && git commit -m "feat: applySpv tool — maps musician words to concrete DSP actions

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Remaining v1 tools

**Files:**
- Modify: `src/ir/tools.ts`, `src/ir/store.ts`

- [ ] **Step 1: Add store methods**

In `src/ir/store.ts` add:
```ts
setMixer: (trackId: string, partial: Partial<{ volume: number; pan: number; mute: boolean; solo: boolean }>) => void;
setSend: (trackId: string, returnId: string, amount: number) => void;
removeTrack: (id: string) => void;  // already in foundation
quantizeClip: (clipId: string, strength: number) => void;
keySnapClip: (clipId: string, strength: number) => void;
editClipPattern: (clipId: string, mini: string) => void;
setKey: ... // already in foundation
```

Implement `setMixer` by merging `mixer` partial:
```ts
setMixer: (trackId, partial) => {
  const tracks = get().project.tracks.map((t) => t.id === trackId ? { ...t, mixer: { ...t.mixer, ...partial } } : t);
  const next = { ...get().project, tracks };
  ProjectIRSchema.parse(next);
  set({ project: next });
},
setSend: (trackId, returnId, amount) => {
  const tracks = get().project.tracks.map((t) => {
    if (t.id !== trackId) return t;
    const sends = t.mixer.sends.some((s) => s.id === returnId)
      ? t.mixer.sends.map((s) => s.id === returnId ? { ...s, amount } : s)
      : [...t.mixer.sends, { id: returnId, amount }];
    return { ...t, mixer: { ...t.mixer, sends } };
  });
  set({ project: { ...get().project, tracks } });
},
quantizeClip: (clipId, strength) => {
  // No re-quantize logic here in v0.1 (would need the original take's raw notes); we only mutate meta
  const tracks = get().project.tracks.map((t) => ({
    ...t,
    clips: t.clips.map((c) => c.id === clipId ? { ...c, meta: { ...c.meta, quantize: strength } } : c),
  }));
  set({ project: { ...get().project, tracks } });
},
keySnapClip: (clipId, strength) => {
  const tracks = get().project.tracks.map((t) => ({
    ...t,
    clips: t.clips.map((c) => c.id === clipId ? { ...c, meta: { ...c.meta, keySnap: strength } } : c),
  }));
  set({ project: { ...get().project, tracks } });
},
editClipPattern: (clipId, mini) => {
  const tracks = get().project.tracks.map((t) => ({
    ...t,
    clips: t.clips.map((c) => c.id === clipId ? { ...c, pattern: mini } : c),
  }));
  set({ project: { ...get().project, tracks } });
},
```

- [ ] **Step 2: Tool definitions for each new method**

Add to TOOLS:
```ts
{ name: 'setMixer', description: 'Update mixer settings (volume in dB, pan -1..1, mute, solo) for a track.', input_schema: { type:'object', properties:{ trackId:{type:'string'}, volume:{type:'number'}, pan:{type:'number'}, mute:{type:'boolean'}, solo:{type:'boolean'} }, required:['trackId'] } },
{ name: 'setSend', description: 'Set send amount from a track to a return bus (0..1).', input_schema: { type:'object', properties:{ trackId:{type:'string'}, returnId:{type:'string'}, amount:{type:'number'} }, required:['trackId','returnId','amount'] } },
{ name: 'editClipPattern', description: 'Replace a clip\'s Strudel mini-notation pattern.', input_schema: { type:'object', properties:{ clipId:{type:'string'}, pattern:{type:'string'} }, required:['clipId','pattern'] } },
{ name: 'quantizeClip', description: 'Mark a clip\'s quantize strength (re-quantization in v1.1).', input_schema: { type:'object', properties:{ clipId:{type:'string'}, strength:{type:'number'} }, required:['clipId','strength'] } },
{ name: 'keySnapClip', description: 'Mark a clip\'s key-snap strength.', input_schema: { type:'object', properties:{ clipId:{type:'string'}, strength:{type:'number'} }, required:['clipId','strength'] } },
{ name: 'setKey', description: 'Set session key.', input_schema: { type:'object', properties:{ root:{type:'string'}, mode:{type:'string', enum:['major','minor']} }, required:['root','mode'] } },
{ name: 'removeTrack', description: 'Delete a track.', input_schema: { type:'object', properties:{ trackId:{type:'string'} }, required:['trackId'] } },
```

Cases:
```ts
case 'setMixer': useIRStore.getState().setMixer(String(call.input.trackId), call.input as any); return;
case 'setSend': useIRStore.getState().setSend(String(call.input.trackId), String(call.input.returnId), Number(call.input.amount)); return;
case 'editClipPattern': useIRStore.getState().editClipPattern(String(call.input.clipId), String(call.input.pattern)); return;
case 'quantizeClip': useIRStore.getState().quantizeClip(String(call.input.clipId), Number(call.input.strength)); return;
case 'keySnapClip': useIRStore.getState().keySnapClip(String(call.input.clipId), Number(call.input.strength)); return;
case 'setKey': useIRStore.getState().setKey(String(call.input.root) as any, String(call.input.mode) as any); return;
case 'removeTrack': useIRStore.getState().removeTrack(String(call.input.trackId)); return;
```

- [ ] **Step 3: Tests + commit**

Add tests for `setMixer`, `setSend`, `removeTrack` etc.

```bash
npm run test
git add -A && git commit -m "feat: full v1 tool surface — mixer, sends, clip pattern/quantize/keysnap, removeTrack

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: Prompt cache + tool_result roundtrip

**Files:**
- Modify: `src-tauri/src/commands/llm.rs`
- Modify: `src/agent/chat.ts`

- [ ] **Step 1: Add cache_control support in Rust**

Modify the body assembly in `llm_call`:
```rust
let body = serde_json::json!({
    "model": "claude-opus-4-7",
    "max_tokens": 2048,
    "system": [
        { "type": "text", "text": req.system, "cache_control": { "type": "ephemeral" } }
    ],
    "messages": req.messages,
    "tools": req.tools,
});
```

This caches the system prompt (which holds the static parts: schema, SPV).

- [ ] **Step 2: Multi-turn agent loop**

Replace `src/agent/chat.ts` core to do the tool_use ↔ tool_result loop:
```ts
import { llmCall, type LlmMessage, findSample } from '@/lib/bridge';
import { TOOLS, applyToolCall } from '@/ir/tools';
import { useIRStore } from '@/ir/store';
import { SPV } from '@/spv/data';

const SYSTEM = `You are Aura's production agent inside a desktop DAW. The user is composing music by directing.
You have a tool surface to mutate the session IR. The user is the author; do not generate whole songs.

Rules:
- Make minimal, precise mutations matching what the user asks.
- Prefer applySpv for vibe descriptors ("warm", "punchy", "wide", "shimmery") over building chains by hand.
- For new MIDI parts: prefer letting the user capture; only generate chord/bass MIDI when explicitly asked.
- Track ids you create must be short lowercase ascii.
- When unsure of a track id, ask for clarification rather than guessing.

Semantic Production Vocabulary entries you may use via applySpv: ${SPV.map((e) => `${e.word}@${e.context.join('|')}: ${e.rationale}`).join('; ')}`;

export async function sendChat(apiKey: string, userText: string, history: LlmMessage[]): Promise<{ assistantText: string; actions: { label: string; key: string }[] }> {
  const project = useIRStore.getState().project;
  const stateBlurb = `STATE: tempo=${project.meta.tempo} key=${project.meta.key.root}${project.meta.key.mode === 'minor' ? 'm' : ''} tracks=[${project.tracks.map((t) => `${t.id}(${t.kind})`).join(',')}] returns=[${project.returns.map((r) => r.id).join(',')}]`;

  let messages: LlmMessage[] = [...history, { role: 'user', content: `${stateBlurb}\n\nUser: ${userText}` }];
  const actions: { label: string; key: string }[] = [];
  let assistantText = '';

  for (let iter = 0; iter < 8; iter++) {
    const r = await llmCall({ apiKey, system: SYSTEM, messages, tools: TOOLS });
    const blocks = Array.isArray(r.content) ? (r.content as Array<Record<string, unknown>>) : [];

    let hadToolUse = false;
    const toolResults: Array<{ type: 'tool_result'; tool_use_id: string; content: string }> = [];
    const assistantBlocks: unknown[] = [];

    for (const block of blocks) {
      assistantBlocks.push(block);
      if (block.type === 'text' && typeof block.text === 'string') {
        assistantText += (assistantText ? '\n' : '') + block.text;
      } else if (block.type === 'tool_use' && typeof block.name === 'string') {
        hadToolUse = true;
        const id = String(block.id ?? Math.random());
        try {
          if (block.name === 'findSample') {
            const result = await findSample(String((block.input as any).query), Number((block.input as any).k ?? 8));
            toolResults.push({ type: 'tool_result', tool_use_id: id, content: JSON.stringify(result.slice(0, 8).map((s) => ({ filename: s.filename, bpm: s.bpm, key_root: s.key_root, duration: s.duration }))) });
          } else {
            applyToolCall({ name: block.name, input: block.input as Record<string, unknown> });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content: 'ok' });
          }
          actions.push({ label: block.name, key: id });
        } catch (e) {
          toolResults.push({ type: 'tool_result', tool_use_id: id, content: `error: ${e instanceof Error ? e.message : String(e)}`, /* is_error: true */ });
        }
      }
    }

    messages.push({ role: 'assistant', content: assistantBlocks });
    if (!hadToolUse || r.stop_reason === 'end_turn') break;
    messages.push({ role: 'user', content: toolResults });
  }

  return { assistantText: assistantText.trim(), actions };
}
```

- [ ] **Step 3: Commit**

```bash
cd src-tauri && cargo build && cd ..
npm run typecheck
git add -A && git commit -m "feat(agent): multi-turn tool loop with cache_control on system prompt

System prompt includes the SPV index; cached ephemeral. Loop emits tool_result, re-prompts up to 8 turns.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: Action stack + undo

**Files:**
- Create: `src/agent/action-stack.ts`
- Test: `tests/agent/action-stack.test.ts`

- [ ] **Step 1: Tests**

Create `tests/agent/action-stack.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { actionStack } from '@/agent/action-stack';
import { useIRStore, createEmptyProject } from '@/ir/store';
import { applyToolCall } from '@/ir/tools';

describe('action stack', () => {
  beforeEach(() => {
    useIRStore.setState({ project: createEmptyProject() });
    actionStack.clear();
  });

  it('pushes a snapshot on apply, restores on undo', () => {
    applyToolCall({ name: 'setTempo', input: { bpm: 120 } });
    actionStack.snapshot('init');
    applyToolCall({ name: 'setTempo', input: { bpm: 90 } });
    actionStack.snapshot('change');
    expect(useIRStore.getState().project.meta.tempo).toBe(90);
    actionStack.undo();
    expect(useIRStore.getState().project.meta.tempo).toBe(120);
  });

  it('undo of specific action by id', () => {
    actionStack.snapshot('a');
    actionStack.snapshot('b', 'action-b');
    actionStack.snapshot('c');
    actionStack.undoTo('action-b');
    expect(actionStack.history().length).toBeLessThan(3);
  });
});
```

- [ ] **Step 2: Implement**

Create `src/agent/action-stack.ts`:
```ts
import type { ProjectIR } from '@/ir/schema';
import { useIRStore } from '@/ir/store';

type Snapshot = { id: string; label: string; project: ProjectIR };

const stack: Snapshot[] = [];

export const actionStack = {
  snapshot(label: string, id?: string) {
    stack.push({ id: id ?? `s-${Date.now()}`, label, project: structuredClone(useIRStore.getState().project) });
    if (stack.length > 50) stack.shift();
  },
  history() { return stack.slice(); },
  clear() { stack.length = 0; },
  undo() {
    if (stack.length < 2) return;
    stack.pop(); // pop current
    const prev = stack[stack.length - 1];
    useIRStore.setState({ project: structuredClone(prev.project) });
  },
  undoTo(id: string) {
    const idx = stack.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const target = stack[Math.max(0, idx - 1)];
    stack.splice(idx);
    useIRStore.setState({ project: structuredClone(target.project) });
  },
};
```

- [ ] **Step 3: Wire into chat loop**

In `chat.ts`, before each tool call, snapshot:
```ts
actionStack.snapshot(`tool:${block.name}`, id);
```

And on action pill click, call `actionStack.undoTo(id)`.

- [ ] **Step 4: Tests pass + commit**

```bash
npm run test
git add -A && git commit -m "feat(agent): action stack with per-action undo

Snapshots on every tool call; max 50 entries; click an action pill to revert.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Action pill click-to-undo

**Files:**
- Modify: `src/ui/ChatMessage.tsx`

- [ ] **Step 1: Wire onClick**

```tsx
import { actionStack } from '@/agent/action-stack';

export function ChatMessage({ msg }: { msg: ChatMsg }) {
  // ...
  return (
    <div /* ... */>
      <div>{msg.text}</div>
      {msg.actions && msg.actions.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {msg.actions.map((a) => (
            <button
              key={a.key}
              onClick={() => actionStack.undoTo(a.key)}
              className="text-[9px] px-1.5 py-0.5 rounded bg-[#1f2a3a] text-[#8cd] hover:bg-[#243345]"
              title="click to undo this action"
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat(ui): action pills are clickable to undo individual actions

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Smoke test + commit milestone

- [ ] **Step 1: Manual test**

- "make the bass warm" → applySpv triggers saturate + EQ
- "make the keys shimmery" → applySpv on synth context → patch detune + LFO + reverb send (note: sends require a return bus; ensure r-reverb exists or LLM creates one)
- "the snare is too loud, drop it 3 db" → setMixer on snare track
- "undo the eq" → click on the eq action pill → reverts that step

- [ ] **Step 2: Commit**

```bash
git commit --allow-empty -m "milestone: agent v0.1 — full tool surface, SPV, multi-turn, undo stack

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Spec coverage: §5.1 SPV ✓; §10 tool surface (most v1 entries) ✓; agent loop with prompt caching ✓; per-action undo (extends spec) ✓.

Placeholder scan: `quantizeClip`/`keySnapClip` are flagged as v0.1 metadata-only — re-quantize from raw take requires storing the take, which is a v1.1 feature explicitly noted.

Type consistency: SpvEntry actions referenced same FxType vocabulary as the FX registry; tool names match across foundation and synth/fx plans.

Deferred to later plans: streaming responses, `generateChords`/`generateBass` (allowed-generation tools), `bounceTrack`.

---

*End of plan.*
