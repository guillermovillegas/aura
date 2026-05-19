// Trace helpers for local agent observability.
//
// Tiny utilities the chat loop uses to build a chat_traces row: a UUID
// generator (RFC 4122 v4) and a deterministic stable hash for the
// system prompt + retrieved knowledge block.
//
// We use djb2 instead of SHA-256 because:
//   1. It's synchronous (SubtleCrypto.digest is async, which would force
//      another await in the chat loop's hot path).
//   2. We only need *stability* — the hash is a fingerprint for
//      grouping turns by prompt version, not a security-sensitive
//      digest.
//   3. djb2 over a few-KB system prompt collides at ~2^16 prompts,
//      vastly more than any user will produce locally.

export function djb2Hex(s: string): string {
  // Classic djb2: h = h * 33 + c, seeded at 5381.
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    // `<< 5` + h is equivalent to `h * 33`; xor c keeps the avalanche.
    h = ((h << 5) + h) ^ s.charCodeAt(i);
  }
  // Convert to unsigned and hex-pad to 8 chars for a stable label.
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function uuidv4(): string {
  // Prefer the platform RNG when available (Tauri / modern browsers).
  const c: Crypto | undefined =
    typeof globalThis !== 'undefined' ? (globalThis.crypto as Crypto | undefined) : undefined;
  if (c && typeof c.randomUUID === 'function') {
    return c.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (c && typeof c.getRandomValues === 'function') {
    c.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  // RFC 4122 v4: version + variant bits.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n) + '…';
}

// ---------------------------------------------------------------------------
// Compatibility-mesh tracing (Task 6 of compat-mesh v1).
//
// Each chat turn that runs at least one ranked search (findSample /
// splice_search) writes a JSON blob into chat_traces.compat_data so we
// can replay the {context, candidates, scores, reasons} downstream
// without re-running the LLM. The shape is intentionally narrow:
// embeddings are NOT inlined (too noisy); reference EMBEDDINGS get
// summarised as a count; candidate snapshots keep only the user-visible
// fields (id/source/score/dimensions/reasons/transition).
// ---------------------------------------------------------------------------

import type { SessionContext } from './context';
import type { ScoreResult } from './score';

/** Max candidates kept per search in compat_data. Caps blob size. */
export const COMPAT_CANDIDATE_CAP = 20;

export type ScoreDimensionsSnapshot = {
  tempo: number | null;
  key: number | null;
  genre: number | null;
  timbre: number | null;
  energy: number;
};

export type CompatCandidateSnapshot = {
  id: string;
  source: 'local' | 'splice';
  score: number;
  dimensions: ScoreDimensionsSnapshot;
  reasons: string[];
  transition: string | null;
};

export type CompatSearch = {
  tool: 'findSample' | 'splice_search';
  query: string;
  candidates: CompatCandidateSnapshot[];
  rankedAt: number;
};

export type CompatContextSnapshot = {
  bpm: number | null;
  key: { root: string; mode: 'major' | 'minor' } | null;
  genre: string | null;
  section: string;
  tuning: '12-TET' | 'custom';
  projectKey: string | null;
  breakFlags: { genre: boolean; key: boolean; tempo: boolean };
  referenceCount: number;
};

export type CompatTraceData = {
  contextSnapshot: CompatContextSnapshot;
  searches: CompatSearch[];
  accepted: { candidateId: string; acceptedAt: number } | null;
};

/**
 * Distill a SessionContext into the slim snapshot persisted alongside a
 * compat trace. Drops embeddings (only the reference *count* survives) and
 * the timing field used for debugging.
 */
export function buildContextSnapshot(
  context: SessionContext,
): CompatContextSnapshot {
  return {
    bpm: context.bpm,
    key: context.key ? { root: context.key.root, mode: context.key.mode } : null,
    genre: context.genre,
    section: context.section,
    tuning: context.tuning,
    projectKey: context.projectKey,
    breakFlags: {
      genre: context.breakFlags.genre,
      key: context.breakFlags.key,
      tempo: context.breakFlags.tempo,
    },
    referenceCount: context.references.length,
  };
}

/**
 * Build one CompatSearch entry from a ranked candidate list. Caller is
 * expected to have already sliced to `COMPAT_CANDIDATE_CAP`; we cap here
 * defensively too.
 */
export function buildCompatSearch(
  _context: SessionContext,
  tool: 'findSample' | 'splice_search',
  query: string,
  ranked: Array<{ id: string; source: 'local' | 'splice'; fit: ScoreResult }>,
): CompatSearch {
  const trimmed = ranked.slice(0, COMPAT_CANDIDATE_CAP);
  return {
    tool,
    query,
    candidates: trimmed.map((r) => ({
      id: r.id,
      source: r.source,
      score: r.fit.score,
      dimensions: {
        tempo: r.fit.dimensions.tempo,
        key: r.fit.dimensions.key,
        genre: r.fit.dimensions.genre,
        timbre: r.fit.dimensions.timbre,
        energy: r.fit.dimensions.energy,
      },
      reasons: r.fit.reasons,
      transition: r.fit.transition,
    })),
    rankedAt: Date.now(),
  };
}
