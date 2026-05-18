/**
 * fetch-beatport-genres.ts — discover Beatport's full genre taxonomy.
 *
 * Strategy:
 *   1. Try https://www.beatport.com/genres — extract `/genre/<slug>/<id>` links.
 *   2. If that fails (Cloudflare 403), fall back to the public sitemap at
 *      https://www.beatport.com/sitemap.xml (or a /sitemap-genres.xml shard).
 *   3. For each genre URL, fetch the page and try to extract:
 *      - canonical name
 *      - a short editorial blurb / description
 *      - BPM hints (often appear in the page as "X BPM")
 *      - the top-10 track titles
 *
 * Polite: rateLimit (>= 1 req/sec/host), browser User-Agent. Raw HTML is
 * cached under `research/raw/beatport/html/` so re-runs are cheap.
 *
 * Output: research/raw/beatport/genres.json — Zod-validated.
 *
 * Usage: tsx scripts/research/fetch-beatport-genres.ts [--max=200] [--refresh]
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import {
  RAW_ROOT,
  ensureDir,
  htmlToText,
  logSummary,
  parseArgs,
  politeFetch,
  slugify,
} from './_shared.ts';

const SOURCE = 'beatport';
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

export const BeatportGenreSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  url: z.string().url(),
  bpmRange: z.string().optional(),
  description: z.string().optional(),
  topTracks: z.array(z.string()).optional(),
});
export type BeatportGenre = z.infer<typeof BeatportGenreSchema>;

const GenreListSchema = z.array(BeatportGenreSchema);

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
       
      console.warn(`[beatport] ${url} -> HTTP ${r.status}`);
      return { status: r.status, body: r.body };
    }
    await ensureDir(HTML_DIR);
    await writeFile(file, r.body, 'utf8');
    return { status: 200, body: r.body };
  } catch (err) {
     
    console.warn(`[beatport] fetch failed ${url}:`, err);
    return null;
  }
}

interface DiscoveredGenre {
  name: string;
  slug: string;
  url: string;
}

function discoverGenresFromHtml(html: string): DiscoveredGenre[] {
  const found = new Map<string, DiscoveredGenre>();
  // Beatport genre links look like: /genre/tech-house/11
  const re = /href="(\/genre\/([a-z0-9-]+)\/(\d+))"[^>]*>([^<]+)</gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const href = m[1];
    const slug = m[2];
    const text = (m[4] ?? '').trim();
    if (!href || !slug) continue;
    const url = `https://www.beatport.com${href}`;
    const name = text || slug.replace(/-/g, ' ');
    if (!found.has(slug)) {
      found.set(slug, { name, slug, url });
    }
  }
  return Array.from(found.values());
}

function discoverGenresFromSitemap(xml: string): DiscoveredGenre[] {
  const found = new Map<string, DiscoveredGenre>();
  const re = /<loc>\s*(https?:\/\/www\.beatport\.com\/genre\/([a-z0-9-]+)\/(\d+))\s*<\/loc>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    const url = m[1];
    const slug = m[2];
    if (!url || !slug) continue;
    if (!found.has(slug)) {
      found.set(slug, {
        name: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        slug,
        url,
      });
    }
  }
  return Array.from(found.values());
}

function extractBpmHint(text: string): string | undefined {
  // Common patterns: "120-128 BPM", "120 to 128 BPM", "tempo around 124"
  const range = /(\d{2,3})\s*[-–]\s*(\d{2,3})\s*(?:BPM|bpm)/.exec(text);
  if (range) return `${range[1]}-${range[2]}`;
  const single = /(?:BPM|bpm)[^\d]{0,12}(\d{2,3})/.exec(text);
  if (single) return single[1];
  const around = /(?:around|typically|usually|tempo)[^\d]{0,20}(\d{2,3})\s*(?:BPM|bpm)/i.exec(text);
  if (around) return around[1];
  return undefined;
}

function extractDescription(html: string): string | undefined {
  const meta = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{20,500})["']/i.exec(html);
  if (meta && meta[1]) return meta[1].trim();
  const og = /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']{20,500})["']/i.exec(
    html,
  );
  if (og && og[1]) return og[1].trim();
  return undefined;
}

function extractTopTracks(html: string): string[] {
  // Try a few signals: aria-labels on the top-100 table, or <a class="track-title">.
  const tracks: string[] = [];
  const re = /class="[^"]*track[-_ ]?title[^"]*"[^>]*>([^<]{2,120})</gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null && tracks.length < 10) {
    const t = (m[1] ?? '').trim();
    if (t) tracks.push(t);
  }
  return tracks;
}

async function enrichGenre(
  genre: DiscoveredGenre,
  refresh: boolean,
): Promise<BeatportGenre> {
  const cacheKey = `genre-${slugify(genre.slug)}`;
  const r = await cachedFetch(genre.url, cacheKey, refresh);
  if (!r || r.status !== 200) {
    return BeatportGenreSchema.parse({
      name: genre.name,
      slug: genre.slug,
      url: genre.url,
    });
  }
  const text = htmlToText(r.body).slice(0, 8000);
  const bpmRange = extractBpmHint(text);
  const description = extractDescription(r.body);
  const topTracks = extractTopTracks(r.body);
  return BeatportGenreSchema.parse({
    name: genre.name,
    slug: genre.slug,
    url: genre.url,
    ...(bpmRange !== undefined ? { bpmRange } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(topTracks.length > 0 ? { topTracks } : {}),
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const max = args.max ?? 200;
  await mkdir(RAW_DIR, { recursive: true });

  let discovered: DiscoveredGenre[] = [];
  let blocked = false;

  // 1) Try /genres page.
  const indexFetch = await cachedFetch('https://www.beatport.com/genres', 'index', args.refresh);
  if (indexFetch && indexFetch.status === 200) {
    discovered = discoverGenresFromHtml(indexFetch.body);
  } else {
    blocked = true;
  }

  // 2) Fall back to sitemap.
  if (discovered.length < 10) {
    const sitemap = await cachedFetch(
      'https://www.beatport.com/sitemap.xml',
      'sitemap-index',
      args.refresh,
    );
    if (sitemap && sitemap.status === 200) {
      // The root sitemap is an index; look for genre-related shards first.
      const shardRe = /<loc>\s*(https?:\/\/www\.beatport\.com\/sitemap[^<\s]+)\s*<\/loc>/gi;
      const shards: string[] = [];
      let m: RegExpExecArray | null;
      while ((m = shardRe.exec(sitemap.body)) !== null) {
        if (m[1]) shards.push(m[1]);
      }
      // also try the root itself in case it contains direct genre URLs
      discovered.push(...discoverGenresFromSitemap(sitemap.body));
      // and any genre-named shard
      const interesting = shards.filter((s) => /genre/i.test(s));
      const toFetch = interesting.length > 0 ? interesting : shards.slice(0, 5);
      for (const shard of toFetch) {
        const r = await cachedFetch(shard, `sitemap-${slugify(shard)}`, args.refresh);
        if (r && r.status === 200) {
          discovered.push(...discoverGenresFromSitemap(r.body));
        }
      }
    } else {
      blocked = blocked || true;
    }
  }

  // Dedupe by slug.
  const bySlug = new Map<string, DiscoveredGenre>();
  for (const g of discovered) if (!bySlug.has(g.slug)) bySlug.set(g.slug, g);
  const uniqueGenres = Array.from(bySlug.values()).slice(0, max);

  // Enrich each (best-effort, never fatal).
  const enriched: BeatportGenre[] = [];
  let enrichedOk = 0;
  let enrichErrors = 0;
  for (const g of uniqueGenres) {
    try {
      const out = await enrichGenre(g, args.refresh);
      enriched.push(out);
      if (out.description || out.bpmRange || out.topTracks) enrichedOk += 1;
    } catch (err) {
      enrichErrors += 1;
       
      console.warn(`[beatport] enrich failed ${g.slug}:`, err);
      enriched.push(BeatportGenreSchema.parse({ name: g.name, slug: g.slug, url: g.url }));
    }
  }

  // Write output.
  const validated = GenreListSchema.parse(enriched);
  await writeFile(OUTPUT_FILE, JSON.stringify(validated, null, 2), 'utf8');

  logSummary(SOURCE, {
    discovered: uniqueGenres.length,
    enriched: enrichedOk,
    enrichErrors,
    blocked: blocked ? 1 : 0,
    written: validated.length,
  });
}

main().catch((err: unknown) => {
   
  console.error(err);
  process.exit(1);
});
