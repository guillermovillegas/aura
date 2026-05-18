/**
 * fetch-residentadvisor-genres.ts — pull RA's genre taxonomy.
 *
 * RA has no single canonical genre index. We try multiple sources and merge:
 *   1. https://ra.co/news/categories — facet links exposing genre tags.
 *   2. https://ra.co/reviews — review listing has a "genre" filter sidebar.
 *   3. Their sitemap if available.
 *
 * RA is Cloudflare-protected; bot detection is aggressive. We rate-limit,
 * use a browser UA, and on any non-200 we log + continue. We do NOT
 * attempt to bypass CF — if blocked, the Wikipedia step picks up the slack.
 *
 * Output: research/raw/residentadvisor/genres.json — list of
 * `{ name, slug, source }`.
 *
 * Usage: tsx scripts/research/fetch-residentadvisor-genres.ts [--refresh]
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import {
  RAW_ROOT,
  ensureDir,
  logSummary,
  parseArgs,
  politeFetch,
  slugify,
} from './_shared.ts';

const SOURCE = 'residentadvisor';
const RAW_DIR = join(RAW_ROOT, SOURCE);
const HTML_DIR = join(RAW_DIR, 'html');
const OUTPUT_FILE = join(RAW_DIR, 'genres.json');

const BROWSER_HEADERS: Record<string, string> = {
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 ' +
    '(KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'accept-language': 'en-US,en;q=0.9',
};

export const RaGenreSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  source: z.string().min(1),
});
export type RaGenre = z.infer<typeof RaGenreSchema>;
const GenreListSchema = z.array(RaGenreSchema);

async function cachedFetch(
  url: string,
  cacheKey: string,
  refresh: boolean,
): Promise<{ status: number; body: string } | null> {
  const file = join(HTML_DIR, `${cacheKey}.html`);
  if (!refresh && existsSync(file)) {
    const body = await readFile(file, 'utf8');
    return { status: 200, body };
  }
  try {
    const r = await politeFetch(url, { headers: BROWSER_HEADERS });
    if (r.status !== 200) {
       
      console.warn(`[ra] ${url} -> HTTP ${r.status}`);
      return { status: r.status, body: r.body };
    }
    await ensureDir(HTML_DIR);
    await writeFile(file, r.body, 'utf8');
    return { status: 200, body: r.body };
  } catch (err) {
     
    console.warn(`[ra] fetch failed ${url}:`, err);
    return null;
  }
}

// RA's site uses URL-style facets, e.g. `?genre=tech-house` or
// `/genres/tech-house`. Capture both shapes.
function discoverFromHtml(html: string, source: string): RaGenre[] {
  const found = new Map<string, RaGenre>();

  const patterns: RegExp[] = [
    /href="[^"]*[?&]genre=([a-z0-9-]+)"[^>]*>([^<]{2,80})</gi,
    /href="\/genres?\/([a-z0-9-]+)"[^>]*>([^<]{2,80})</gi,
    /href="\/music\/([a-z0-9-]+)"[^>]*>([^<]{2,80})</gi,
  ];

  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
      const slug = (m[1] ?? '').trim();
      const name = (m[2] ?? '').trim();
      if (!slug || slug.length < 2) continue;
      // filter out obvious non-genre slugs
      if (
        /^(news|reviews|events|features|podcasts|about|search|login|advertise)$/i.test(slug)
      )
        continue;
      if (!found.has(slug)) {
        found.set(slug, { name: name || slug.replace(/-/g, ' '), slug, source });
      }
    }
  }
  return Array.from(found.values());
}

const SEED_URLS: Array<{ url: string; key: string }> = [
  { url: 'https://ra.co/news/categories', key: 'news-categories' },
  { url: 'https://ra.co/reviews', key: 'reviews' },
  { url: 'https://ra.co/sitemap.xml', key: 'sitemap' },
];

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  await mkdir(RAW_DIR, { recursive: true });

  const all = new Map<string, RaGenre>();
  let blocked = 0;
  let ok = 0;
  for (const { url, key } of SEED_URLS) {
    const r = await cachedFetch(url, key, args.refresh);
    if (!r || r.status !== 200) {
      blocked += 1;
      continue;
    }
    ok += 1;
    for (const g of discoverFromHtml(r.body, key)) {
      if (!all.has(g.slug)) all.set(g.slug, g);
    }
  }

  // Sanity filter — RA genre slugs typically have 1-4 hyphenated words.
  const cleaned = Array.from(all.values()).filter((g) => {
    const parts = g.slug.split('-');
    if (parts.length > 5) return false;
    if (g.slug.length > 40) return false;
    return /^[a-z][a-z0-9-]*$/.test(g.slug);
  });

  const list: RaGenre[] = cleaned.map((g) =>
    RaGenreSchema.parse({
      name: g.name,
      slug: slugify(g.slug),
      source: g.source,
    }),
  );

  const validated = GenreListSchema.parse(list);
  await writeFile(OUTPUT_FILE, JSON.stringify(validated, null, 2), 'utf8');

  logSummary(SOURCE, {
    seeds_ok: ok,
    seeds_blocked: blocked,
    discovered: validated.length,
    written: validated.length,
  });
}

main().catch((err: unknown) => {
   
  console.error(err);
  process.exit(1);
});
