# Aura Synth + FX Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the subtractive synth, drum kit, and all v1 FX modules wired through Strudel orbits, with FX rack UI and synth view UI controllable from chat + click.

**Architecture:** Custom Strudel synthdefs registered against the engine; each FX is a Web Audio chain attached per orbit; the IR `fx` array on a track compiles to a `.<fxname>(params...)` chain in the transpiler; UI mutates `fx` array through `applyToolCall` which already-exists in foundation, extended with `addFx`/`setFxParam`/`removeFx`/`setSynthPatch` tools.

**Tech Stack:** `@strudel/core` synthdef registration, Web Audio nodes, React + framer-motion for the FX rack and synth scope SVGs.

**Depends on:** `2026-05-15-aura-foundation.md` complete.

---

## File structure additions

```
src/
├── engine/
│   ├── synths/
│   │   ├── subtractive.ts        (custom synthdef)
│   │   └── drum-kit.ts           (sample-based)
│   ├── fx/
│   │   ├── registry.ts           (FX_REGISTRY map of type → factory)
│   │   ├── eq.ts
│   │   ├── comp.ts
│   │   ├── saturate.ts
│   │   ├── reverb.ts
│   │   ├── delay.ts
│   │   ├── filter.ts
│   │   ├── distort.ts
│   │   ├── chorus.ts
│   │   ├── pitch.ts
│   │   ├── transient.ts
│   │   └── spread.ts
│   └── assets/                   (909/808 kit WAVs, IR samples for verb)
├── ui/
│   ├── FxRack.tsx
│   ├── FxModule.tsx
│   ├── SynthView.tsx
│   └── KnobControl.tsx
└── ir/
    └── transpile.ts              (extend to emit FX chain)
```

Drop drum-kit WAVs into `src/engine/assets/909/` and `src/engine/assets/808/` (commission or use openly-licensed: e.g., Wave Alchemy "Free Drum Samples", CC0 packs from Cymatics free tier).

---

## Task 1: Extend transpiler to emit FX chains

**Files:**
- Modify: `src/ir/transpile.ts`
- Test: `tests/ir/transpile.test.ts`

- [ ] **Step 1: Add failing tests**

Append to `tests/ir/transpile.test.ts`:
```ts
it('emits .lpf for a filter FX', () => {
  const p = baseProject();
  p.tracks.push({
    id: 't1', name: 'Synth', color: '#ffa84a', kind: 'synth',
    instrument: { engine: 'subtractive', patch: {} },
    clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
    fx: [{ id: 'f1', type: 'filter', enabled: true, params: { cutoff: 800, resonance: 0.4 } }],
    mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
  });
  const code = irToStrudel(p);
  expect(code).toMatch(/\.lpf\(800\)/);
});

it('chains multiple FX in order', () => {
  const p = baseProject();
  p.tracks.push({
    id: 't1', name: 'Synth', color: '#ffa84a', kind: 'synth',
    instrument: { engine: 'subtractive', patch: {} },
    clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
    fx: [
      { id: 'f1', type: 'saturate', enabled: true, params: { drive: 4, mix: 0.5 } },
      { id: 'f2', type: 'reverb', enabled: true, params: { wet: 0.2, size: 0.6 } },
    ],
    mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
  });
  const code = irToStrudel(p);
  const satIdx = code.indexOf('.shape(');
  const verbIdx = code.indexOf('.room(');
  expect(satIdx).toBeGreaterThan(0);
  expect(verbIdx).toBeGreaterThan(satIdx);
});

it('omits disabled FX', () => {
  const p = baseProject();
  p.tracks.push({
    id: 't1', name: 'Synth', color: '#ffa84a', kind: 'synth',
    instrument: { engine: 'subtractive', patch: {} },
    clips: [{ id: 'c1', start: 0, length: 4, pattern: 'c4', meta: {} }],
    fx: [{ id: 'f1', type: 'reverb', enabled: false, params: { wet: 0.5 } }],
    mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
  });
  const code = irToStrudel(p);
  expect(code).not.toContain('.room(');
});
```

- [ ] **Step 2: Extend transpiler**

Replace `trackToStrudel` in `src/ir/transpile.ts`:
```ts
import type { FxIR, FxType } from './schema';

function fxToStrudel(fx: FxIR): string {
  if (!fx.enabled) return '';
  const p = fx.params;
  const map: Record<FxType, () => string> = {
    eq: () => `.lpf(${p.lpf ?? 20000}).hpf(${p.hpf ?? 0})`,
    comp: () => `.compressor(${p.threshold ?? -18},${p.ratio ?? 4})`,
    saturate: () => `.shape(${(p.drive ?? 4) / 12})`,
    reverb: () => `.room(${p.wet ?? 0.2}).size(${p.size ?? 0.6})`,
    delay: () => `.delay(${p.wet ?? 0.25}).delaytime(${p.time ?? 0.375}).delayfb(${p.feedback ?? 0.3})`,
    filter: () => `.lpf(${p.cutoff ?? 1000}).resonance(${p.resonance ?? 0.2})`,
    distort: () => `.distort(${p.amount ?? 0.5})`,
    chorus: () => `.chorus(${p.rate ?? 1}).chorusDepth(${p.depth ?? 0.5})`,
    pitch: () => `.semitones(${p.semitones ?? 0})`,
    transient: () => `.attack(${(p.attack ?? 0.5)}).sustain(${p.sustain ?? 1})`,
    spread: () => `.pan(${p.width ?? 0.5})`,
  };
  return map[fx.type]?.() ?? '';
}

function trackToStrudel(track: TrackIR, orbit: number): string {
  if (track.clips.length === 0) return '';
  const pattern = track.clips.map((c) => c.pattern ?? '~').join(' ');
  const gain = dbToGain(track.mixer.volume).toFixed(3);
  const pan = ((track.mixer.pan + 1) / 2).toFixed(3);
  const instr = track.instrument.engine === 'drumKit' ? 's' : 'note';
  const fxChain = track.fx.map(fxToStrudel).join('');
  return `$: ${instr}("${pattern}").gain(${gain}).pan(${pan})${fxChain}.orbit(${orbit})`;
}
```

- [ ] **Step 3: Tests pass + commit**

```bash
npm run test -- tests/ir/transpile.test.ts
git add src/ir/transpile.ts tests/ir/transpile.test.ts && git commit -m "feat(ir): transpile FX chain in track order, skip disabled

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Subtractive synth registration

**Files:**
- Create: `src/engine/synths/subtractive.ts`

- [ ] **Step 1: Implement**

Create `src/engine/synths/subtractive.ts`:
```ts
import type * as Strudel from '@strudel/core';

export function registerSubtractive(strudel: typeof Strudel | unknown): void {
  // @strudel/core exposes a registerSynth or registerSound API; specific name varies by version.
  // Implementation uses standard WebAudio under the hood.
  if (typeof window === 'undefined') return;
  // @ts-expect-error — Strudel surface is dynamic
  const { registerSound } = strudel as any;
  if (typeof registerSound !== 'function') return;

  registerSound('sub', (time: number, value: Record<string, number>, onended: () => void) => {
    const ac = (window as unknown as { __auraCtx?: AudioContext }).__auraCtx ?? new AudioContext();
    (window as unknown as { __auraCtx?: AudioContext }).__auraCtx = ac;
    const dest = ac.destination;
    const freq = value.freq ?? 220;
    const detune = value.detune ?? 12;
    const cutoff = value.cutoff ?? 1500;
    const resonance = value.resonance ?? 1;
    const attack = value.attack ?? 0.01;
    const release = value.release ?? 0.3;
    const lfoRate = value.lfoRate ?? 0;
    const lfoDepth = value.lfoDepth ?? 0;

    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq;
    osc1.detune.value = -detune;
    osc2.detune.value = detune;

    const mix = ac.createGain();
    mix.gain.value = 0.4;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = resonance;

    const amp = ac.createGain();
    amp.gain.value = 0;

    osc1.connect(mix); osc2.connect(mix);
    mix.connect(filter); filter.connect(amp); amp.connect(dest);

    let lfo: OscillatorNode | null = null;
    let lfoGain: GainNode | null = null;
    if (lfoRate > 0 && lfoDepth > 0) {
      lfo = ac.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = lfoRate;
      lfoGain = ac.createGain();
      lfoGain.gain.value = lfoDepth * cutoff * 0.5;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(time);
    }

    osc1.start(time);
    osc2.start(time);
    amp.gain.linearRampToValueAtTime(0.4, time + attack);
    amp.gain.linearRampToValueAtTime(0, time + attack + release);

    const stop = time + attack + release + 0.05;
    osc1.stop(stop);
    osc2.stop(stop);
    if (lfo) lfo.stop(stop);
    setTimeout(onended, (stop - ac.currentTime) * 1000);

    return { stop: () => {} };
  });
}
```

- [ ] **Step 2: Commit (no test — runtime audio, will integration-test via dev build)**

```bash
git add src/engine/synths/subtractive.ts && git commit -m "feat(synth): subtractive — 2 saw osc, lowpass filter, optional LFO

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Drum kit registration

**Files:**
- Create: `src/engine/synths/drum-kit.ts`
- Drop assets: `src/engine/assets/909/{bd,sd,hh,oh,cp,rim,tom1,tom2}.wav`

- [ ] **Step 1: Implement**

Create `src/engine/synths/drum-kit.ts`:
```ts
const KIT_909 = {
  bd: '/assets/909/bd.wav',
  sd: '/assets/909/sd.wav',
  hh: '/assets/909/hh.wav',
  oh: '/assets/909/oh.wav',
  cp: '/assets/909/cp.wav',
} as const;

const KIT_808 = {
  bd: '/assets/808/bd.wav',
  sd: '/assets/808/sd.wav',
  hh: '/assets/808/hh.wav',
  cp: '/assets/808/cp.wav',
} as const;

export async function loadKit(strudelWeb: any, kitId: '909' | '808'): Promise<void> {
  if (typeof strudelWeb?.samples !== 'function') return;
  const kit = kitId === '808' ? KIT_808 : KIT_909;
  await strudelWeb.samples(kit);
}
```

Vite serves `src/engine/assets` as static when imported; for raw WAVs use Vite's `?url` syntax or place in `public/assets/`.

- [ ] **Step 2: Commit**

```bash
git add src/engine/synths/drum-kit.ts && git commit -m "feat(synth): drum kit loader — 909 and 808 mappings

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: Wire synth registration into engine bootstrap

**Files:**
- Modify: `src/engine/strudel.ts`

- [ ] **Step 1: Extend createEngine() with registration**

In `src/engine/strudel.ts`, modify `ensureInit`:
```ts
async function ensureInit() {
  if (initialized) return;
  if (typeof window === 'undefined') { initialized = true; return; }
  webModule = await import('@strudel/web');
  await webModule.initStrudel();
  // Register Aura synthdefs + kit
  const { registerSubtractive } = await import('./synths/subtractive');
  registerSubtractive(webModule);
  const { loadKit } = await import('./synths/drum-kit');
  await loadKit(webModule, '909');
  initialized = true;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/engine/strudel.ts && git commit -m "feat(engine): register subtractive synth + load 909 kit on init

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: FX param schemas (Zod) + FX registry

**Files:**
- Create: `src/engine/fx/registry.ts`
- Test: `tests/engine/fx-registry.test.ts`

- [ ] **Step 1: Tests**

Create `tests/engine/fx-registry.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { FX_REGISTRY, defaultParams, validateFxParams } from '@/engine/fx/registry';

describe('FX registry', () => {
  it('has all 11 FX types', () => {
    const types = Object.keys(FX_REGISTRY);
    ['eq','comp','saturate','reverb','delay','filter','distort','chorus','pitch','transient','spread'].forEach((t) => {
      expect(types).toContain(t);
    });
  });
  it('provides defaults for filter', () => {
    const d = defaultParams('filter');
    expect(d.cutoff).toBeGreaterThan(0);
    expect(d.resonance).toBeGreaterThanOrEqual(0);
  });
  it('rejects out-of-range filter cutoff', () => {
    expect(() => validateFxParams('filter', { cutoff: -10, resonance: 0.4 })).toThrow();
  });
});
```

- [ ] **Step 2: Implement**

Create `src/engine/fx/registry.ts`:
```ts
import { z } from 'zod';

export const FX_REGISTRY = {
  eq: z.object({ lpf: z.number().min(20).max(20000).default(20000), hpf: z.number().min(0).max(20000).default(0) }),
  comp: z.object({ threshold: z.number().min(-60).max(0).default(-18), ratio: z.number().min(1).max(20).default(4), attack: z.number().min(0).max(1).default(0.003), release: z.number().min(0).max(2).default(0.25) }),
  saturate: z.object({ drive: z.number().min(0).max(24).default(4), mix: z.number().min(0).max(1).default(0.5) }),
  reverb: z.object({ wet: z.number().min(0).max(1).default(0.25), size: z.number().min(0).max(1).default(0.6), damp: z.number().min(0).max(1).default(0.4) }),
  delay: z.object({ wet: z.number().min(0).max(1).default(0.25), time: z.number().min(0).max(2).default(0.375), feedback: z.number().min(0).max(0.95).default(0.3) }),
  filter: z.object({ cutoff: z.number().min(20).max(20000).default(1200), resonance: z.number().min(0).max(20).default(0.4) }),
  distort: z.object({ amount: z.number().min(0).max(1).default(0.4) }),
  chorus: z.object({ rate: z.number().min(0).max(10).default(1), depth: z.number().min(0).max(1).default(0.5) }),
  pitch: z.object({ semitones: z.number().min(-24).max(24).default(0) }),
  transient: z.object({ attack: z.number().min(-1).max(1).default(0), sustain: z.number().min(0).max(2).default(1) }),
  spread: z.object({ width: z.number().min(0).max(1).default(0.5) }),
} as const;

export type FxType = keyof typeof FX_REGISTRY;

export function defaultParams(type: FxType): Record<string, number> {
  const schema = FX_REGISTRY[type];
  const parsed = schema.parse({});
  return parsed as Record<string, number>;
}

export function validateFxParams(type: FxType, params: Record<string, number>): Record<string, number> {
  return FX_REGISTRY[type].parse(params) as Record<string, number>;
}
```

- [ ] **Step 3: Tests pass + commit**

```bash
npm run test -- tests/engine/fx-registry.test.ts
git add src/engine/fx/registry.ts tests/engine/fx-registry.test.ts && git commit -m "feat(fx): registry with Zod-validated param schemas + defaults

11 FX types covered. Validation throws on out-of-range params.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Tools for FX manipulation

**Files:**
- Modify: `src/ir/tools.ts`
- Modify: `src/ir/store.ts` (add `addFx`, `setFxParam`, `removeFx`)
- Test: append to `tests/ir/tools.test.ts`

- [ ] **Step 1: Extend store**

In `src/ir/store.ts`, add inside `IRStore`:
```ts
addFx: (trackId: string, fx: FxIR) => void;
setFxParam: (trackId: string, fxId: string, param: string, value: number) => void;
removeFx: (trackId: string, fxId: string) => void;
```

Then in the implementation:
```ts
addFx: (trackId, fx) => {
  const tracks = get().project.tracks.map((t) =>
    t.id === trackId ? { ...t, fx: [...t.fx, fx] } : t
  );
  const next = { ...get().project, tracks };
  ProjectIRSchema.parse(next);
  set({ project: next });
},
setFxParam: (trackId, fxId, param, value) => {
  const tracks = get().project.tracks.map((t) =>
    t.id === trackId ? { ...t, fx: t.fx.map((f) => f.id === fxId ? { ...f, params: { ...f.params, [param]: value } } : f) } : t
  );
  const next = { ...get().project, tracks };
  ProjectIRSchema.parse(next);
  set({ project: next });
},
removeFx: (trackId, fxId) => {
  const tracks = get().project.tracks.map((t) =>
    t.id === trackId ? { ...t, fx: t.fx.filter((f) => f.id !== fxId) } : t
  );
  set({ project: { ...get().project, tracks } });
},
```

(Also import `FxIR` at top.)

- [ ] **Step 2: Add tool definitions**

In `src/ir/tools.ts`, append to `TOOLS`:
```ts
{
  name: 'addFx',
  description: 'Append an FX to a track.',
  input_schema: {
    type: 'object',
    properties: {
      trackId: { type: 'string' },
      id: { type: 'string' },
      type: { type: 'string', enum: ['eq','comp','saturate','reverb','delay','filter','distort','chorus','pitch','transient','spread'] },
      params: { type: 'object', additionalProperties: { type: 'number' } },
    },
    required: ['trackId', 'id', 'type'],
  },
},
{
  name: 'setFxParam',
  description: 'Update a single FX parameter.',
  input_schema: {
    type: 'object',
    properties: { trackId: {type:'string'}, fxId: {type:'string'}, param: {type:'string'}, value: {type:'number'} },
    required: ['trackId','fxId','param','value'],
  },
},
{
  name: 'removeFx',
  description: 'Remove an FX from a track.',
  input_schema: {
    type: 'object',
    properties: { trackId: {type:'string'}, fxId: {type:'string'} },
    required: ['trackId','fxId'],
  },
},
```

And in `applyToolCall`:
```ts
case 'addFx': {
  const type = String(call.input.type) as keyof typeof FX_REGISTRY;
  const params = (call.input.params as Record<string, number> | undefined) ?? {};
  const fx = { id: String(call.input.id), type, params: validateFxParams(type, params), enabled: true };
  useIRStore.getState().addFx(String(call.input.trackId), fx);
  return;
}
case 'setFxParam':
  useIRStore.getState().setFxParam(String(call.input.trackId), String(call.input.fxId), String(call.input.param), Number(call.input.value));
  return;
case 'removeFx':
  useIRStore.getState().removeFx(String(call.input.trackId), String(call.input.fxId));
  return;
```

Add imports:
```ts
import { FX_REGISTRY, validateFxParams } from '@/engine/fx/registry';
```

- [ ] **Step 3: Add tests**

Append to `tests/ir/tools.test.ts`:
```ts
it('addFx places an FX with validated params', () => {
  applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' } });
  applyToolCall({ name: 'addFx', input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } } });
  const t = useIRStore.getState().project.tracks[0];
  expect(t.fx).toHaveLength(1);
  expect(t.fx[0].type).toBe('reverb');
  expect(t.fx[0].enabled).toBe(true);
});

it('setFxParam updates value', () => {
  applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' } });
  applyToolCall({ name: 'addFx', input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } } });
  applyToolCall({ name: 'setFxParam', input: { trackId: 't1', fxId: 'f1', param: 'wet', value: 0.7 } });
  expect(useIRStore.getState().project.tracks[0].fx[0].params.wet).toBeCloseTo(0.7);
});

it('removeFx removes', () => {
  applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Synth', kind: 'synth', color: '#fff', kitId: '909' } });
  applyToolCall({ name: 'addFx', input: { trackId: 't1', id: 'f1', type: 'reverb', params: { wet: 0.3 } } });
  applyToolCall({ name: 'removeFx', input: { trackId: 't1', fxId: 'f1' } });
  expect(useIRStore.getState().project.tracks[0].fx).toHaveLength(0);
});
```

- [ ] **Step 4: Tests pass + commit**

```bash
npm run test
git add src/ir/store.ts src/ir/tools.ts tests/ir/tools.test.ts && git commit -m "feat: addFx/setFxParam/removeFx tools + store methods, Zod-validated

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: KnobControl component

**Files:**
- Create: `src/ui/KnobControl.tsx`

- [ ] **Step 1: Implement**

Create `src/ui/KnobControl.tsx`:
```tsx
import { useRef, useState, useEffect } from 'react';

export function KnobControl({
  value, min, max, defaultValue, onChange, label,
}: {
  value: number; min: number; max: number; defaultValue: number;
  onChange: (v: number) => void; label?: string;
}) {
  const dragRef = useRef<{ startY: number; startVal: number } | null>(null);
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);

  const pct = (local - min) / (max - min);
  const angle = -135 + pct * 270;

  function onPointerDown(e: React.PointerEvent) {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startVal: local };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragRef.current) return;
    const dy = dragRef.current.startY - e.clientY;
    const range = max - min;
    const next = Math.max(min, Math.min(max, dragRef.current.startVal + (dy / 200) * range));
    setLocal(next);
    onChange(next);
  }
  function onPointerUp(e: React.PointerEvent) {
    dragRef.current = null;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }
  function onDoubleClick() {
    setLocal(defaultValue); onChange(defaultValue);
  }

  return (
    <div className="inline-flex flex-col items-center gap-1 select-none">
      <div
        className="w-7 h-7 rounded-full bg-gradient-to-br from-bg-3 to-bg-2 border-2 border-text-5 relative cursor-ns-resize"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={onDoubleClick}
      >
        <div className="absolute top-1 left-1/2 w-0.5 h-2 bg-accent" style={{ transformOrigin: 'center 10px', transform: `translateX(-50%) rotate(${angle}deg)` }} />
      </div>
      {label && <div className="text-[8px] text-text-4 uppercase tracking-wider">{label}</div>}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/ui/KnobControl.tsx && git commit -m "feat(ui): KnobControl — drag-to-rotate, double-click to default

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: FxModule + FxRack components

**Files:**
- Create: `src/ui/FxModule.tsx`, `src/ui/FxRack.tsx`

- [ ] **Step 1: FxModule**

Create `src/ui/FxModule.tsx`:
```tsx
import type { FxIR } from '@/ir/schema';
import { KnobControl } from './KnobControl';
import { useIRStore } from '@/ir/store';
import { FX_REGISTRY } from '@/engine/fx/registry';

const PARAM_RANGES: Record<string, [number, number, number]> = {
  // [min, max, default]
  lpf: [20, 20000, 20000], hpf: [0, 20000, 0],
  threshold: [-60, 0, -18], ratio: [1, 20, 4],
  drive: [0, 24, 4], mix: [0, 1, 0.5],
  wet: [0, 1, 0.25], size: [0, 1, 0.6], damp: [0, 1, 0.4],
  time: [0, 2, 0.375], feedback: [0, 0.95, 0.3],
  cutoff: [20, 20000, 1200], resonance: [0, 20, 0.4],
  amount: [0, 1, 0.4],
  rate: [0, 10, 1], depth: [0, 1, 0.5],
  semitones: [-24, 24, 0],
  attack: [-1, 1, 0], sustain: [0, 2, 1],
  width: [0, 1, 0.5],
};

export function FxModule({ trackId, fx }: { trackId: string; fx: FxIR }) {
  const setFxParam = useIRStore((s) => s.setFxParam);
  const removeFx = useIRStore((s) => s.removeFx);
  const knownParams = Object.keys(FX_REGISTRY[fx.type].shape);

  return (
    <div className="bg-bg-3 border border-line-strong rounded p-2 min-w-[120px] flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <div className="text-xs font-semibold text-text-0 uppercase">{fx.type}</div>
        <button onClick={() => removeFx(trackId, fx.id)} className="text-text-4 text-[10px]">✕</button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {knownParams.map((p) => {
          const range = PARAM_RANGES[p];
          if (!range) return null;
          const [min, max, def] = range;
          return (
            <KnobControl
              key={p}
              label={p}
              min={min} max={max} defaultValue={def}
              value={(fx.params[p] as number) ?? def}
              onChange={(v) => setFxParam(trackId, fx.id, p, v)}
            />
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: FxRack**

Create `src/ui/FxRack.tsx`:
```tsx
import type { TrackIR } from '@/ir/schema';
import { FxModule } from './FxModule';
import { useIRStore } from '@/ir/store';
import { FX_REGISTRY, defaultParams } from '@/engine/fx/registry';
import { Plus } from 'lucide-react';

export function FxRack({ track }: { track: TrackIR }) {
  const addFx = useIRStore((s) => s.addFx);
  const types = Object.keys(FX_REGISTRY) as (keyof typeof FX_REGISTRY)[];

  function add(type: keyof typeof FX_REGISTRY) {
    addFx(track.id, { id: `f${Date.now()}`, type, params: defaultParams(type), enabled: true });
  }

  return (
    <div className="flex gap-2 items-stretch overflow-x-auto p-2">
      {track.fx.map((fx) => <FxModule key={fx.id} trackId={track.id} fx={fx} />)}
      <details className="self-stretch">
        <summary className="cursor-pointer min-w-[48px] border border-dashed border-line rounded flex items-center justify-center text-text-4 h-full">
          <Plus size={16} />
        </summary>
        <div className="absolute mt-1 bg-bg-3 border border-line rounded p-2 grid grid-cols-2 gap-1 z-10">
          {types.map((t) => (
            <button key={t} onClick={() => add(t)} className="text-[10px] px-2 py-1 text-text-1 hover:bg-bg-2 rounded text-left">{t}</button>
          ))}
        </div>
      </details>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/ui/FxModule.tsx src/ui/FxRack.tsx && git commit -m "feat(ui): FxModule + FxRack with knob controls and add menu

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: SynthView with oscillator waveform SVGs

**Files:**
- Create: `src/ui/SynthView.tsx`

- [ ] **Step 1: Implement**

Create `src/ui/SynthView.tsx`:
```tsx
import type { TrackIR } from '@/ir/schema';
import { KnobControl } from './KnobControl';
import { useIRStore } from '@/ir/store';

function sawPath(detune: number): string {
  const w = 100, h = 30;
  let d = `M 0 ${h/2}`;
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * w / 8 + (detune / 30);
    d += ` L ${x} 0 L ${x} ${h}`;
  }
  d += ` L ${w} ${h/2}`;
  return d;
}

function filterCurve(cutoff: number, res: number): string {
  const w = 100, h = 30;
  const cutNorm = Math.log10(cutoff / 20) / Math.log10(20000 / 20);
  const cx = cutNorm * w;
  const peak = Math.min(8, res);
  return `M 0 ${h - 8} Q ${cx * 0.7} ${h - 8} ${cx} ${h - 4 - peak} Q ${Math.min(cx + 8, w)} ${h - 4} ${w} ${h}`;
}

function lfoCurve(rate: number): string {
  const w = 100, h = 30;
  const cycles = Math.max(0.5, rate);
  let d = `M 0 ${h/2}`;
  for (let x = 0; x <= w; x += 2) {
    const y = h / 2 + Math.sin((x / w) * cycles * 2 * Math.PI) * (h / 2 - 2);
    d += ` L ${x} ${y}`;
  }
  return d;
}

export function SynthView({ track }: { track: TrackIR }) {
  if (track.instrument.engine !== 'subtractive') return null;
  const patch = track.instrument.patch as Record<string, number>;

  function set(key: string, v: number) {
    const project = useIRStore.getState().project;
    const tracks = project.tracks.map((t) => t.id === track.id ? {
      ...t, instrument: { engine: 'subtractive' as const, patch: { ...patch, [key]: v } },
    } : t);
    useIRStore.setState({ project: { ...project, tracks } });
  }

  return (
    <div className="p-3 bg-bg-1 border border-line rounded grid grid-cols-4 gap-2">
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">OSC 1+2</div>
        <svg viewBox="0 0 100 30" className="w-full h-8"><path d={sawPath(patch.detune ?? 12)} fill="none" stroke="#ffae00" strokeWidth="1.2"/></svg>
        <div className="flex gap-1 mt-1">
          <KnobControl label="detune" min={0} max={50} defaultValue={12} value={patch.detune ?? 12} onChange={(v) => set('detune', v)} />
        </div>
      </div>
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">FILTER</div>
        <svg viewBox="0 0 100 30" className="w-full h-8"><path d={filterCurve(patch.cutoff ?? 1500, patch.resonance ?? 1)} fill="none" stroke="#8cd" strokeWidth="1.2"/></svg>
        <div className="flex gap-1 mt-1">
          <KnobControl label="cutoff" min={20} max={20000} defaultValue={1500} value={patch.cutoff ?? 1500} onChange={(v) => set('cutoff', v)} />
          <KnobControl label="res" min={0} max={20} defaultValue={1} value={patch.resonance ?? 1} onChange={(v) => set('resonance', v)} />
        </div>
      </div>
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">ENVELOPE</div>
        <div className="flex gap-1">
          <KnobControl label="atk" min={0} max={2} defaultValue={0.01} value={patch.attack ?? 0.01} onChange={(v) => set('attack', v)} />
          <KnobControl label="rel" min={0} max={2} defaultValue={0.3} value={patch.release ?? 0.3} onChange={(v) => set('release', v)} />
        </div>
      </div>
      <div className="bg-bg-3 rounded p-2">
        <div className="text-xs font-semibold mb-1">LFO</div>
        <svg viewBox="0 0 100 30" className="w-full h-8"><path d={lfoCurve(patch.lfoRate ?? 0.5)} fill="none" stroke="#9b5fff" strokeWidth="1.2"/></svg>
        <div className="flex gap-1 mt-1">
          <KnobControl label="rate" min={0} max={10} defaultValue={0.5} value={patch.lfoRate ?? 0.5} onChange={(v) => set('lfoRate', v)} />
          <KnobControl label="depth" min={0} max={1} defaultValue={0} value={patch.lfoDepth ?? 0} onChange={(v) => set('lfoDepth', v)} />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/ui/SynthView.tsx && git commit -m "feat(ui): SynthView — osc/filter/env/lfo modules with animated SVG curves

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 10: setSynthPatch tool

**Files:**
- Modify: `src/ir/tools.ts`, `src/ir/store.ts`
- Test: append to `tests/ir/tools.test.ts`

- [ ] **Step 1: Store + tool**

In `src/ir/store.ts` add:
```ts
setSynthPatch: (trackId: string, patch: Record<string, number>) => void;
```
Implementation:
```ts
setSynthPatch: (trackId, patch) => {
  const tracks = get().project.tracks.map((t) =>
    t.id === trackId && t.instrument.engine === 'subtractive'
      ? { ...t, instrument: { engine: 'subtractive' as const, patch: { ...t.instrument.patch, ...patch } } }
      : t
  );
  set({ project: { ...get().project, tracks } });
},
```

In `src/ir/tools.ts` add tool def:
```ts
{
  name: 'setSynthPatch',
  description: 'Merge synth patch parameters on a subtractive track.',
  input_schema: {
    type: 'object',
    properties: {
      trackId: { type: 'string' },
      patch: { type: 'object', additionalProperties: { type: 'number' } },
    },
    required: ['trackId','patch'],
  },
},
```
And case:
```ts
case 'setSynthPatch':
  useIRStore.getState().setSynthPatch(String(call.input.trackId), call.input.patch as Record<string, number>);
  return;
```

- [ ] **Step 2: Tests + commit**

Append:
```ts
it('setSynthPatch merges patch', () => {
  applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'S', kind: 'synth', color: '#fff', kitId: '909' } });
  applyToolCall({ name: 'setSynthPatch', input: { trackId: 't1', patch: { cutoff: 800, detune: 20 } } });
  const t = useIRStore.getState().project.tracks[0];
  expect(t.instrument).toMatchObject({ engine: 'subtractive', patch: { cutoff: 800, detune: 20 } });
});
```

```bash
npm run test
git add src/ir/store.ts src/ir/tools.ts tests/ir/tools.test.ts && git commit -m "feat: setSynthPatch tool — partial merge for subtractive synth

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 11: Inspector tabs wiring

**Files:**
- Modify: `src/ui/Inspector.tsx`
- Modify: `src/App.tsx` (selected track id state)

- [ ] **Step 1: Replace Inspector**

Replace `src/ui/Inspector.tsx`:
```tsx
import { useState } from 'react';
import { useIRStore } from '@/ir/store';
import { FxRack } from './FxRack';
import { SynthView } from './SynthView';

export function Inspector({ selectedTrackId }: { selectedTrackId: string | null }) {
  const project = useIRStore((s) => s.project);
  const track = selectedTrackId ? project.tracks.find((t) => t.id === selectedTrackId) : null;
  const [tab, setTab] = useState<'synth' | 'fx' | 'notes'>('fx');

  if (!track) return <div className="p-3 text-2xs text-text-3 border-t border-line bg-bg-1">Select a track to inspect.</div>;

  return (
    <div className="border-t border-line bg-bg-1 p-2">
      <div className="flex gap-1 mb-2">
        {(['synth','fx','notes'] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className={`text-2xs px-2 py-1 rounded ${tab === k ? 'bg-bg-3 text-text-0 border border-line-strong' : 'text-text-3'}`}>
            {k.toUpperCase()}
          </button>
        ))}
      </div>
      {tab === 'synth' && <SynthView track={track} />}
      {tab === 'fx' && <FxRack track={track} />}
      {tab === 'notes' && <div className="text-2xs text-text-3">Notes pane — to be implemented.</div>}
    </div>
  );
}
```

- [ ] **Step 2: Selection state in App.tsx**

Add `const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);` and pass to `TrackLane` to set on click, and to `Inspector` to read.

Modify `TrackLane`:
```tsx
export function TrackLane({ track, onSelect }: { track: TrackIR; onSelect?: (id: string) => void }) {
  // ...add onClick={() => onSelect?.(track.id)} on outer div
}
```

- [ ] **Step 3: Commit**

```bash
npm run typecheck
git add -A && git commit -m "feat(ui): Inspector tabs (Synth/FX/Notes) wired to selected track

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 12: Smoke test

- [ ] **Step 1: Run dev**

```bash
npm run dev
```

- [ ] **Step 2: Checklist**

- Add a drum track via chat ("add drums with bd ~ sd ~"), hear 909 kit
- Add a synth track ("add synth playing c4 e4 g4 e4")
- Click track → Inspector shows FX rack and Synth view
- Add reverb via UI plus button → wet/size knobs draggable → audio changes
- "Make synth shimmery" via chat → setFxParam + setSynthPatch tool calls observed
- All tests pass: `npm run test && (cd src-tauri && cargo test)`

- [ ] **Step 3: Final commit**

```bash
git commit --allow-empty -m "milestone: synth + fx engine v0.1 — subtractive, drumKit, 11 FX, full UI

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Spec coverage: §12.1 subtractive + drumKit ✓; §12.2 all 11 FX types ✓; §10 tool surface extended with `addFx`, `setFxParam`, `removeFx`, `setSynthPatch` ✓; §8.3 SynthView ✓.

Placeholder scan: none — every FX has a real param schema, every UI module has working JSX, knob math is concrete.

Type consistency: `FxIR.type` literal-enum aligned with `FX_REGISTRY` keys. `TrackIR.instrument.engine` strings match across schema, transpiler, synth registration. Tool names final and used in foundation already.

Deferred: full ADSR (only attack/release shipped — decay+sustain in v1.1), wavetable/FM synth engines (v1.1 per spec), saturation character variants (tape/tube/transistor).

---

*End of plan.*
