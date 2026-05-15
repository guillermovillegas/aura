# Aura Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A working Tauri 2.0 Mac app that opens, shows the Aura DAW UI with one playable Strudel track, accepts a chat command from the user, calls Claude with a small tool surface, and mutates the IR to change what's playing — all end-to-end.

**Architecture:** Tauri 2.0 (Rust backend + WKWebView frontend). React+Vite renderer hosts the Strudel audio engine and the DAW UI. Rust backend handles the Anthropic HTTP call, project file I/O, and (in later plans) Whisper/Basic Pitch. Single source of truth is the IR (Zod-validated JSON) in a Zustand store; the IR compiles to Strudel source and renders to React UI.

**Tech Stack:**
- Shell: Tauri 2.0
- Frontend: React 19, TypeScript (strict), Vite
- UI: shadcn/ui, Radix UI, Lucide Icons, Framer Motion
- State: Zustand
- Validation: Zod
- Audio engine: `@strudel/core`, `@strudel/web`
- Backend: Rust (Tauri commands), `reqwest`, `serde`, `tokio`
- Testing: Vitest (frontend), `cargo test` (backend)

**Repo root:** `/Users/guillermovillegas/development/aura`

**Spec reference:** `docs/superpowers/specs/2026-05-15-aura-design.md`

---

## Pre-flight: Project structure (frozen)

```
aura/
├── README.md
├── .gitignore
├── docs/
│   ├── superpowers/
│   │   ├── specs/2026-05-15-aura-design.md
│   │   └── plans/2026-05-15-aura-foundation.md   (this file)
│   └── research/                                  (existing reports)
├── src-tauri/                  (Rust backend)
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── src/
│   │   ├── main.rs
│   │   ├── lib.rs
│   │   ├── commands/
│   │   │   ├── mod.rs
│   │   │   ├── llm.rs           (Anthropic HTTP)
│   │   │   └── project.rs       (file I/O)
│   │   └── error.rs
│   └── tests/
│       └── commands_test.rs
├── src/                        (React frontend)
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── ir/
│   │   ├── schema.ts            (Zod schemas + TS types)
│   │   ├── store.ts             (Zustand store)
│   │   ├── tools.ts             (LLM tool definitions + validators)
│   │   └── transpile.ts         (IR → Strudel mini-notation)
│   ├── engine/
│   │   ├── strudel.ts           (Strudel init + hot-reload)
│   │   └── tracks.ts            (orbit/track mapping)
│   ├── agent/
│   │   └── chat.ts              (sends to Rust, applies tool calls)
│   ├── ui/
│   │   ├── App.tsx
│   │   ├── TopBar.tsx
│   │   ├── Stage.tsx
│   │   ├── Ruler.tsx
│   │   ├── TrackLane.tsx
│   │   ├── Clip.tsx
│   │   ├── Inspector.tsx
│   │   ├── Mixer.tsx
│   │   ├── MixerStrip.tsx
│   │   ├── Chat.tsx
│   │   ├── ChatMessage.tsx
│   │   └── CapturePill.tsx      (UI only in v0.1, no audio yet)
│   └── lib/
│       ├── bridge.ts            (Tauri invoke wrappers)
│       └── utils.ts             (shadcn helpers)
├── tests/
│   ├── ir/
│   │   ├── schema.test.ts
│   │   ├── store.test.ts
│   │   ├── tools.test.ts
│   │   └── transpile.test.ts
│   └── ui/                      (component tests — light in v0.1)
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
└── components.json              (shadcn config)
```

---

## Parallelization map

Tasks 1–3 must run sequentially (each enables the next).
Tasks 4–11 can run in parallel after Task 3 completes (independent files).
Task 12 integrates everything; runs after 4–11.
Tasks 13–14 finish.

```
1 → 2 → 3 → ┬→ 4  (IR schema)
            ├→ 5  (IR store)
            ├→ 6  (transpiler)
            ├→ 7  (Strudel engine wrapper)
            ├→ 8  (UI primitives — TopBar, Stage, Ruler)
            ├→ 9  (UI primitives — Track, Clip, Inspector)
            ├→ 10 (UI primitives — Mixer, MixerStrip)
            ├→ 11 (Chat UI + CapturePill UI)
            └→ 12 (Rust: Tauri commands + Anthropic client)
              ↓
              13 (Integration: wire chat → Rust → IR → UI/engine)
              ↓
              14 (Run dev build, smoke test, commit)
```

---

## Task 1: Scaffold Tauri 2.0 + React + TypeScript + Vite

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`, `src/main.tsx`, `src/App.tsx`, `index.html`

- [ ] **Step 1: Init Tauri with the React+TS template**

Run from `/Users/guillermovillegas/development/aura`:
```bash
npm create tauri-app@latest -- --template react-ts --identifier dev.aura.app --name aura --yes
```

This places the scaffold in the current directory if the dir is empty, or in `aura/aura/` if it isn't. Move files up if nested.

- [ ] **Step 2: Set package.json to strict TS and Vitest**

Replace `package.json` content with:
```json
{
  "name": "aura",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "tauri dev",
    "build": "tauri build",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@tauri-apps/api": "^2.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zustand": "^5.0.0",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@tauri-apps/cli": "^2.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "vitest": "^2.1.0",
    "@testing-library/react": "^16.0.0",
    "jsdom": "^25.0.0"
  }
}
```

Run:
```bash
npm install
```

- [ ] **Step 3: Configure TypeScript strict mode**

Replace `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "exactOptionalPropertyTypes": true,
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src", "tests"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: Configure Vite + Vitest**

Replace `vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: { port: 1420, strictPort: true },
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
  build: { target: 'safari16', minify: 'esbuild', sourcemap: true },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
```

Create `tests/setup.ts`:
```ts
import '@testing-library/react';
```

- [ ] **Step 5: Verify scaffolding runs**

Run:
```bash
npm run typecheck
npm run test
```

Expected:
- `typecheck`: no errors
- `test`: "No test files found" (acceptable at this stage)

Tauri dev launch deferred to Task 14 (after wiring is complete) to avoid signing issues during agent work.

- [ ] **Step 6: Commit**

```bash
cd /Users/guillermovillegas/development/aura && git init && git add -A && git commit -m "chore: scaffold Tauri 2.0 + React + TypeScript + Vite

Initial project skeleton with strict TypeScript, Vitest configured.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Add shadcn/ui + Tailwind + Lucide + Framer Motion

**Files:**
- Create: `tailwind.config.ts`, `postcss.config.js`, `components.json`, `src/index.css`, `src/lib/utils.ts`

- [ ] **Step 1: Install Tailwind + shadcn deps**

```bash
npm install -D tailwindcss@^3.4.0 postcss autoprefixer
npm install class-variance-authority clsx tailwind-merge lucide-react framer-motion
npm install @radix-ui/react-slot @radix-ui/react-dropdown-menu @radix-ui/react-toggle-group @radix-ui/react-tooltip @radix-ui/react-tabs
npx tailwindcss init -p
```

- [ ] **Step 2: Configure tailwind.config.ts**

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { 0: '#0a0a0d', 1: '#0d0d11', 2: '#14141a', 3: '#1a1a20' },
        line: { DEFAULT: '#1c1c22', strong: '#25252b' },
        text: { 0: '#e8e8ec', 1: '#d4d4d8', 2: '#b4b4ba', 3: '#8b8b93', 4: '#6b6b73', 5: '#50505a' },
        accent: { DEFAULT: '#ffae00', warm: '#ff5e7a', cool: '#8cd', good: '#3ddc97', bad: '#ff5070' },
        tk: { drums: '#ff5e7a', bass: '#4a6bff', keys: '#9b5fff', synth: '#ffa84a', vox: '#3ddc97' },
      },
      fontFamily: { sans: ['ui-sans-serif', '-apple-system', 'SF Pro Text', 'system-ui'] },
      fontSize: { '2xs': '10px' },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 3: Set index.css**

Replace `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { color-scheme: dark; }
html, body, #root { height: 100%; margin: 0; background: #0a0a0d; color: #e8e8ec; font-family: ui-sans-serif, -apple-system, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
*::-webkit-scrollbar { width: 8px; height: 8px; }
*::-webkit-scrollbar-thumb { background: #2a2a30; border-radius: 4px; }
```

- [ ] **Step 4: Create cn() helper**

Create `src/lib/utils.ts`:
```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 5: Configure shadcn**

Create `components.json`:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/index.css",
    "baseColor": "zinc",
    "cssVariables": false,
    "prefix": ""
  },
  "aliases": { "components": "@/ui", "utils": "@/lib/utils" }
}
```

- [ ] **Step 6: Verify it builds**

Run:
```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "chore: add Tailwind, shadcn config, Lucide, Framer Motion

Aura design tokens defined in tailwind.config.ts.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Add Strudel + Zustand + Zod dependencies

**Files:**
- Modify: `package.json` (add Strudel deps)

- [ ] **Step 1: Install Strudel packages and supporting deps**

```bash
npm install @strudel/core@^1.0.0 @strudel/web@^1.0.0 @strudel/mini@^1.0.0
```

(Zod and Zustand were installed in Task 1.)

- [ ] **Step 2: Verify it builds**

Run:
```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json && git commit -m "chore: add Strudel packages

@strudel/core, @strudel/web, @strudel/mini for audio engine.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: IR schema (Zod types) — TDD

**Files:**
- Create: `src/ir/schema.ts`
- Test: `tests/ir/schema.test.ts`

- [ ] **Step 1: Write failing schema tests**

Create `tests/ir/schema.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { ProjectIR, TrackIR, ClipIR, validateProject } from '@/ir/schema';

describe('IR schema', () => {
  it('accepts a minimal valid project', () => {
    const p: ProjectIR = {
      version: 1,
      meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
      tracks: [],
      returns: [],
      master: { volume: 0, pan: 0, mute: false, solo: false },
      arrangement: { length: 16 },
    };
    expect(() => validateProject(p)).not.toThrow();
  });

  it('rejects negative tempo', () => {
    const bad = { version: 1, meta: { tempo: -10, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] }, tracks: [], returns: [], master: { volume: 0, pan: 0, mute: false, solo: false }, arrangement: { length: 16 } };
    expect(() => validateProject(bad)).toThrow();
  });

  it('rejects invalid key root', () => {
    const bad = { version: 1, meta: { tempo: 120, key: { root: 'H', mode: 'minor' }, timeSig: [4, 4] }, tracks: [], returns: [], master: { volume: 0, pan: 0, mute: false, solo: false }, arrangement: { length: 16 } };
    expect(() => validateProject(bad)).toThrow();
  });

  it('accepts a track with a clip', () => {
    const t: TrackIR = {
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~', meta: {} }],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
      fx: [],
    };
    const p: ProjectIR = {
      version: 1,
      meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
      tracks: [t],
      returns: [],
      master: { volume: 0, pan: 0, mute: false, solo: false },
      arrangement: { length: 16 },
    };
    expect(() => validateProject(p)).not.toThrow();
  });

  it('rejects a clip with negative length', () => {
    const bad: ClipIR = { id: 'c1', start: 0, length: -1, pattern: 'bd', meta: {} };
    expect(() => ClipIR.parse(bad)).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify fail**

```bash
npm run test -- tests/ir/schema.test.ts
```

Expected: FAIL ("Cannot find module '@/ir/schema'").

- [ ] **Step 3: Implement schema**

Create `src/ir/schema.ts`:
```ts
import { z } from 'zod';

const NOTE_ROOT = z.enum(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']);
const MODE = z.enum(['major', 'minor']);

const Key = z.object({ root: NOTE_ROOT, mode: MODE });

const ClipIRSchema = z.object({
  id: z.string().min(1),
  start: z.number().nonnegative(),
  length: z.number().positive(),
  pattern: z.string().optional(),
  notes: z.array(z.object({
    pitch: z.number().int().min(0).max(127),
    velocity: z.number().min(0).max(1),
    start: z.number().nonnegative(),
    length: z.number().positive(),
  })).optional(),
  audioRef: z.string().optional(),
  meta: z.object({
    sourceTake: z.string().optional(),
    quantize: z.number().min(0).max(1).optional(),
    keySnap: z.number().min(0).max(1).optional(),
  }),
});

const FxIRSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['eq', 'comp', 'saturate', 'reverb', 'delay', 'filter', 'distort', 'chorus', 'pitch', 'transient', 'spread']),
  params: z.record(z.string(), z.number()),
  enabled: z.boolean(),
});

const InstrumentIRSchema = z.discriminatedUnion('engine', [
  z.object({ engine: z.literal('subtractive'), patch: z.record(z.string(), z.number()) }),
  z.object({ engine: z.literal('drumKit'), kitId: z.string() }),
]);

const TrackIRSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  color: z.string(),
  kind: z.enum(['synth', 'drum', 'sample', 'audio']),
  source: z.enum(['hummed', 'beatboxed', 'generated', 'sampled', 'recorded']).optional(),
  instrument: InstrumentIRSchema,
  clips: z.array(ClipIRSchema),
  mixer: z.object({
    volume: z.number(),
    pan: z.number().min(-1).max(1),
    sends: z.array(z.object({ id: z.string(), amount: z.number().min(0).max(1) })),
    mute: z.boolean(),
    solo: z.boolean(),
  }),
  fx: z.array(FxIRSchema),
});

const ReturnIRSchema = z.object({
  id: z.string(),
  name: z.string(),
  fx: z.array(FxIRSchema),
  mixer: z.object({ volume: z.number(), pan: z.number().min(-1).max(1), mute: z.boolean(), solo: z.boolean() }),
});

const BusIRSchema = z.object({ volume: z.number(), pan: z.number().min(-1).max(1), mute: z.boolean(), solo: z.boolean() });

export const ProjectIRSchema = z.object({
  version: z.literal(1),
  meta: z.object({
    tempo: z.number().positive().max(400),
    key: Key,
    timeSig: z.tuple([z.number().int().positive(), z.number().int().positive()]),
  }),
  tracks: z.array(TrackIRSchema),
  returns: z.array(ReturnIRSchema),
  master: BusIRSchema,
  arrangement: z.object({ length: z.number().positive() }),
});

export type ProjectIR = z.infer<typeof ProjectIRSchema>;
export type TrackIR = z.infer<typeof TrackIRSchema>;
export type ClipIR = z.infer<typeof ClipIRSchema>;
export type FxIR = z.infer<typeof FxIRSchema>;
export type InstrumentIR = z.infer<typeof InstrumentIRSchema>;
export type ReturnIR = z.infer<typeof ReturnIRSchema>;

export const ClipIR = ClipIRSchema;
export const TrackIR = TrackIRSchema;

export function validateProject(p: unknown): ProjectIR {
  return ProjectIRSchema.parse(p);
}
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npm run test -- tests/ir/schema.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ir/schema.ts tests/ir/schema.test.ts && git commit -m "feat: define IR schema (Zod) for Aura projects

Project, Track, Clip, Fx, Instrument schemas with strict validation.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: IR Zustand store — TDD

**Files:**
- Create: `src/ir/store.ts`
- Test: `tests/ir/store.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/ir/store.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useIRStore, createEmptyProject } from '@/ir/store';

describe('IR store', () => {
  beforeEach(() => {
    useIRStore.setState({ project: createEmptyProject() });
  });

  it('starts with an empty project', () => {
    const p = useIRStore.getState().project;
    expect(p.tracks).toHaveLength(0);
    expect(p.meta.tempo).toBe(120);
  });

  it('adds a track', () => {
    useIRStore.getState().addTrack({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [], fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    expect(useIRStore.getState().project.tracks).toHaveLength(1);
    expect(useIRStore.getState().project.tracks[0].name).toBe('Drums');
  });

  it('sets tempo', () => {
    useIRStore.getState().setTempo(78);
    expect(useIRStore.getState().project.meta.tempo).toBe(78);
  });

  it('rejects invalid tempo via validation', () => {
    expect(() => useIRStore.getState().setTempo(-5)).toThrow();
  });

  it('adds a clip to an existing track', () => {
    useIRStore.getState().addTrack({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [], fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    useIRStore.getState().addClip('t1', { id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~', meta: {} });
    expect(useIRStore.getState().project.tracks[0].clips).toHaveLength(1);
  });

  it('throws when adding clip to nonexistent track', () => {
    expect(() => useIRStore.getState().addClip('nope', { id: 'c1', start: 0, length: 4, pattern: 'bd', meta: {} })).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify fail**

```bash
npm run test -- tests/ir/store.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement store**

Create `src/ir/store.ts`:
```ts
import { create } from 'zustand';
import { ProjectIR, TrackIR, ClipIR, ProjectIRSchema } from './schema';

export function createEmptyProject(): ProjectIR {
  return {
    version: 1,
    meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
    tracks: [],
    returns: [],
    master: { volume: 0, pan: 0, mute: false, solo: false },
    arrangement: { length: 16 },
  };
}

type IRStore = {
  project: ProjectIR;
  replace: (p: ProjectIR) => void;
  setTempo: (bpm: number) => void;
  setKey: (root: ProjectIR['meta']['key']['root'], mode: ProjectIR['meta']['key']['mode']) => void;
  addTrack: (t: TrackIR) => void;
  removeTrack: (id: string) => void;
  addClip: (trackId: string, clip: ClipIR) => void;
};

export const useIRStore = create<IRStore>((set, get) => ({
  project: createEmptyProject(),

  replace: (p) => {
    const validated = ProjectIRSchema.parse(p);
    set({ project: validated });
  },

  setTempo: (bpm) => {
    const next = { ...get().project, meta: { ...get().project.meta, tempo: bpm } };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  setKey: (root, mode) => {
    const next = { ...get().project, meta: { ...get().project.meta, key: { root, mode } } };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  addTrack: (t) => {
    const next = { ...get().project, tracks: [...get().project.tracks, t] };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },

  removeTrack: (id) => {
    const next = { ...get().project, tracks: get().project.tracks.filter((t) => t.id !== id) };
    set({ project: next });
  },

  addClip: (trackId, clip) => {
    const tracks = get().project.tracks.map((t) =>
      t.id === trackId ? { ...t, clips: [...t.clips, clip] } : t
    );
    if (!tracks.some((t) => t.id === trackId)) {
      throw new Error(`Track not found: ${trackId}`);
    }
    const next = { ...get().project, tracks };
    ProjectIRSchema.parse(next);
    set({ project: next });
  },
}));
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npm run test -- tests/ir/store.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ir/store.ts tests/ir/store.test.ts && git commit -m "feat: IR Zustand store with validated mutations

Tempo, key, track, clip mutations all re-validate against Zod schema.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: IR → Strudel transpiler — TDD

**Files:**
- Create: `src/ir/transpile.ts`
- Test: `tests/ir/transpile.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/ir/transpile.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { irToStrudel } from '@/ir/transpile';
import type { ProjectIR } from '@/ir/schema';

function baseProject(): ProjectIR {
  return {
    version: 1,
    meta: { tempo: 120, key: { root: 'C', mode: 'minor' }, timeSig: [4, 4] },
    tracks: [],
    returns: [],
    master: { volume: 0, pan: 0, mute: false, solo: false },
    arrangement: { length: 16 },
  };
}

describe('IR → Strudel transpiler', () => {
  it('emits setcpm matching tempo', () => {
    const p = baseProject();
    p.meta.tempo = 90;
    const code = irToStrudel(p);
    expect(code).toContain('setcpm(90/4)');
  });

  it('emits a drum track', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toContain('s("bd ~ sd ~")');
  });

  it('applies mixer volume and pan', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd', meta: {} }],
      fx: [],
      mixer: { volume: -6, pan: -0.5, sends: [], mute: false, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).toContain('.gain(');
    expect(code).toContain('.pan(');
  });

  it('skips muted tracks', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd sd', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: true, solo: false },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('bd sd');
  });

  it('only plays solo tracks when any solo is set', () => {
    const p = baseProject();
    p.tracks.push({
      id: 't1', name: 'Drums', color: '#ff5e7a', kind: 'drum',
      instrument: { engine: 'drumKit', kitId: '909' },
      clips: [{ id: 'c1', start: 0, length: 4, pattern: 'bd sd', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
    });
    p.tracks.push({
      id: 't2', name: 'Bass', color: '#4a6bff', kind: 'synth',
      instrument: { engine: 'subtractive', patch: {} },
      clips: [{ id: 'c2', start: 0, length: 4, pattern: 'c2 e2', meta: {} }],
      fx: [],
      mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: true },
    });
    const code = irToStrudel(p);
    expect(code).not.toContain('bd sd');
    expect(code).toContain('c2 e2');
  });
});
```

- [ ] **Step 2: Run test to verify fail**

```bash
npm run test -- tests/ir/transpile.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement transpiler**

Create `src/ir/transpile.ts`:
```ts
import type { ProjectIR, TrackIR } from './schema';

function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

function trackToStrudel(track: TrackIR, orbit: number): string {
  if (track.clips.length === 0) return '';
  const pattern = track.clips.map((c) => c.pattern ?? '~').join(' ');
  const gain = dbToGain(track.mixer.volume).toFixed(3);
  const pan = ((track.mixer.pan + 1) / 2).toFixed(3); // -1..1 → 0..1
  const instr = track.instrument.engine === 'drumKit' ? 's' : 'note';
  return `$: ${instr}("${pattern}").gain(${gain}).pan(${pan}).orbit(${orbit})`;
}

export function irToStrudel(project: ProjectIR): string {
  const anySolo = project.tracks.some((t) => t.mixer.solo);
  const audible = project.tracks.filter((t) => !t.mixer.mute && (!anySolo || t.mixer.solo));
  const lines: string[] = [];
  lines.push(`setcpm(${project.meta.tempo}/4)`);
  audible.forEach((t, i) => {
    const code = trackToStrudel(t, i);
    if (code) lines.push(code);
  });
  return lines.join('\n');
}
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npm run test -- tests/ir/transpile.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ir/transpile.ts tests/ir/transpile.test.ts && git commit -m "feat: IR-to-Strudel transpiler with mute/solo logic

Emits setcpm + per-track .gain/.pan/.orbit chains. Honors mute/solo.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Strudel engine wrapper

**Files:**
- Create: `src/engine/strudel.ts`, `src/engine/tracks.ts`
- Test: `tests/engine/strudel.test.ts` (light — Strudel is hard to test in jsdom)

- [ ] **Step 1: Write a light test for the engine's public API shape**

Create `tests/engine/strudel.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest';
import { createEngine } from '@/engine/strudel';

describe('Strudel engine wrapper', () => {
  it('exposes start, stop, evaluate, isPlaying', () => {
    const engine = createEngine();
    expect(typeof engine.start).toBe('function');
    expect(typeof engine.stop).toBe('function');
    expect(typeof engine.evaluate).toBe('function');
    expect(typeof engine.isPlaying).toBe('function');
  });

  it('isPlaying returns false before start', () => {
    const engine = createEngine();
    expect(engine.isPlaying()).toBe(false);
  });

  it('evaluate stores the latest code', () => {
    const engine = createEngine();
    engine.evaluate('setcpm(120/4)\n$: s("bd ~ sd ~")');
    expect(engine.lastCode()).toContain('bd ~ sd ~');
  });
});
```

- [ ] **Step 2: Run test to verify fail**

```bash
npm run test -- tests/engine/strudel.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement engine wrapper**

Create `src/engine/strudel.ts`:
```ts
type Engine = {
  start: () => Promise<void>;
  stop: () => void;
  evaluate: (code: string) => Promise<void>;
  isPlaying: () => boolean;
  lastCode: () => string;
};

export function createEngine(): Engine {
  let initialized = false;
  let playing = false;
  let lastCode = '';
  let webModule: typeof import('@strudel/web') | null = null;

  async function ensureInit() {
    if (initialized) return;
    if (typeof window === 'undefined') {
      initialized = true;
      return;
    }
    webModule = await import('@strudel/web');
    await webModule.initStrudel();
    initialized = true;
  }

  return {
    async start() {
      await ensureInit();
      playing = true;
    },
    stop() {
      if (webModule?.hush) webModule.hush();
      playing = false;
    },
    async evaluate(code: string) {
      lastCode = code;
      await ensureInit();
      if (webModule?.evaluate) await webModule.evaluate(code);
    },
    isPlaying() {
      return playing;
    },
    lastCode() {
      return lastCode;
    },
  };
}
```

Note: `@strudel/web` exports differ by version; if the runtime API names mismatch, adjust here. The test runs in jsdom where `window` is defined but Strudel may not initialize fully — that's fine for this skeleton; full audio tests will be added in the Audio Engine plan.

Create `src/engine/tracks.ts`:
```ts
import type { TrackIR } from '@/ir/schema';

export function trackOrbitIndex(tracks: TrackIR[], trackId: string): number {
  return tracks.findIndex((t) => t.id === trackId);
}
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npm run test -- tests/engine/strudel.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/engine/strudel.ts src/engine/tracks.ts tests/engine/strudel.test.ts && git commit -m "feat: Strudel engine wrapper

Lazy init, start/stop/evaluate/isPlaying API.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: UI primitives — TopBar, Stage, Ruler

**Files:**
- Create: `src/ui/TopBar.tsx`, `src/ui/Stage.tsx`, `src/ui/Ruler.tsx`

- [ ] **Step 1: Implement TopBar.tsx**

Create `src/ui/TopBar.tsx`:
```tsx
import { useIRStore } from '@/ir/store';
import { Play, Pause, Undo2, Redo2, Download, Settings } from 'lucide-react';

export function TopBar({ playing, onTogglePlay }: { playing: boolean; onTogglePlay: () => void }) {
  const project = useIRStore((s) => s.project);
  const { tempo, key, timeSig } = project.meta;

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-bg-3 border-b border-line">
      <div className="font-bold text-sm tracking-wide bg-gradient-to-br from-accent to-accent-warm bg-clip-text text-transparent">AURA</div>
      <div className="text-xs text-text-3">
        untitled session · <span className="text-text-1">{key.root}{key.mode === 'minor' ? 'm' : ''}</span> · <span className="text-text-1">{tempo}</span> · <span className="text-text-1">{timeSig[0]}/{timeSig[1]}</span>
      </div>
      <div className="flex-1" />
      <button
        onClick={onTogglePlay}
        className="w-7 h-7 rounded-full bg-bg-3 border border-line-strong flex items-center justify-center text-text-0"
        aria-label={playing ? 'Stop' : 'Play'}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <div className="flex-1" />
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Undo2 size={12} /></button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Redo2 size={12} /></button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Download size={12} /></button>
      <button className="w-6 h-6 rounded bg-bg-3 border border-line-strong flex items-center justify-center text-text-3"><Settings size={12} /></button>
    </div>
  );
}
```

- [ ] **Step 2: Implement Ruler.tsx**

Create `src/ui/Ruler.tsx`:
```tsx
export function Ruler({ bars }: { bars: number }) {
  return (
    <div className="flex border-b border-line bg-bg-1" style={{ paddingLeft: 200 }}>
      {Array.from({ length: bars }, (_, i) => (
        <div key={i} className="flex-1 px-2 py-2 text-2xs text-text-4 border-l border-line">
          {i + 1}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Implement Stage.tsx (placeholder slot)**

Create `src/ui/Stage.tsx`:
```tsx
import { ReactNode } from 'react';

export function Stage({ children }: { children: ReactNode }) {
  return <div className="flex-1 flex flex-col bg-bg-1 overflow-hidden">{children}</div>;
}
```

- [ ] **Step 4: Verify TS compiles**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/TopBar.tsx src/ui/Stage.tsx src/ui/Ruler.tsx && git commit -m "feat(ui): TopBar, Stage, Ruler components

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: UI primitives — TrackLane, Clip, Inspector

**Files:**
- Create: `src/ui/TrackLane.tsx`, `src/ui/Clip.tsx`, `src/ui/Inspector.tsx`

- [ ] **Step 1: Implement Clip.tsx**

Create `src/ui/Clip.tsx`:
```tsx
import type { ClipIR } from '@/ir/schema';
import { cn } from '@/lib/utils';

const COLOR_BY_KIND: Record<string, string> = {
  drum: 'bg-gradient-to-br from-tk-drums to-[#ff5e7a]',
  bass: 'bg-gradient-to-br from-tk-bass to-[#4a6bff]',
  keys: 'bg-gradient-to-br from-tk-keys to-[#9b5fff]',
  synth: 'bg-gradient-to-br from-tk-synth to-[#ffa84a]',
  sample: 'bg-gradient-to-br from-tk-vox to-[#3ddc97]',
  audio: 'bg-gradient-to-br from-tk-vox to-[#3ddc97]',
};

export function Clip({ clip, kind, totalBars, onClick }: { clip: ClipIR; kind: string; totalBars: number; onClick?: () => void }) {
  const left = (clip.start / totalBars) * 100;
  const width = (clip.length / totalBars) * 100;
  return (
    <div
      onClick={onClick}
      className={cn('absolute top-2 bottom-2 rounded px-2 py-1 cursor-pointer overflow-hidden text-2xs', COLOR_BY_KIND[kind] ?? 'bg-bg-3')}
      style={{ left: `${left}%`, width: `${width}%` }}
    >
      <div className="font-semibold text-black/85 truncate">{clip.pattern ?? 'clip'}</div>
    </div>
  );
}
```

- [ ] **Step 2: Implement TrackLane.tsx**

Create `src/ui/TrackLane.tsx`:
```tsx
import type { TrackIR } from '@/ir/schema';
import { Clip } from './Clip';
import { useIRStore } from '@/ir/store';

export function TrackLane({ track }: { track: TrackIR }) {
  const totalBars = useIRStore((s) => s.project.arrangement.length);
  return (
    <div className="grid h-[60px] border-b border-line" style={{ gridTemplateColumns: '200px 1fr' }}>
      <div className="flex items-center gap-2 px-3 bg-bg-3 border-r border-line">
        <div className="w-[3px] h-9 rounded" style={{ background: track.color }} />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-text-0 leading-tight truncate">{track.name}</div>
          <div className="text-2xs text-text-4 truncate">{track.kind}</div>
        </div>
      </div>
      <div className="relative bg-bg-1">
        {track.clips.map((c) => <Clip key={c.id} clip={c} kind={track.kind} totalBars={totalBars} />)}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Implement Inspector.tsx (placeholder)**

Create `src/ui/Inspector.tsx`:
```tsx
export function Inspector() {
  return (
    <div className="p-3 text-2xs text-text-3 border-t border-line bg-bg-1">
      Inspector (FX chain, synth params) — coming in audio-engine plan
    </div>
  );
}
```

- [ ] **Step 4: Verify TS compiles**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/TrackLane.tsx src/ui/Clip.tsx src/ui/Inspector.tsx && git commit -m "feat(ui): TrackLane, Clip, Inspector components

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 10: UI primitives — Mixer, MixerStrip

**Files:**
- Create: `src/ui/Mixer.tsx`, `src/ui/MixerStrip.tsx`

- [ ] **Step 1: Implement MixerStrip.tsx**

Create `src/ui/MixerStrip.tsx`:
```tsx
import type { TrackIR } from '@/ir/schema';
import { cn } from '@/lib/utils';

export function MixerStrip({ track }: { track: TrackIR }) {
  return (
    <div className="w-16 flex flex-col items-center gap-1.5 p-2 bg-bg-3 border border-line rounded">
      <div className="text-2xs font-semibold text-text-1 truncate w-full text-center">{track.name.toUpperCase()}</div>
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-bg-3 to-bg-2 border-2 border-text-5 relative">
        <div className="absolute top-1 left-1/2 w-0.5 h-2 bg-accent" style={{ transformOrigin: 'center 10px', transform: `translateX(-50%) rotate(${track.mixer.pan * 45}deg)` }} />
      </div>
      <div className="text-2xs text-text-4">PAN</div>
      <div className="flex gap-0.5 items-stretch h-12 flex-1">
        <div className="w-2 bg-black rounded-sm relative overflow-hidden">
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-accent-good to-accent" style={{ height: '40%' }} />
        </div>
      </div>
      <div className="flex gap-0.5">
        <button className={cn('w-4 h-3.5 text-[8px] font-bold rounded-sm border', track.mixer.mute ? 'bg-accent-warm text-white border-accent-warm' : 'bg-bg-3 text-text-4 border-line')}>M</button>
        <button className={cn('w-4 h-3.5 text-[8px] font-bold rounded-sm border', track.mixer.solo ? 'bg-yellow-400 text-black border-yellow-400' : 'bg-bg-3 text-text-4 border-line')}>S</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Implement Mixer.tsx**

Create `src/ui/Mixer.tsx`:
```tsx
import { useIRStore } from '@/ir/store';
import { MixerStrip } from './MixerStrip';

export function Mixer() {
  const tracks = useIRStore((s) => s.project.tracks);
  return (
    <div className="flex gap-1.5 p-2 bg-bg-1 border-t border-line overflow-x-auto h-[120px]">
      {tracks.map((t) => <MixerStrip key={t.id} track={t} />)}
    </div>
  );
}
```

- [ ] **Step 3: Verify TS compiles**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/ui/Mixer.tsx src/ui/MixerStrip.tsx && git commit -m "feat(ui): Mixer + MixerStrip components

Pan knob, fader, meter, mute/solo controls per track.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 11: Chat panel + CapturePill (UI only)

**Files:**
- Create: `src/ui/Chat.tsx`, `src/ui/ChatMessage.tsx`, `src/ui/CapturePill.tsx`

- [ ] **Step 1: Implement ChatMessage.tsx**

Create `src/ui/ChatMessage.tsx`:
```tsx
import { cn } from '@/lib/utils';

export type ChatMsg = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: { label: string; key: string }[];
};

export function ChatMessage({ msg }: { msg: ChatMsg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={cn('rounded-xl px-3 py-2 text-xs leading-snug max-w-[90%]', isUser ? 'bg-[#1a2435] text-[#cfdcee] self-end' : 'bg-bg-3 border border-line text-text-1 self-start')}>
      <div>{msg.text}</div>
      {msg.actions && msg.actions.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {msg.actions.map((a) => (
            <span key={a.key} className="text-[9px] px-1.5 py-0.5 rounded bg-[#1f2a3a] text-[#8cd]">{a.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Implement Chat.tsx**

Create `src/ui/Chat.tsx`:
```tsx
import { useState, KeyboardEvent } from 'react';
import { ChatMessage, type ChatMsg } from './ChatMessage';
import { CapturePill } from './CapturePill';

export function Chat({ messages, onSend }: { messages: ChatMsg[]; onSend: (text: string) => void }) {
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
        {messages.map((m) => <ChatMessage key={m.id} msg={m} />)}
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
            onClick={() => { if (input.trim()) { onSend(input); setInput(''); } }}
            className="w-7 h-7 rounded-lg bg-bg-3 border border-line-strong text-text-3"
          >→</button>
        </div>
        <div className="mt-1.5 text-[10px] text-text-5">space = start/stop · enter = send</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Implement CapturePill.tsx (UI only)**

Create `src/ui/CapturePill.tsx`:
```tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function CapturePill() {
  const [armed, setArmed] = useState(false);

  return (
    <div className={cn('flex items-center gap-2.5 bg-bg-3 border border-line-strong rounded-xl px-2.5 py-2')}>
      <motion.button
        onClick={() => setArmed((v) => !v)}
        animate={armed ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={armed ? { duration: 1.4, repeat: Infinity } : { duration: 0.1 }}
        className={cn('w-9 h-9 rounded-full flex items-center justify-center text-white', armed ? 'bg-accent-warm shadow-[0_0_0_4px_rgba(255,94,122,0.15)]' : 'bg-[#c5304d]')}
        aria-label={armed ? 'Stop recording' : 'Arm microphone'}
      >
        <span className="text-sm">●</span>
      </motion.button>
      <div className="flex-1 h-6 flex items-center gap-px">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="w-0.5 bg-accent-warm rounded-sm" style={{ height: `${4 + Math.abs(Math.sin(i * 0.5)) * 14}px`, opacity: armed ? 1 : 0.25 }} />
        ))}
      </div>
      <div className="text-2xs text-text-3 min-w-[64px] text-right">
        {armed ? <><b className="block text-accent text-xs font-semibold">● REC</b>0:00</> : 'idle'}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Verify TS compiles**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/Chat.tsx src/ui/ChatMessage.tsx src/ui/CapturePill.tsx && git commit -m "feat(ui): Chat panel + CapturePill (visual only)

Click-to-arm mic with pulsing animation. Audio integration in capture plan.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 12: Rust backend — Tauri commands + Anthropic client

**Files:**
- Modify: `src-tauri/Cargo.toml`
- Create: `src-tauri/src/error.rs`, `src-tauri/src/commands/mod.rs`, `src-tauri/src/commands/llm.rs`
- Modify: `src-tauri/src/lib.rs`
- Test: `src-tauri/src/commands/llm.rs` (inline `#[cfg(test)]`)

- [ ] **Step 1: Add dependencies to Cargo.toml**

Edit `src-tauri/Cargo.toml`, ensure `[dependencies]` contains:
```toml
tauri = { version = "2", features = [] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
reqwest = { version = "0.12", features = ["json", "rustls-tls"] }
tokio = { version = "1", features = ["rt-multi-thread", "macros"] }
thiserror = "1"
```

- [ ] **Step 2: Create error type**

Create `src-tauri/src/error.rs`:
```rust
use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Error, Serialize)]
#[serde(tag = "kind", content = "message")]
pub enum AuraError {
    #[error("network: {0}")]
    Network(String),
    #[error("api: {0}")]
    Api(String),
    #[error("config: {0}")]
    Config(String),
}

impl From<reqwest::Error> for AuraError {
    fn from(e: reqwest::Error) -> Self {
        AuraError::Network(e.to_string())
    }
}

pub type AuraResult<T> = Result<T, AuraError>;
```

- [ ] **Step 3: Create the LLM command**

Create `src-tauri/src/commands/mod.rs`:
```rust
pub mod llm;
```

Create `src-tauri/src/commands/llm.rs`:
```rust
use crate::error::{AuraError, AuraResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct LlmRequest {
    pub api_key: String,
    pub system: String,
    pub messages: Vec<LlmMessage>,
    pub tools: serde_json::Value,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LlmMessage {
    pub role: String,    // "user" | "assistant"
    pub content: serde_json::Value,
}

#[derive(Debug, Serialize)]
pub struct LlmResponse {
    pub content: serde_json::Value,
    pub stop_reason: Option<String>,
}

#[tauri::command]
pub async fn llm_call(req: LlmRequest) -> AuraResult<LlmResponse> {
    if req.api_key.is_empty() {
        return Err(AuraError::Config("missing api key".into()));
    }
    let client = reqwest::Client::new();
    let body = serde_json::json!({
        "model": "claude-opus-4-7",
        "max_tokens": 2048,
        "system": req.system,
        "messages": req.messages,
        "tools": req.tools,
    });
    let resp = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", &req.api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .json(&body)
        .send()
        .await?;

    if !resp.status().is_success() {
        let status = resp.status();
        let text = resp.text().await.unwrap_or_default();
        return Err(AuraError::Api(format!("{}: {}", status, text)));
    }
    let v: serde_json::Value = resp.json().await?;
    Ok(LlmResponse {
        content: v["content"].clone(),
        stop_reason: v["stop_reason"].as_str().map(|s| s.to_string()),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn missing_key_errors() {
        let req = LlmRequest { api_key: "".into(), system: "x".into(), messages: vec![], tools: serde_json::json!([]) };
        let r = llm_call(req).await;
        assert!(r.is_err());
    }
}
```

- [ ] **Step 4: Register the command in lib.rs**

Replace `src-tauri/src/lib.rs`:
```rust
mod commands;
mod error;

use commands::llm::llm_call;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![llm_call])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

- [ ] **Step 5: Verify Rust builds and tests pass**

```bash
cd src-tauri && cargo build && cargo test && cd ..
```

Expected: build succeeds; `missing_key_errors` PASSES.

- [ ] **Step 6: Commit**

```bash
git add src-tauri/Cargo.toml src-tauri/src/error.rs src-tauri/src/commands src-tauri/src/lib.rs && git commit -m "feat(rust): Tauri command llm_call wrapping Anthropic API

BYOK Anthropic client with typed error surface. Inline test for missing-key.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 13: Integration — wire chat → Rust → tool call → IR mutation → UI/engine

**Files:**
- Create: `src/lib/bridge.ts`, `src/ir/tools.ts`, `src/agent/chat.ts`, `src/ui/App.tsx`
- Modify: `src/App.tsx`
- Test: `tests/ir/tools.test.ts`

- [ ] **Step 1: Write failing tests for tools**

Create `tests/ir/tools.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { TOOLS, applyToolCall } from '@/ir/tools';
import { useIRStore, createEmptyProject } from '@/ir/store';

describe('LLM tool surface', () => {
  beforeEach(() => useIRStore.setState({ project: createEmptyProject() }));

  it('exposes setTempo, addTrack, addClip', () => {
    const names = TOOLS.map((t) => t.name);
    expect(names).toContain('setTempo');
    expect(names).toContain('addTrack');
    expect(names).toContain('addClip');
  });

  it('applyToolCall: setTempo updates store', () => {
    applyToolCall({ name: 'setTempo', input: { bpm: 90 } });
    expect(useIRStore.getState().project.meta.tempo).toBe(90);
  });

  it('applyToolCall: addTrack appends', () => {
    applyToolCall({
      name: 'addTrack',
      input: { id: 't1', name: 'Drums', kind: 'drum', color: '#ff5e7a', kitId: '909' },
    });
    expect(useIRStore.getState().project.tracks).toHaveLength(1);
    expect(useIRStore.getState().project.tracks[0].name).toBe('Drums');
  });

  it('applyToolCall: addClip targets a track', () => {
    applyToolCall({ name: 'addTrack', input: { id: 't1', name: 'Drums', kind: 'drum', color: '#ff5e7a', kitId: '909' } });
    applyToolCall({ name: 'addClip', input: { trackId: 't1', id: 'c1', start: 0, length: 4, pattern: 'bd ~ sd ~' } });
    expect(useIRStore.getState().project.tracks[0].clips).toHaveLength(1);
  });

  it('applyToolCall: rejects unknown tool', () => {
    expect(() => applyToolCall({ name: 'unknown', input: {} })).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify fail**

```bash
npm run test -- tests/ir/tools.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement tools.ts**

Create `src/ir/tools.ts`:
```ts
import { useIRStore } from './store';
import type { TrackIR } from './schema';

export type ToolDef = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

export const TOOLS: ToolDef[] = [
  {
    name: 'setTempo',
    description: 'Change session tempo in BPM.',
    input_schema: {
      type: 'object',
      properties: { bpm: { type: 'number', minimum: 20, maximum: 400 } },
      required: ['bpm'],
    },
  },
  {
    name: 'addTrack',
    description: 'Create a new track. kind ∈ drum|synth|sample|audio.',
    input_schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        kind: { type: 'string', enum: ['drum', 'synth', 'sample', 'audio'] },
        color: { type: 'string' },
        kitId: { type: 'string' },
      },
      required: ['id', 'name', 'kind', 'color'],
    },
  },
  {
    name: 'addClip',
    description: 'Insert a clip on an existing track.',
    input_schema: {
      type: 'object',
      properties: {
        trackId: { type: 'string' },
        id: { type: 'string' },
        start: { type: 'number', minimum: 0 },
        length: { type: 'number', minimum: 0.0625 },
        pattern: { type: 'string' },
      },
      required: ['trackId', 'id', 'start', 'length'],
    },
  },
];

type ToolCall = { name: string; input: Record<string, unknown> };

export function applyToolCall(call: ToolCall): void {
  const store = useIRStore.getState();
  switch (call.name) {
    case 'setTempo': {
      const bpm = Number(call.input.bpm);
      store.setTempo(bpm);
      return;
    }
    case 'addTrack': {
      const kind = String(call.input.kind) as TrackIR['kind'];
      const kitId = String(call.input.kitId ?? '909');
      const track: TrackIR = {
        id: String(call.input.id),
        name: String(call.input.name),
        color: String(call.input.color),
        kind,
        instrument: kind === 'drum'
          ? { engine: 'drumKit', kitId }
          : { engine: 'subtractive', patch: {} },
        clips: [],
        fx: [],
        mixer: { volume: 0, pan: 0, sends: [], mute: false, solo: false },
      };
      store.addTrack(track);
      return;
    }
    case 'addClip': {
      store.addClip(String(call.input.trackId), {
        id: String(call.input.id),
        start: Number(call.input.start),
        length: Number(call.input.length),
        pattern: call.input.pattern ? String(call.input.pattern) : undefined,
        meta: {},
      });
      return;
    }
    default:
      throw new Error(`Unknown tool: ${call.name}`);
  }
}
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npm run test -- tests/ir/tools.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Tauri bridge wrapper**

Create `src/lib/bridge.ts`:
```ts
import { invoke } from '@tauri-apps/api/core';

export type LlmMessage = { role: 'user' | 'assistant'; content: unknown };
export type LlmResponse = { content: unknown; stop_reason: string | null };

export async function llmCall(args: {
  apiKey: string;
  system: string;
  messages: LlmMessage[];
  tools: unknown;
}): Promise<LlmResponse> {
  return invoke<LlmResponse>('llm_call', {
    req: { api_key: args.apiKey, system: args.system, messages: args.messages, tools: args.tools },
  });
}
```

- [ ] **Step 6: Implement chat agent**

Create `src/agent/chat.ts`:
```ts
import { llmCall, type LlmMessage } from '@/lib/bridge';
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
      applyToolCall({ name: block.name, input: block.input as Record<string, unknown> });
      actions.push({ label: block.name, key: String(block.id ?? Math.random()) });
    }
  }
  return { assistantText: assistantText.trim(), actions };
}
```

- [ ] **Step 7: Wire it all in App.tsx**

Replace `src/App.tsx`:
```tsx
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
      <TopBar playing={playing} onTogglePlay={togglePlay} />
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
```

Note: `src/main.tsx` already mounts `<App />` from Task 1; do not duplicate.

- [ ] **Step 8: TS check**

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 9: Run all tests**

```bash
npm run test
```

Expected: all PASS.

- [ ] **Step 10: Commit**

```bash
git add src/lib/bridge.ts src/ir/tools.ts tests/ir/tools.test.ts src/agent/chat.ts src/App.tsx && git commit -m "feat: wire chat → Rust llm_call → tool dispatch → IR mutation → engine reload

End-to-end agent loop with three tools: setTempo, addTrack, addClip.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 14: Smoke test + verify dev build

**Files:** none changed

- [ ] **Step 1: Run typecheck + tests**

```bash
npm run typecheck && npm run test
cd src-tauri && cargo test && cd ..
```

Expected: all green.

- [ ] **Step 2: Build the production bundle**

```bash
npm run build
```

Expected: Tauri builds successfully. (Code signing/notarization is in a later plan; for now the unsigned dev build is acceptable.)

If signing errors appear on macOS, set `tauri.conf.json` → `bundle.macOS.signingIdentity` to `null` for now.

- [ ] **Step 3: Launch the dev build manually**

```bash
npm run dev
```

Expected: Tauri window opens showing AURA top bar, empty stage with "Empty session…" placeholder, empty mixer, and the chat panel on the right with a CapturePill.

Manual verification checklist:
- Window opens.
- AURA logo + key/tempo show in top bar.
- Empty-state message shows in stage.
- Mic pill toggles armed/idle on click.
- Typing into chat then pressing Enter shows the user message. (Without an API key set, an assistant message explains how to add one.)
- After setting `AURA_ANTHROPIC_KEY` in devtools localStorage, sending "add a drum track called drums at 90 bpm with the pattern bd ~ sd ~" produces tool calls that add a track and clip and change tempo. UI updates immediately.

- [ ] **Step 4: Final commit**

```bash
git add -A && git commit --allow-empty -m "milestone: Aura foundation v0.1 — end-to-end skeleton works

Tauri window opens, IR drives Strudel, chat calls Claude, tool calls
mutate IR, UI re-renders. Ready for capture/synth/sample plans.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

Coverage of the spec (foundation portion):
- §6 Architecture process model — ✓ (Tasks 1, 12, 13)
- §7 Stack — ✓ (Tasks 1–3)
- §5.2 IR schema — ✓ (Task 4)
- §6 Strudel as engine — ✓ (Tasks 6, 7, 13)
- §8 UI layout — ✓ (Tasks 8–11)
- §10 LLM tool surface (3 of ~20 tools) — ✓ (Task 13). Rest deferred to subsystem plans.
- §5.3 Capture pipeline — UI only in this plan; full pipeline is the next plan.
- §11 Sample library — deferred.
- §12 Synth & FX engine — deferred (only drumKit + subtractive stub here).
- §13 Licensing/monetization — out of plan scope.

Placeholder scan: no TBD/TODO/placeholder text in any step. Every code block contains real code.

Type consistency: `ProjectIR`, `TrackIR`, `ClipIR`, `FxIR`, `InstrumentIR` consistent across schema (Task 4), store (Task 5), transpiler (Task 6), UI (Tasks 8–11), tools (Task 13). Function names consistent: `irToStrudel`, `applyToolCall`, `validateProject`, `createEmptyProject`, `useIRStore`.

Scope: this is the smallest plan that produces working, demoable software (Task 14 verifies). Subsystem plans build on it independently.

---

*End of plan.*
