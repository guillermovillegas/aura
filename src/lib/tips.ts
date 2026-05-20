// Boot-splash tips, sourced from the knowledge corpus.
//
// Pulls a curated subset of categories (techniques + sound-design +
// mix-problems + tone-styles) via import.meta.glob — eager + raw, same
// pattern used by genre-graph.ts and context-derive.ts so we don't touch
// node:fs in a browser-imported module.
//
// At module init we parse frontmatter `title:` and extract the first
// non-heading body line as the hint. Both are kept short for splash UI.

const TIP_SOURCES = import.meta.glob(
  [
    '/knowledge/techniques/*.md',
    '/knowledge/sound-design/*.md',
    '/knowledge/mix-problems/*.md',
    '/knowledge/tone-styles/*.md',
  ],
  { query: '?raw', import: 'default', eager: true },
) as Record<string, string>;

export type Tip = {
  title: string;
  hint: string;
  category: string;
  slug: string;
};

function extractTitle(raw: string): string | null {
  const match = raw.match(/^title:\s*(.+?)\s*$/m);
  if (!match) return null;
  return match[1].replace(/^["']|["']$/g, '').trim() || null;
}

function extractHint(raw: string): string | null {
  // Skip frontmatter (first --- ... --- block), then find the first
  // non-empty, non-heading, non-bullet line of prose.
  const parts = raw.split(/^---\s*$/m);
  const body = parts.length >= 3 ? parts.slice(2).join('---') : raw;
  for (const line of body.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#') || t.startsWith('-') || t.startsWith('>')) continue;
    return t.length > 180 ? `${t.slice(0, 177)}...` : t;
  }
  return null;
}

function extractCategory(absPath: string): string {
  const m = absPath.match(/\/knowledge\/([^/]+)\//);
  return m ? m[1] : 'tips';
}

function extractSlug(absPath: string): string {
  const last = absPath.lastIndexOf('/');
  return absPath.slice(last + 1).replace(/\.md$/, '');
}

const ALL_TIPS: Tip[] = (() => {
  const out: Tip[] = [];
  for (const [path, raw] of Object.entries(TIP_SOURCES)) {
    const title = extractTitle(raw);
    const hint = extractHint(raw);
    if (!title || !hint) continue;
    out.push({
      title,
      hint,
      category: extractCategory(path),
      slug: extractSlug(path),
    });
  }
  return out;
})();

/**
 * Return up to `n` randomly-shuffled tips. Used by BootSplash to rotate
 * a small set during the first few seconds of boot. Tips don't change
 * for the lifetime of an app run (corpus is bundled at build time).
 */
export function pickTips(n: number): Tip[] {
  if (ALL_TIPS.length === 0) return [];
  const shuffled = [...ALL_TIPS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, ALL_TIPS.length));
}

/** Total tips available (for diagnostics / settings). */
export const TIP_COUNT = ALL_TIPS.length;
