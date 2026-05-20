// Genre adjacency graph built from the knowledge/genres/*.md corpus.
//
// Task 2 of the compatibility-mesh v1 plan. Pure-functional: reads the
// genre markdown files once, parses each file's YAML-ish frontmatter,
// and exposes `genreFit()` for the compatibility scorer (Task 4).
//
// No dependency on chat.ts and no scoring composition here — this module
// only answers "how related is candidate X to context genre Y" given the
// `related:` adjacency plus synonym/tag fallbacks.

// Vite/Vitest both honor `import.meta.glob`: the markdown corpus is
// inlined as a Record<absolutePath, rawText> at build time, eliminating
// any Node-only fs import. Works identically in the renderer and in
// vitest's jsdom environment.
const CORPUS_FILES = import.meta.glob('/knowledge/genres/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export type GenreNode = {
  id: string;
  title: string;
  tags: string[];
  synonyms: string[];
  related: string[];
};

export type GenreFitResult = {
  score: number;
  reasons: string[];
  matchedGenre: string | null;
};

// Module-level cache. Re-loaded only when an explicit `genresDir` is passed
// that differs from the last load (idempotent for the default path).
let cachedGraph: GenreNode[] | null = null;
let cachedDir: string | null = null;


/**
 * Parse a single frontmatter block's value for a key like
 * `tags: [a, b, c]` or `title: Foo`. Returns either a string list or a
 * single string. Unknown keys return [].
 *
 * The corpus uses a strict, hand-edited subset of YAML — values are either
 * plain scalars or inline `[a, b]` arrays with no quoting or nested objects.
 * A full YAML parser would be overkill and adds a runtime dep.
 */
function parseFrontmatter(text: string): Record<string, string | string[]> {
  const match = text.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!match) return {};
  const body = match[1];
  const out: Record<string, string | string[]> = {};
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trimEnd();
    if (!line || line.startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (!key) continue;
    if (value.startsWith('[') && value.endsWith(']')) {
      const inner = value.slice(1, -1).trim();
      out[key] = inner.length === 0
        ? []
        : inner.split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      out[key] = value.replace(/^["']|["']$/g, '');
    }
  }
  return out;
}

function asStringArray(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.map((s) => s.toLowerCase());
  if (typeof value === 'string' && value.length > 0) return [value.toLowerCase()];
  return [];
}

function asString(value: string | string[] | undefined): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(', ');
  return '';
}

function loadFromGlob(files: Record<string, string>): GenreNode[] {
  const nodes: GenreNode[] = [];
  for (const [absPath, raw] of Object.entries(files)) {
    const lastSlash = absPath.lastIndexOf('/');
    const filename = lastSlash >= 0 ? absPath.slice(lastSlash + 1) : absPath;
    if (!filename.endsWith('.md')) continue;
    const fm = parseFrontmatter(raw);
    const slug = filename.slice(0, -3).toLowerCase();
    nodes.push({
      id: slug,
      title: asString(fm.title) || slug,
      tags: asStringArray(fm.tags),
      synonyms: asStringArray(fm.synonyms),
      related: asStringArray(fm.related),
    });
  }
  return nodes;
}

/**
 * Idempotent loader. The default corpus is bundled via Vite's
 * import.meta.glob; tests can inject a fixture via the optional
 * `files` argument (a map of path → raw markdown).
 */
export function loadGenreGraph(
  filesOrDir?: Record<string, string> | string,
): GenreNode[] {
  // String arg (legacy: a directory path) is now ignored — kept for
  // signature compat. Tests inject a Record<path, content> directly.
  const files =
    filesOrDir && typeof filesOrDir === 'object'
      ? filesOrDir
      : CORPUS_FILES;
  const key = filesOrDir && typeof filesOrDir === 'object' ? '__custom__' : '__corpus__';
  if (cachedGraph && cachedDir === key) return cachedGraph;
  const nodes = loadFromGlob(files);
  cachedGraph = nodes;
  cachedDir = key;
  return nodes;
}

function buildIndex(graph: GenreNode[]): Map<string, GenreNode> {
  const m = new Map<string, GenreNode>();
  for (const n of graph) m.set(n.id.toLowerCase(), n);
  return m;
}

/**
 * BFS distance between two slugs over the `related[]` edges. Self = 0,
 * direct neighbour = 1, disconnected = Infinity. Edges are treated as
 * undirected: if A lists B in related, A→B has distance 1 even when B's
 * file omits A (the corpus is hand-curated and occasionally asymmetric).
 */
export function graphDistance(fromSlug: string, toSlug: string): number {
  const from = fromSlug.toLowerCase();
  const to = toSlug.toLowerCase();
  if (from === to) return 0;
  const graph = loadGenreGraph();
  const idx = buildIndex(graph);
  if (!idx.has(from) || !idx.has(to)) return Infinity;

  // Undirected adjacency: collect both outbound and inbound related[] links.
  const adj = new Map<string, Set<string>>();
  for (const node of graph) {
    if (!adj.has(node.id)) adj.set(node.id, new Set());
    for (const r of node.related) {
      adj.get(node.id)!.add(r);
      if (!adj.has(r)) adj.set(r, new Set());
      adj.get(r)!.add(node.id);
    }
  }

  const visited = new Set<string>([from]);
  let frontier: string[] = [from];
  let depth = 0;
  while (frontier.length > 0) {
    depth += 1;
    const next: string[] = [];
    for (const node of frontier) {
      const neighbours = adj.get(node);
      if (!neighbours) continue;
      for (const nb of neighbours) {
        if (visited.has(nb)) continue;
        if (nb === to) return depth;
        visited.add(nb);
        next.push(nb);
      }
    }
    frontier = next;
    // Cap the BFS — anything beyond depth 6 is effectively unrelated.
    if (depth > 6) break;
  }
  return Infinity;
}

function distanceScore(d: number): number {
  if (d === 0) return 1.0;
  if (d === 1) return 0.85;
  if (d === 2) return 0.7;
  if (d === 3) return 0.55;
  return 0;
}

/**
 * Score a list of candidate descriptors against the context genre.
 *
 * Candidates can be slugs ("tech-house"), synonyms ("rolling tech"),
 * single tags ("electronic"), or free-text tokens. We pick the strongest
 * signal across all candidates and return that as the overall score.
 */
export function genreFit(
  candidateTags: string[],
  contextGenre: string | null,
  graph?: GenreNode[],
): GenreFitResult {
  if (contextGenre == null) {
    return { score: 0.5, reasons: ['no context genre'], matchedGenre: null };
  }
  if (candidateTags.length === 0) {
    return { score: 0, reasons: ['no candidate tags'], matchedGenre: null };
  }

  const nodes = graph ?? loadGenreGraph();
  const idx = buildIndex(nodes);
  const ctxSlug = contextGenre.toLowerCase();
  const ctxNode = idx.get(ctxSlug);
  if (!ctxNode) {
    return {
      score: 0,
      reasons: [`context genre '${contextGenre}' not in corpus`],
      matchedGenre: null,
    };
  }

  // Normalise candidates: lowercase + trim.
  const cands = candidateTags
    .map((c) => (typeof c === 'string' ? c.trim().toLowerCase() : ''))
    .filter(Boolean);

  let best: GenreFitResult = {
    score: 0,
    reasons: ['no relationship found'],
    matchedGenre: null,
  };

  const ctxTags = new Set(ctxNode.tags.map((t) => t.toLowerCase()));
  const ctxSynonyms = new Set(ctxNode.synonyms.map((s) => s.toLowerCase()));

  for (const cand of cands) {
    // 1. Direct slug match against any genre in the corpus.
    const directNode = idx.get(cand);
    if (directNode) {
      const d = graphDistance(directNode.id, ctxSlug);
      const score = distanceScore(d);
      if (score > best.score) {
        const reason =
          d === 0
            ? `candidate '${cand}' matches context genre '${ctxSlug}'`
            : `candidate '${cand}' is at graph distance ${d} from '${ctxSlug}'`;
        best = { score, reasons: [reason], matchedGenre: directNode.id };
      }
      continue;
    }

    // 2. Synonym match on the context genre.
    if (ctxSynonyms.has(cand)) {
      if (best.score < 0.2) {
        best = {
          score: 0.2,
          reasons: [`candidate '${cand}' matches a synonym of '${ctxSlug}'`],
          matchedGenre: ctxNode.id,
        };
      }
      continue;
    }

    // 3. Tag overlap with the context genre.
    if (ctxTags.has(cand)) {
      if (best.score < 0.4) {
        best = {
          score: 0.4,
          reasons: [`candidate '${cand}' shares tag with '${ctxSlug}'`],
          matchedGenre: ctxNode.id,
        };
      }
      continue;
    }

    // 4. Synonym match against any other genre — weak signal but the
    // candidate-side genre might be at a useful distance from context.
    for (const node of nodes) {
      if (node.synonyms.includes(cand)) {
        const d = graphDistance(node.id, ctxSlug);
        const distScore = distanceScore(d);
        const synScore = Math.max(0.2, distScore);
        if (synScore > best.score) {
          best = {
            score: synScore,
            reasons: [
              `candidate '${cand}' matches synonym of '${node.id}', distance ${d} from '${ctxSlug}'`,
            ],
            matchedGenre: node.id,
          };
        }
        break;
      }
    }
  }

  return best;
}

/**
 * Test-only helper. Clears the module-level cache so the next
 * `loadGenreGraph` call hits the disk again. Not exported via the public
 * surface (Task 4 should never need to clear the cache).
 */
export function __resetGenreGraphCacheForTests(): void {
  cachedGraph = null;
  cachedDir = null;
}
