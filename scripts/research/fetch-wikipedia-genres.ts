/**
 * fetch-wikipedia-genres.ts — pull music-genre infoboxes from Wikipedia.
 *
 * For each seed title we fetch:
 *   1. REST summary endpoint -> short prose summary.
 *   2. action=parse wikitext -> raw `{{Infobox music genre}}` template.
 *
 * We parse the infobox fields (stylistic_origins, cultural_origins,
 * instruments, derivatives, subgenrelist, fusiongenres, other_topics),
 * then BFS-expand subgenres/derivatives up to depth 2, capped at 200
 * unique titles. Seeds: hardcoded list + (optionally) Beatport + RA
 * genres from prior steps if their JSON files exist.
 *
 * Output: research/raw/wikipedia/genres.json — Zod-validated array.
 *
 * Usage: tsx scripts/research/fetch-wikipedia-genres.ts [--max=200] [--refresh]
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

const SOURCE = 'wikipedia';
const RAW_DIR = join(RAW_ROOT, SOURCE);
const PAGE_DIR = join(RAW_DIR, 'pages');
const OUTPUT_FILE = join(RAW_DIR, 'genres.json');

const WIKI_HEADERS: Record<string, string> = {
  'user-agent':
    'aura-research-crawler/0.1 (https://github.com/aura; contact: research@aura.local)',
  accept: 'application/json',
};

export const WikipediaGenreSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  summary: z.string(),
  origins: z.object({
    stylistic: z.array(z.string()),
    cultural: z.array(z.string()),
  }),
  instruments: z.array(z.string()),
  subgenres: z.array(z.string()),
  derivatives: z.array(z.string()),
  fusion: z.array(z.string()),
  sourceUrl: z.string().url(),
  hasInfobox: z.boolean(),
});
export type WikipediaGenre = z.infer<typeof WikipediaGenreSchema>;

const SummarySchema = z.object({
  title: z.string().optional(),
  extract: z.string().optional(),
  content_urls: z
    .object({ desktop: z.object({ page: z.string().url() }).partial() })
    .partial()
    .optional(),
  type: z.string().optional(),
});

const ParseResponseSchema = z.object({
  parse: z
    .object({
      title: z.string(),
      wikitext: z.object({ '*': z.string() }),
    })
    .optional(),
  error: z.unknown().optional(),
});

const SEED_TITLES: string[] = [
  // Electronic broad
  'House music',
  'Techno',
  'Trance music',
  'Drum and bass',
  'Dubstep',
  'Hardstyle',
  'Hardcore (electronic dance music genre)',
  'Breakbeat',
  'Big beat',
  'Electro (music)',
  'Electroclash',
  'Industrial music',
  'EBM',
  'Synth-pop',
  'New wave music',
  'Ambient music',
  'Dark ambient',
  'Drone music',
  'Intelligent dance music',
  'Glitch (music)',
  'Vaporwave',
  'Hyperpop',
  'Footwork (genre)',
  'Juke (genre)',
  'Jersey club',
  'Baltimore club',
  'Philadelphia club',
  'Trap music',
  'Future bass',
  'Phonk',
  'Lo-fi hip hop',
  'Lo-fi music',
  'Chillwave',
  'Indietronica',
  'UK garage',
  '2-step garage',
  'Speed garage',
  'Bassline (music genre)',
  'Grime (music genre)',
  'UK drill',
  'Drill music',
  // House subgenres
  'Deep house',
  'Tech house',
  'Acid house',
  'Progressive house',
  'Electro house',
  'Future house',
  'Tropical house',
  'Microhouse',
  'Minimal house',
  'Funky house',
  'Soulful house',
  'Afro house',
  'Amapiano',
  'Gqom',
  'Afrobeats',
  'Kuduro',
  'Baile funk',
  'Funk carioca',
  'Reggaeton',
  'Dembow',
  'Moombahton',
  'Cumbia',
  'Bhangra (music)',
  'K-pop',
  'J-pop',
  'City pop',
  'Shoegaze',
  // Hip-hop family
  'Hip hop music',
  'Boom bap',
  'Cloud rap',
  'Trap music (hip hop)',
  'Mumble rap',
  'Drumless',
  'Hyphy',
  'Crunk',
  'Rage (genre)',
  'Plugg',
  'Pluggnb',
  // Techno subgenres
  'Detroit techno',
  'Berlin techno',
  'Minimal techno',
  'Acid techno',
  'Dub techno',
  'Industrial techno',
  'Melodic techno',
  'Schranz',
  // Bass
  'Liquid funk',
  'Neurofunk',
  'Jump up (drum and bass)',
  'Jungle music',
  'Ragga jungle',
  'Breakcore',
  'Riddim (dubstep)',
  'Brostep',
  // Pop / rock / jazz adjacent
  'Bedroom pop',
  'Indie pop',
  'Dream pop',
  'Post-punk',
  'Math rock',
  'Post-rock',
  'Black metal',
  'Death metal',
  'Doom metal',
  'Sludge metal',
  'Nu jazz',
  'Acid jazz',
  'Jazz fusion',
  'Bossa nova',
  'Soul music',
  'Neo soul',
  'Funk',
  'Disco',
  'Nu-disco',
  'Italo disco',
  'Hi-NRG',
  'Eurodance',
  'Synthwave',
  'Outrun (music)',
  // Caribbean / global
  'Dancehall',
  'Reggae',
  'Dub music',
  'Ska',
  'Soca music',
  'Afro-Cuban jazz',
  'Salsa music',
  'Bachata (music)',
  // Folktronica / experimental
  'Folktronica',
  'Witch house',
  'Wonky (music)',
  'Microsound',
  'Lowercase (music)',
  'Noise music',
  // Africa / Asia
  'Highlife',
  'Mbalax',
  'Kwaito',
  'Singeli',
];

function pageUrl(title: string): string {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
}

async function fetchSummary(
  title: string,
  refresh: boolean,
): Promise<z.infer<typeof SummarySchema> | null> {
  const cacheKey = `summary-${slugify(title)}`;
  const cachePath = join(PAGE_DIR, `${cacheKey}.json`);
  if (!refresh && existsSync(cachePath)) {
    try {
      const parsed: unknown = JSON.parse(await readFile(cachePath, 'utf8'));
      return SummarySchema.parse(parsed);
    } catch {
      // fallthrough
    }
  }
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    title.replace(/ /g, '_'),
  )}`;
  try {
    const r = await politeFetch(url, { headers: WIKI_HEADERS });
    if (r.status !== 200) return null;
    const parsed: unknown = JSON.parse(r.body);
    const validated = SummarySchema.parse(parsed);
    await ensureDir(PAGE_DIR);
    await writeFile(cachePath, JSON.stringify(validated, null, 2), 'utf8');
    return validated;
  } catch (err) {
     
    console.warn(`[wikipedia] summary failed ${title}:`, err);
    return null;
  }
}

async function fetchWikitext(
  title: string,
  refresh: boolean,
): Promise<string | null> {
  const cacheKey = `wikitext-${slugify(title)}`;
  const cachePath = join(PAGE_DIR, `${cacheKey}.txt`);
  if (!refresh && existsSync(cachePath)) {
    return readFile(cachePath, 'utf8');
  }
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
    title.replace(/ /g, '_'),
  )}&prop=wikitext&format=json&redirects=1`;
  try {
    const r = await politeFetch(url, { headers: WIKI_HEADERS });
    if (r.status !== 200) return null;
    const parsed: unknown = JSON.parse(r.body);
    const validated = ParseResponseSchema.parse(parsed);
    const wt = validated.parse?.wikitext['*'];
    if (!wt) return null;
    await ensureDir(PAGE_DIR);
    await writeFile(cachePath, wt, 'utf8');
    return wt;
  } catch (err) {
     
    console.warn(`[wikipedia] wikitext failed ${title}:`, err);
    return null;
  }
}

/**
 * Find the {{Infobox music genre}} block in wikitext and return its raw inner.
 * Balances braces because templates can nest.
 */
function extractInfobox(wikitext: string): string | null {
  const start = wikitext.toLowerCase().indexOf('{{infobox music genre');
  if (start === -1) return null;
  // Walk forward, counting braces.
  let depth = 0;
  let i = start;
  while (i < wikitext.length) {
    if (wikitext.startsWith('{{', i)) {
      depth += 1;
      i += 2;
      continue;
    }
    if (wikitext.startsWith('}}', i)) {
      depth -= 1;
      i += 2;
      if (depth === 0) {
        return wikitext.slice(start, i);
      }
      continue;
    }
    i += 1;
  }
  return null;
}

/**
 * Parse a wikitext infobox into a flat key->value map.
 * Splits on top-level pipes (not pipes inside nested templates / wikilinks).
 */
function parseInfoboxFields(infobox: string): Record<string, string> {
  // strip leading "{{Infobox music genre" and trailing "}}"
  const stripped = infobox.replace(/^\{\{[^|]*\|/, '').replace(/\}\}$/, '');
  const fields: Record<string, string> = {};
  const parts: string[] = [];
  let depth = 0;
  let bracket = 0;
  let buf = '';
  for (let i = 0; i < stripped.length; i += 1) {
    const c = stripped[i];
    const next = stripped[i + 1];
    if (c === '{' && next === '{') {
      depth += 1;
      buf += '{{';
      i += 1;
      continue;
    }
    if (c === '}' && next === '}') {
      depth -= 1;
      buf += '}}';
      i += 1;
      continue;
    }
    if (c === '[' && next === '[') {
      bracket += 1;
      buf += '[[';
      i += 1;
      continue;
    }
    if (c === ']' && next === ']') {
      bracket -= 1;
      buf += ']]';
      i += 1;
      continue;
    }
    if (c === '|' && depth === 0 && bracket === 0) {
      parts.push(buf);
      buf = '';
      continue;
    }
    buf += c ?? '';
  }
  if (buf) parts.push(buf);
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim().toLowerCase();
    const value = part.slice(eq + 1).trim();
    if (key) fields[key] = value;
  }
  return fields;
}

/**
 * Pull wiki links out of a wikitext blob — e.g. `[[Tech house|tech house]]`
 * yields the link target "Tech house". Also handles bare `[[Techno]]`.
 */
function extractLinks(blob: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const re = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(blob)) !== null) {
    const t = (m[1] ?? '').trim();
    if (!t) continue;
    // skip File:, Category:, etc.
    if (/^[A-Za-z]+:/.test(t)) continue;
    const canonical = t.replace(/_/g, ' ');
    if (!seen.has(canonical)) {
      seen.add(canonical);
      out.push(canonical);
    }
  }
  return out;
}

/**
 * Plain-text inline cleanup for instruments and origin strings — strip wiki
 * markup but keep the names/words intact.
 */
function flatten(blob: string): string {
  let s = blob;
  s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2');
  s = s.replace(/\[\[([^\]]+)\]\]/g, '$1');
  s = s.replace(/\{\{[^}]*\}\}/g, ''); // drop simple templates
  s = s.replace(/<[^>]+>/g, ''); // strip HTML
  s = s.replace(/'''?/g, '');
  return s.trim();
}

function splitList(blob: string): string[] {
  const flat = flatten(blob);
  return flat
    .split(/[\n,;•·]| - /g)
    .map((s) => s.replace(/^\*+/, '').trim())
    .filter((s) => s.length > 1 && s.length < 80);
}

async function loadSeedsFromPriorRuns(): Promise<string[]> {
  const titles = new Set<string>();
  const candidates: string[] = [
    join(RAW_ROOT, 'beatport', 'genres.json'),
    join(RAW_ROOT, 'residentadvisor', 'genres.json'),
  ];
  for (const path of candidates) {
    if (!existsSync(path)) continue;
    try {
      const parsed: unknown = JSON.parse(await readFile(path, 'utf8'));
      if (!Array.isArray(parsed)) continue;
      for (const entry of parsed) {
        if (
          entry &&
          typeof entry === 'object' &&
          'name' in entry &&
          typeof (entry as { name: unknown }).name === 'string'
        ) {
          const name = (entry as { name: string }).name;
          // title-case for Wikipedia
          const candidate = name
            .split(/\s+/)
            .map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
            .join(' ');
          if (candidate.length > 2) titles.add(candidate);
        }
      }
    } catch {
      // ignore
    }
  }
  return Array.from(titles);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const max = args.max ?? 200;
  await mkdir(RAW_DIR, { recursive: true });

  const priorSeeds = await loadSeedsFromPriorRuns();
  const queue: string[] = [...new Set([...SEED_TITLES, ...priorSeeds])];

  const visited = new Set<string>();
  const results: WikipediaGenre[] = [];
  // BFS depth tracker
  const depthOf = new Map<string, number>();
  for (const t of queue) depthOf.set(t, 0);

  let thin = 0;
  let missing = 0;

  while (queue.length > 0 && results.length < max) {
    const title = queue.shift();
    if (!title) break;
    if (visited.has(title)) continue;
    visited.add(title);
    const depth = depthOf.get(title) ?? 0;

    const summary = await fetchSummary(title, args.refresh);
    if (!summary || summary.type === 'disambiguation' || !summary.extract) {
      missing += 1;
      continue;
    }

    const wikitext = await fetchWikitext(title, args.refresh);
    if (!wikitext) {
      missing += 1;
      continue;
    }
    const infobox = extractInfobox(wikitext);
    if (!infobox) {
      thin += 1;
      continue;
    }

    const fields = parseInfoboxFields(infobox);
    const stylistic = fields['stylistic_origins'] ?? '';
    const cultural = fields['cultural_origins'] ?? '';
    const instruments = fields['instruments'] ?? fields['typical_instruments'] ?? '';
    const subgenres =
      fields['subgenres'] ?? fields['subgenrelist'] ?? '';
    const derivatives = fields['derivatives'] ?? fields['derivative_forms'] ?? '';
    const fusion = fields['fusiongenres'] ?? fields['fusion_genres'] ?? '';

    const canonicalTitle =
      summary.title && summary.title.length > 0 ? summary.title : title;
    const sourceUrl =
      summary.content_urls?.desktop?.page ?? pageUrl(canonicalTitle);

    const record = WikipediaGenreSchema.parse({
      title: canonicalTitle,
      slug: slugify(canonicalTitle),
      summary: summary.extract,
      origins: {
        stylistic: splitList(stylistic),
        cultural: splitList(cultural),
      },
      instruments: splitList(instruments),
      subgenres: extractLinks(subgenres),
      derivatives: extractLinks(derivatives),
      fusion: extractLinks(fusion),
      sourceUrl,
      hasInfobox: true,
    });
    results.push(record);

    // BFS expand
    if (depth < 2) {
      const more: string[] = [
        ...extractLinks(subgenres),
        ...extractLinks(derivatives),
        ...extractLinks(fusion),
      ];
      for (const t of more) {
        if (visited.has(t)) continue;
        if (!depthOf.has(t)) {
          depthOf.set(t, depth + 1);
          queue.push(t);
        }
      }
    }
  }

  await writeFile(OUTPUT_FILE, JSON.stringify(results, null, 2), 'utf8');
  logSummary(SOURCE, {
    visited: visited.size,
    written: results.length,
    no_infobox: thin,
    missing,
  });
}

main().catch((err: unknown) => {
   
  console.error(err);
  process.exit(1);
});
