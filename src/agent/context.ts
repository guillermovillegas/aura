// SessionContext — per-turn musical/state derivation used by the
// compatibility mesh. Task 3 of the compatibility-mesh v1 plan.
//
// We keep the type surface small and intentionally non-extensible: a single
// active session per app run, mutated by chat.ts before each LLM turn and
// consumed by Tasks 4/5/6 for scoring, references, and persistence.
//
// The store is module-level mutable on purpose — chat turns are serialised
// in practice (one fetch in flight at a time) and Tasks 4/5/6 need
// synchronous reads of "what is the current context right now?" without
// having to thread it through every callsite.

import type { KeyOf } from './camelot';

export type Section = 'intro' | 'build' | 'drop' | 'breakdown' | 'outro' | 'unknown';

export type ReferenceItem = {
  id: string;
  source: 'sample' | 'preset' | 'description';
  label: string;
  embedding: number[]; // 512-dim CLAP
  addedAt: number;
};

export type BreakFlags = {
  genre: boolean;
  key: boolean;
  tempo: boolean;
};

export type SessionContext = {
  bpm: number | null;
  key: KeyOf | null;
  genre: string | null; // slug from knowledge/genres/
  section: Section;
  tuning: '12-TET' | 'custom';
  references: ReferenceItem[]; // empty in v1 Task 3; populated by Task 5
  breakFlags: BreakFlags;
  projectKey: string | null; // .als path, or null if unsaved
  derivedAt: number; // ms epoch — for debugging
};

let current: SessionContext | null = null;

export function getCurrentContext(): SessionContext | null {
  return current;
}

export function setCurrentContext(ctx: SessionContext): void {
  current = ctx;
}

export function setBreakFlag(axis: keyof BreakFlags, value: boolean): void {
  if (!current) return;
  current.breakFlags[axis] = value;
}

export function clearContext(): void {
  current = null;
}

export function defaultBreakFlags(): BreakFlags {
  return { genre: false, key: false, tempo: false };
}
