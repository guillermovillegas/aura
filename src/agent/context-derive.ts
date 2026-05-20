// deriveSessionContext — auto-derives the per-turn SessionContext from
// (a) the Live set via the Aura Max device (one probe write covering
// bpm/key/tuning/projectPath) and (b) the recent user chat history.
//
// Task 3 of the compatibility-mesh v1 plan. Pure inference here; the LOM
// readback lives in src/lib/bridge.ts. We accept the readback as an
// injectable dependency so tests can run without a Live set running.

// Vite/Vitest both honor `import.meta.glob`: the genre markdown corpus is
// inlined as a Record<absolutePath, rawText> at build time. Eliminates the
// browser-unsafe `node:fs` import that previously crashed module evaluation
// in the Tauri WebView (black-screen boot bug). Tests can still override the
// corpus by passing a `genres` array via DeriveDeps; the disk fallback is no
// longer needed because the corpus is bundled.
const CORPUS_FILES = import.meta.glob('/knowledge/genres/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

import { loadGenreGraph, type GenreNode } from './genre-graph';
import type { KeyOf } from './camelot';
import {
  getBreakFlags,
  type ReferenceItem,
  type Section,
  type SessionContext,
} from './context';

export type DeriveInputs = {
  recentUserMessages: string[]; // most recent first
};

// Shape returned by the readSessionState LOM probe. All fields optional so
// missing/legacy Live versions degrade gracefully.
export type SessionStateReadback = {
  bpm: number | null;
  scaleRoot: number | string | null;
  scaleMode: number | string | null;
  tuning: string | null;
  projectPath: string | null;
};

// Shape of a single track summary used for genre inference fallback #2.
export type TrackNameLite = { name: string };

// Dependency-injectable readback hooks. Default implementations import the
// bridge lazily so this module can be unit-tested without Tauri present.
export type DeriveDeps = {
  readSessionState: () => Promise<SessionStateReadback | null>;
  readTrackNames: () => Promise<TrackNameLite[]>;
  genres?: GenreNode[]; // override the corpus for tests
};

const ROOT_NAMES: KeyOf['root'][] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

function rootFromAny(v: number | string | null | undefined): KeyOf['root'] | null {
  if (v == null) return null;
  if (typeof v === 'number' && Number.isFinite(v)) {
    const i = ((Math.round(v) % 12) + 12) % 12;
    return ROOT_NAMES[i];
  }
  if (typeof v === 'string') {
    const trimmed = v.trim();
    if (trimmed === '') return null;
    // Live may return the root index as a stringified number.
    const asNum = Number(trimmed);
    if (Number.isFinite(asNum)) {
      const i = ((Math.round(asNum) % 12) + 12) % 12;
      return ROOT_NAMES[i];
    }
    // Or a literal letter like 'C#' / 'Db'. Normalise enharmonics by
    // collapsing flats to their sharp equivalents (only the obvious ones).
    const flatToSharp: Record<string, KeyOf['root']> = {
      Db: 'C#',
      Eb: 'D#',
      Gb: 'F#',
      Ab: 'G#',
      Bb: 'A#',
    };
    const candidate = trimmed.length >= 2 ? trimmed.slice(0, 2) : trimmed;
    if ((ROOT_NAMES as readonly string[]).includes(candidate)) {
      return candidate as KeyOf['root'];
    }
    if (flatToSharp[candidate]) return flatToSharp[candidate];
    const single = trimmed.charAt(0).toUpperCase();
    if ((ROOT_NAMES as readonly string[]).includes(single)) {
      return single as KeyOf['root'];
    }
    return null;
  }
  return null;
}

function modeFromAny(v: number | string | null | undefined): KeyOf['mode'] | null {
  if (v == null) return null;
  if (typeof v === 'number') return v === 0 ? 'major' : 'minor';
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (s === '' ) return null;
    if (s === 'minor' || s.startsWith('min')) return 'minor';
    if (s === 'major' || s.startsWith('maj')) return 'major';
    if (s === '0') return 'major';
    if (s === '1') return 'minor';
  }
  return null;
}

// --- Tempo-bucket cache --------------------------------------------------
//
// Pre-cached at first call: map bpm -> Set<genreSlug> derived from each
// genre's `## Tempo & feel` block. The corpus is hand-curated so we accept
// "78 BPM", "70-90 BPM", "78-95 BPM", "140 BPM half-time", and ignore
// half-time-modifier ranges (we want the grid BPM, which is what Live
// reports).

type TempoBucket = Map<number, Set<string>>;

let cachedTempoBucket: TempoBucket | null = null;
let cachedTempoBucketKey: string | null = null;

function parseTempoBlock(body: string): Array<[number, number]> {
  // Find the `## Tempo & feel` section (case-insensitive, allow various
  // dashes). Take the next 12 lines max.
  const headerMatch = body.match(/##\s*Tempo\s*&\s*feel[^\n]*\n([\s\S]*?)(\n##\s|$)/i);
  if (!headerMatch) return [];
  const section = headerMatch[1];
  const out: Array<[number, number]> = [];
  // Range, e.g. "118-124 BPM" / "118–124 BPM" / "170-176 BPM".
  const rangeRe = /\b(\d{2,3})\s*[\-–—]\s*(\d{2,3})\s*BPM\b/gi;
  let m: RegExpExecArray | null;
  while ((m = rangeRe.exec(section))) {
    const lo = Number(m[1]);
    const hi = Number(m[2]);
    if (lo > 0 && hi >= lo) out.push([lo, hi]);
  }
  // Single, e.g. "140 BPM" / "124 BPM sweet spot". Skip any single that
  // falls inside a range already captured.
  const singleRe = /\b(\d{2,3})\s*BPM\b/gi;
  while ((m = singleRe.exec(section))) {
    const v = Number(m[1]);
    if (v <= 0) continue;
    const inRange = out.some(([lo, hi]) => v >= lo && v <= hi);
    if (!inRange) out.push([v, v]);
  }
  return out;
}

function buildTempoBucket(files: Record<string, string>): TempoBucket {
  const bucket: TempoBucket = new Map();
  for (const [absPath, text] of Object.entries(files)) {
    const lastSlash = absPath.lastIndexOf('/');
    const filename = lastSlash >= 0 ? absPath.slice(lastSlash + 1) : absPath;
    if (!filename.endsWith('.md')) continue;
    const slug = filename.slice(0, -3).toLowerCase();
    const ranges = parseTempoBlock(text);
    for (const [lo, hi] of ranges) {
      for (let bpm = lo; bpm <= hi; bpm++) {
        let set = bucket.get(bpm);
        if (!set) {
          set = new Set();
          bucket.set(bpm, set);
        }
        set.add(slug);
      }
    }
  }
  return bucket;
}

export function loadTempoBucket(files?: Record<string, string>): TempoBucket {
  const corpus = files ?? CORPUS_FILES;
  const key = files ? '__custom__' : '__corpus__';
  if (cachedTempoBucket && cachedTempoBucketKey === key) return cachedTempoBucket;
  const bucket = buildTempoBucket(corpus);
  cachedTempoBucket = bucket;
  cachedTempoBucketKey = key;
  return bucket;
}

export function __resetTempoBucketCacheForTests(): void {
  cachedTempoBucket = null;
  cachedTempoBucketKey = null;
}

// --- Genre inference ------------------------------------------------------

// Build a normalised list of (genreSlug, term) pairs so we can match
// multi-word synonyms first. Terms are lowercased; multi-word terms are
// matched as whole-word substrings of the (lowercased) text.
type GenreTerm = { slug: string; term: string };

function buildGenreTerms(graph: GenreNode[]): GenreTerm[] {
  const terms: GenreTerm[] = [];
  for (const node of graph) {
    const slug = node.id;
    // Slug as a hyphenated identifier (e.g. "tech-house").
    terms.push({ slug, term: slug });
    // Slug as a space-separated phrase (e.g. "tech house").
    if (slug.includes('-')) terms.push({ slug, term: slug.replace(/-/g, ' ') });
    for (const syn of node.synonyms) {
      const s = syn.toLowerCase().trim();
      if (s) terms.push({ slug, term: s });
    }
  }
  // Longest term first so multi-word matches win over the single-token
  // suffixes contained inside them.
  terms.sort((a, b) => b.term.length - a.term.length);
  return terms;
}

// Word-boundary substring match against the haystack.
function termMatches(haystack: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Use lookarounds for boundary because "-" / spaces can flank multi-word
  // terms; \b alone doesn't handle hyphens reliably.
  const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, 'i');
  return re.test(haystack);
}

function inferGenreFromText(
  texts: string[],
  _graph: GenreNode[],
  terms: GenreTerm[],
): string | null {
  for (const raw of texts) {
    const text = (raw ?? '').toLowerCase();
    if (!text.trim()) continue;
    for (const { slug, term } of terms) {
      if (termMatches(text, term)) return slug;
    }
  }
  return null;
}

function inferGenreFromTempo(
  bpm: number,
  bucket: TempoBucket,
  recentUserMessages: string[],
  terms: GenreTerm[],
): string | null {
  const rounded = Math.round(bpm);
  const candidates = bucket.get(rounded);
  if (!candidates || candidates.size === 0) return null;
  if (candidates.size === 1) return candidates.values().next().value!;

  // Tie-break: prefer the genre with the most synonym hits across recent
  // chat history. If still tied, alphabetical.
  const haystack = recentUserMessages.join(' \n ').toLowerCase();
  let best: string | null = null;
  let bestScore = -1;
  const sorted = Array.from(candidates).sort();
  for (const slug of sorted) {
    let score = 0;
    for (const t of terms) {
      if (t.slug !== slug) continue;
      if (termMatches(haystack, t.term)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = slug;
    }
  }
  return best;
}

// --- Section inference ---------------------------------------------------

// Order matters when multiple keywords appear in one message: the most
// "section-name" keywords win over the verb-y "build". "let's build the
// drop" should resolve to 'drop' (the target section) not 'build'.
const SECTION_WORDS: Array<{ word: string; section: Section }> = [
  { word: 'breakdown', section: 'breakdown' },
  { word: 'build-up', section: 'build' },
  { word: 'buildup', section: 'build' },
  { word: 'drop', section: 'drop' },
  { word: 'intro', section: 'intro' },
  { word: 'outro', section: 'outro' },
  { word: 'build', section: 'build' },
];

function inferSection(texts: string[]): Section {
  for (const raw of texts) {
    const text = (raw ?? '').toLowerCase();
    if (!text.trim()) continue;
    for (const { word, section } of SECTION_WORDS) {
      if (termMatches(text, word)) return section;
    }
  }
  return 'unknown';
}

// --- Default no-op LOM hooks ---------------------------------------------

let warnedCustomTuning = false;

async function defaultReadSessionState(): Promise<SessionStateReadback | null> {
  try {
    const mod = await import('@/lib/bridge');
    if (typeof mod.readSessionState === 'function') {
      return await mod.readSessionState();
    }
  } catch (e) {
    console.warn('[aura] readSessionState bridge unavailable:', e);
  }
  return null;
}

async function defaultReadTrackNames(): Promise<TrackNameLite[]> {
  try {
    const mod = await import('@/ableton/tools');
    if (typeof mod.listTracks === 'function') {
      const tracks = await mod.listTracks();
      return tracks.map((t) => ({ name: t.name }));
    }
  } catch (e) {
    console.warn('[aura] listTracks unavailable for genre inference:', e);
  }
  return [];
}

// --- Main entrypoint -----------------------------------------------------

export async function deriveSessionContext(
  inputs: DeriveInputs,
  deps?: Partial<DeriveDeps>,
): Promise<SessionContext> {
  const readSessionState = deps?.readSessionState ?? defaultReadSessionState;
  const readTrackNames = deps?.readTrackNames ?? defaultReadTrackNames;
  const graph = deps?.genres ?? loadGenreGraph();
  const terms = buildGenreTerms(graph);
  const bucket = loadTempoBucket();

  // 1. Pull LOM state (bpm/key/tuning/projectPath). All failure modes
  //    degrade to nulls so the context is still returned.
  let bpm: number | null = null;
  let key: KeyOf | null = null;
  let tuning: 'custom' | '12-TET' = '12-TET';
  let projectKey: string | null = null;

  try {
    const lom = await readSessionState();
    if (lom) {
      if (typeof lom.bpm === 'number' && Number.isFinite(lom.bpm) && lom.bpm > 0) {
        bpm = lom.bpm;
      }
      const root = rootFromAny(lom.scaleRoot ?? null);
      const mode = modeFromAny(lom.scaleMode ?? null);
      if (root && mode) key = { root, mode };
      if (
        typeof lom.tuning === 'string' &&
        lom.tuning.toLowerCase() !== '12-tet' &&
        lom.tuning.toLowerCase() !== 'equal' &&
        lom.tuning.trim() !== ''
      ) {
        tuning = 'custom';
        if (!warnedCustomTuning) {
          warnedCustomTuning = true;
          console.warn(
            '[aura] non-12-TET tuning detected; key-based compatibility will be disabled.',
          );
        }
      }
      if (typeof lom.projectPath === 'string' && lom.projectPath.length > 0) {
        projectKey = lom.projectPath;
      }
    }
  } catch (e) {
    console.warn('[aura] deriveSessionContext: readSessionState failed:', e);
  }

  // 2. Genre inference ladder.
  let genre = inferGenreFromText(inputs.recentUserMessages, graph, terms);
  if (!genre) {
    try {
      const tracks = await readTrackNames();
      const names = tracks.map((t) => t.name).filter(Boolean);
      genre = inferGenreFromText(names, graph, terms);
    } catch (e) {
      console.warn('[aura] track-name genre inference failed:', e);
    }
  }
  if (!genre && bpm != null) {
    genre = inferGenreFromTempo(bpm, bucket, inputs.recentUserMessages, terms);
  }

  // 3. Section inference (best effort).
  const section = inferSection(inputs.recentUserMessages);

  // 4. Hydrate per-project references from SQLite (Task 5). An empty/null
  //    projectKey resolves to the "__unsaved__" bucket on the Rust side so
  //    callers never need to branch. Hydration is best-effort: a failed
  //    Tauri invoke yields an empty list, never breaks context derivation.
  let references: ReferenceItem[] = [];
  try {
    const mod = await import('@/lib/bridge');
    if (typeof mod.listSessionReferences === 'function') {
      const rows = await mod.listSessionReferences(projectKey ?? '__unsaved__');
      references = rows.map((r) => ({
        id: r.id,
        source: r.source,
        label: r.label,
        embedding: r.embedding,
        addedAt: r.added_at,
      }));
    }
  } catch (e) {
    console.warn('[aura] failed to hydrate references:', e);
  }

  return {
    bpm,
    key,
    genre,
    section,
    tuning,
    references,
    // Task 7: read from the module-level store so flags toggled by the
    // setBreakFlag tool in a prior turn persist into this turn.
    breakFlags: getBreakFlags(),
    projectKey,
    derivedAt: Date.now(),
  };
}
