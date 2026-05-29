// Compatibility-mesh scoring composer.
//
// Task 4 of the compatibility-mesh v1 plan. Composes the Tasks-1/2 primitives
// (Camelot key fit, tempo fit, genre adjacency) plus a timbre cosine (Task 5
// wires references; null here when no references) and an energy stub into a
// single weighted aggregate `scoreSampleFit()`. The scorer is pure: callers
// adapt their result rows INTO `Candidate` before calling. `rankCandidates`
// is the post-rank helper used by chat.ts.
//
// Decisions:
// - When a dimension is null, it is excluded from numerator AND denominator.
//   The weighted aggregate re-normalises over the present dimensions so a
//   missing axis is a "skip", not a 0-penalty.
// - Per-axis break flags zero out the corresponding dimension via the same
//   null mechanism — explicit user choice for fine-grained control.
// - Tuning gate: non-12-TET sessions force key dim to null; key matching
//   isn't meaningful outside 12-tone equal temperament.
// - Energy is a v1 stub at 0.5. Real RMS lands in v1.5.

import { camelotTransition, keyToCamelot, type KeyOf } from './camelot';
import { tempoFit } from './tempo-math';
import { genreFit } from './genre-graph';
import type { SessionContext } from './context';

export type Candidate = {
  id: string;
  bpm: number | null;
  key: KeyOf | null;
  tags: string[];
  embedding: number[] | null;
  source: 'local' | 'splice';
};

export type ScoreDimensions = {
  tempo: number | null;
  key: number | null;
  genre: number | null;
  timbre: number | null;
  energy: number;
};

export type ScoreResult = {
  score: number;
  dimensions: ScoreDimensions;
  reasons: string[];
  warnings: string[];
  transition: string | null;
};

const WEIGHTS = {
  tempo: 0.3,
  key: 0.25,
  genre: 0.2,
  timbre: 0.2,
  energy: 0.05,
} as const;

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) return 0;
  return dot / denom;
}

function round1(n: number): string {
  return n.toFixed(1);
}

export function scoreSampleFit(
  candidate: Candidate,
  context: SessionContext,
): ScoreResult {
  const reasons: string[] = [];
  const warnings: string[] = [];
  let transition: string | null = null;

  // tempo --------------------------------------------------------------
  let tempo: number | null;
  if (context.breakFlags.tempo) {
    tempo = null;
    warnings.push('tempo dimension disabled via break flag');
  } else if (candidate.bpm == null || context.bpm == null) {
    tempo = null;
  } else {
    const fit = tempoFit(candidate.bpm, context.bpm);
    tempo = fit.score;
    reasons.push(
      `tempo ${round1(candidate.bpm)}/${round1(context.bpm)} (${fit.relationship}, ${round1(fit.offsetPct)}%)`,
    );
  }

  // key ----------------------------------------------------------------
  let key: number | null;
  if (context.breakFlags.key) {
    key = null;
    warnings.push('key dimension disabled via break flag');
  } else if (context.tuning === 'custom') {
    key = null;
    warnings.push('non-12-TET tuning active — key matching disabled');
  } else if (candidate.key == null || context.key == null) {
    key = null;
  } else {
    const t = camelotTransition(candidate.key, context.key);
    key = t.score;
    transition = t.label;
    reasons.push(
      `Camelot ${keyToCamelot(candidate.key)}→${keyToCamelot(context.key)} (${t.label})`,
    );
  }

  // genre --------------------------------------------------------------
  let genre: number | null;
  if (context.breakFlags.genre) {
    genre = null;
    warnings.push('genre dimension disabled via break flag');
  } else if (context.genre == null) {
    genre = null;
    warnings.push('context has no genre — skipping genre fit');
  } else {
    const g = genreFit(candidate.tags, context.genre);
    genre = g.score;
    const slug = g.matchedGenre ?? 'unmatched';
    reasons.push(`genre ${slug} vs ${context.genre} (score ${g.score.toFixed(2)})`);
  }

  // timbre -------------------------------------------------------------
  let timbre: number | null;
  if (context.references.length === 0) {
    timbre = null;
  } else if (candidate.embedding == null) {
    timbre = null;
    warnings.push('candidate has no embedding — timbre skipped');
  } else {
    let bestCos = -1;
    let bestLabel = '';
    for (const ref of context.references) {
      const cos = cosineSimilarity(candidate.embedding, ref.embedding);
      if (cos > bestCos) {
        bestCos = cos;
        bestLabel = ref.label;
      }
    }
    timbre = (bestCos + 1) / 2;
    reasons.push(`timbre ${timbre.toFixed(2)} vs reference '${bestLabel}'`);
  }

  // energy (v1 stub) ---------------------------------------------------
  const energy = 0.5;

  // Honesty note: surface which dimensions actually contributed so the agent
  // doesn't present a blended number as if every axis were live. timbre is
  // only active with a pinned reference; energy is a neutral 0.5 stub. Without
  // this the agent overstates confidence ("fit 0.84" when only tempo+key ran).
  const activeDims = [
    tempo !== null ? 'tempo' : null,
    key !== null ? 'key' : null,
    genre !== null ? 'genre' : null,
    timbre !== null ? 'reference-match' : null,
  ].filter((d): d is string => d !== null);
  reasons.push(
    activeDims.length > 0
      ? `scored on ${activeDims.join(' + ')} (energy is a neutral v1 stub)`
      : 'no live dimensions — score is the neutral energy stub only',
  );

  const dimensions: ScoreDimensions = { tempo, key, genre, timbre, energy };

  const presentEntries: Array<[number, number]> = [];
  if (tempo !== null) presentEntries.push([tempo, WEIGHTS.tempo]);
  if (key !== null) presentEntries.push([key, WEIGHTS.key]);
  if (genre !== null) presentEntries.push([genre, WEIGHTS.genre]);
  if (timbre !== null) presentEntries.push([timbre, WEIGHTS.timbre]);
  // energy is never null in v1 — always contributes 0.5 * 0.05.
  presentEntries.push([energy, WEIGHTS.energy]);

  if (presentEntries.length === 0) {
    return {
      score: 0,
      dimensions,
      reasons,
      warnings: [...warnings, 'no scoreable dimensions'],
      transition,
    };
  }

  const totalWeight = presentEntries.reduce((s, [, w]) => s + w, 0);
  const weighted = presentEntries.reduce((s, [v, w]) => s + v * w, 0);
  const score = weighted / totalWeight;

  return { score, dimensions, reasons, warnings, transition };
}

/**
 * Stable sort by score desc. Modern V8 sort is stable so ties retain
 * input order.
 */
export function rankCandidates<C extends Candidate>(
  candidates: C[],
  context: SessionContext,
): Array<C & { fit: ScoreResult }> {
  const scored = candidates.map((c) => ({ ...c, fit: scoreSampleFit(c, context) }));
  scored.sort((a, b) => b.fit.score - a.fit.score);
  return scored;
}

/**
 * Tolerant parser for Splice key strings: "C minor", "G# major", "Cm".
 * Returns null when the mode is unknown ("C" alone — don't guess) or input
 * is empty.
 */
export function parseSpliceKey(s: string | null | undefined): KeyOf | null {
  if (s == null) return null;
  const trimmed = s.trim();
  if (trimmed.length === 0) return null;

  // Normalise common Unicode accidentals.
  const norm = trimmed.replace(/♯/g, '#').replace(/♭/g, 'b');

  // Long form: "C minor", "G# major", "Bb major"
  const long = /^([A-Ga-g])([#b]?)\s+(minor|major|min|maj)$/.exec(norm);
  if (long) {
    const root = normaliseRoot(long[1].toUpperCase() + long[2]);
    const modeRaw = long[3].toLowerCase();
    const mode: 'minor' | 'major' = modeRaw.startsWith('min') ? 'minor' : 'major';
    if (root == null) return null;
    return { root, mode };
  }

  // Short form: "Cm", "G#m", "C#maj", "Bbm"
  const short = /^([A-Ga-g])([#b]?)(m|M|maj|min)$/.exec(norm);
  if (short) {
    const root = normaliseRoot(short[1].toUpperCase() + short[2]);
    const tail = short[3];
    const mode: 'minor' | 'major' =
      tail === 'm' || tail === 'min' ? 'minor' : 'major';
    if (root == null) return null;
    return { root, mode };
  }

  return null;
}

const SHARP_EQUIV: Record<string, KeyOf['root']> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

function normaliseRoot(raw: string): KeyOf['root'] | null {
  if (raw in SHARP_EQUIV) return SHARP_EQUIV[raw];
  const valid: KeyOf['root'][] = [
    'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
  ];
  return (valid as string[]).includes(raw) ? (raw as KeyOf['root']) : null;
}
