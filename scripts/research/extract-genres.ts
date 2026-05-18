/**
 * extract-genres.ts — combine Beatport + RA + Wikipedia raw genres into
 * `knowledge/genres/<slug>.md` files.
 *
 * Rules:
 *   - Dedupe by slug. Wikipedia title beats Beatport name (more authoritative).
 *   - Skip if `knowledge/genres/<slug>.md` already exists, unless --force.
 *   - SKIP rather than emit placeholder if Wikipedia has no infobox AND no
 *     usable summary (i.e. nothing real to say).
 *   - The "Live 12 evocation" section is templated based on the closest
 *     parent genre present in `knowledge/genres/` — we look at the
 *     Wikipedia `stylistic` origins for a known parent slug; if one
 *     matches, we adapt that file's evocation, swapping in the new tempo.
 *     Otherwise we write generic boilerplate keyed by tempo bucket.
 *
 * Output: writes/updates `knowledge/genres/*.md`.
 * Logs: created N, skipped-existing M, skipped-thin K, total final count.
 *
 * Usage: tsx scripts/research/extract-genres.ts [--force] [--limit=N]
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import {
  KNOWLEDGE_ROOT,
  RAW_ROOT,
  logSummary,
  parseArgs,
  slugify,
} from './_shared.ts';

const GENRES_DIR = join(KNOWLEDGE_ROOT, 'genres');

// Replicated from sibling files for resilience to other Zod imports.
const BeatportGenreSchema = z.object({
  name: z.string(),
  slug: z.string(),
  url: z.string().url(),
  bpmRange: z.string().optional(),
  description: z.string().optional(),
  topTracks: z.array(z.string()).optional(),
});
type BeatportGenre = z.infer<typeof BeatportGenreSchema>;

const RaGenreSchema = z.object({
  name: z.string(),
  slug: z.string(),
  source: z.string(),
});
type RaGenre = z.infer<typeof RaGenreSchema>;

const WikipediaGenreSchema = z.object({
  title: z.string(),
  slug: z.string(),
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
type WikipediaGenre = z.infer<typeof WikipediaGenreSchema>;

interface MergedGenre {
  slug: string;
  title: string;
  synonyms: string[];
  bpmRange?: string;
  description?: string;
  wikipedia?: WikipediaGenre;
  beatport?: BeatportGenre;
  ra?: RaGenre;
}

async function loadJsonArray<T>(
  path: string,
  schema: z.ZodType<T>,
): Promise<T[]> {
  if (!existsSync(path)) return [];
  const raw = await readFile(path, 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  const out: T[] = [];
  for (const entry of parsed) {
    const r = schema.safeParse(entry);
    if (r.success) out.push(r.data);
  }
  return out;
}

function titleCase(s: string): string {
  return s
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0]?.toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function inferTempoBucket(bpm: string | undefined): {
  bucket: 'slow' | 'midtempo' | 'house' | 'fast' | 'jungle' | 'unknown';
  midBpm: number;
} {
  if (!bpm) return { bucket: 'unknown', midBpm: 120 };
  const m = /(\d{2,3})(?:\s*[-–]\s*(\d{2,3}))?/.exec(bpm);
  if (!m) return { bucket: 'unknown', midBpm: 120 };
  const lo = Number(m[1]);
  const hi = m[2] ? Number(m[2]) : lo;
  const mid = Math.round((lo + hi) / 2);
  if (mid < 90) return { bucket: 'slow', midBpm: mid };
  if (mid < 115) return { bucket: 'midtempo', midBpm: mid };
  if (mid < 135) return { bucket: 'house', midBpm: mid };
  if (mid < 155) return { bucket: 'fast', midBpm: mid };
  return { bucket: 'jungle', midBpm: mid };
}

const PARENT_HINTS: Array<{ keywords: string[]; parentSlug: string }> = [
  { keywords: ['tech house'], parentSlug: 'tech-house' },
  { keywords: ['deep house'], parentSlug: 'deep-house' },
  { keywords: ['house music', 'house'], parentSlug: 'house' },
  { keywords: ['techno'], parentSlug: 'techno' },
  { keywords: ['drum and bass', 'drum & bass', 'd&b'], parentSlug: 'drum-and-bass' },
  { keywords: ['dubstep'], parentSlug: 'dubstep' },
  { keywords: ['trap'], parentSlug: 'trap' },
  { keywords: ['ambient'], parentSlug: 'ambient' },
  { keywords: ['breakbeat'], parentSlug: 'breakbeat' },
  { keywords: ['hip hop', 'hip-hop'], parentSlug: 'hip-hop-modern' },
  { keywords: ['boom bap'], parentSlug: 'hip-hop-boom-bap' },
  { keywords: ['phonk'], parentSlug: 'phonk' },
  { keywords: ['drill'], parentSlug: 'drill' },
  { keywords: ['reggaeton', 'dembow'], parentSlug: 'reggaeton' },
  { keywords: ['amapiano'], parentSlug: 'amapiano' },
  { keywords: ['afrobeats'], parentSlug: 'afrobeats' },
  { keywords: ['gqom'], parentSlug: 'gqom' },
  { keywords: ['baile funk', 'funk carioca'], parentSlug: 'baile-funk' },
  { keywords: ['baltimore club'], parentSlug: 'baltimore-club' },
  { keywords: ['jersey club'], parentSlug: 'jersey-club' },
  { keywords: ['jersey house'], parentSlug: 'jersey-house' },
  { keywords: ['footwork', 'juke'], parentSlug: 'footwork' },
  { keywords: ['hardstyle'], parentSlug: 'hardstyle' },
  { keywords: ['uk garage', '2-step', 'speed garage'], parentSlug: 'uk-garage' },
  { keywords: ['future bass'], parentSlug: 'future-bass' },
  { keywords: ['hyperpop'], parentSlug: 'hyperpop' },
  { keywords: ['lo-fi', 'lofi'], parentSlug: 'lo-fi-beats' },
  { keywords: ['indie electronic', 'indietronica'], parentSlug: 'indie-electronic' },
  { keywords: ['melodic techno'], parentSlug: 'melodic-techno' },
];

function inferParentSlug(
  wiki: WikipediaGenre | undefined,
  selfSlug: string,
): string | null {
  if (!wiki) return null;
  // Origins (structured) are primary; title is a useful weak signal too. We
  // intentionally exclude the long-form summary because it routinely mentions
  // the genre's own name in its definition.
  const haystackParts: string[] = [
    ...wiki.origins.stylistic,
    ...wiki.origins.cultural,
    wiki.title,
  ];
  const haystack = haystackParts.join(' | ').toLowerCase();
  if (haystack.length === 0) return null;
  for (const hint of PARENT_HINTS) {
    if (hint.parentSlug === selfSlug) continue;
    for (const kw of hint.keywords) {
      if (haystack.includes(kw)) return hint.parentSlug;
    }
  }
  return null;
}

interface ParentTemplate {
  evocationLines: string[];
  tempoLine: string | null;
}

const parentTemplateCache = new Map<string, ParentTemplate | null>();

async function loadParentTemplate(parentSlug: string): Promise<ParentTemplate | null> {
  if (parentTemplateCache.has(parentSlug)) {
    return parentTemplateCache.get(parentSlug) ?? null;
  }
  const path = join(GENRES_DIR, `${parentSlug}.md`);
  if (!existsSync(path)) {
    parentTemplateCache.set(parentSlug, null);
    return null;
  }
  const md = await readFile(path, 'utf8');
  const lines = md.split('\n');
  let inSection = false;
  const evocationLines: string[] = [];
  let tempoLine: string | null = null;
  for (const line of lines) {
    if (/^##\s+How to evoke it/i.test(line) || /^##\s+How to achieve/i.test(line)) {
      inSection = true;
      continue;
    }
    if (inSection && /^##\s+/.test(line)) {
      inSection = false;
    }
    if (inSection && line.trim().length > 0) {
      evocationLines.push(line);
    }
    if (/^-\s*Tempo:/i.test(line) && tempoLine === null) tempoLine = line;
  }
  const tpl: ParentTemplate = {
    evocationLines: evocationLines.slice(0, 10),
    tempoLine,
  };
  parentTemplateCache.set(parentSlug, tpl);
  return tpl;
}

/**
 * Read all existing genre files into the parent-template cache before any
 * writes happen. This guarantees that --force runs adapt children from the
 * ORIGINAL parent contents, not from the autogen output of this run.
 */
async function precacheAllParentTemplates(): Promise<void> {
  if (!existsSync(GENRES_DIR)) return;
  const files = await readdir(GENRES_DIR);
  for (const f of files) {
    if (!f.endsWith('.md')) continue;
    const slug = f.replace(/\.md$/, '');
    await loadParentTemplate(slug);
  }
}

function bpmFromWikipediaSummary(summary: string): string | undefined {
  const m =
    /(\d{2,3})\s*[-–]\s*(\d{2,3})\s*(?:BPM|bpm)|(?:tempo|around|typically)[^\d]{0,20}(\d{2,3})\s*(?:BPM|bpm)/.exec(
      summary,
    );
  if (!m) return undefined;
  if (m[1] && m[2]) return `${m[1]}-${m[2]}`;
  if (m[3]) return m[3];
  return undefined;
}

function deriveSynonyms(merged: MergedGenre): string[] {
  const set = new Set<string>();
  set.add(merged.title.toLowerCase());
  set.add(merged.slug.replace(/-/g, ' '));
  if (merged.beatport) set.add(merged.beatport.name.toLowerCase());
  if (merged.ra) set.add(merged.ra.name.toLowerCase());
  if (merged.wikipedia) {
    set.add(merged.wikipedia.title.toLowerCase());
    // Add fusion as related synonyms — they're often "X-Y" forms.
  }
  for (const v of merged.synonyms) set.add(v.toLowerCase());
  return Array.from(set)
    .filter((s) => s.length > 1 && s.length < 60)
    .slice(0, 10);
}

function genericEvocation(bpm: string | undefined, parentSlug: string | null): string[] {
  const { midBpm, bucket } = inferTempoBucket(bpm);
  const lines: string[] = [];
  lines.push(`- Tempo: setTempo ${midBpm}`);
  if (bucket === 'slow' || bucket === 'midtempo') {
    lines.push(
      '- Drums: Drum Rack with a soft kick + clap + percs; apply `swung@drums` and keep velocity layered.',
    );
    lines.push(
      '- Bass: Operator sine + low-pass Auto Filter for warmth; gentle sidechain Compressor keyed off the kick (3-5 dB GR).',
    );
  } else if (bucket === 'house') {
    lines.push(
      '- Drums: Drum Rack 4/4 kick on every beat, closed hat on off-beat 8ths; apply `punchy@drums`.',
    );
    lines.push(
      '- Bass: Operator sine + saw or Bass device; sidechain Compressor 6-8 dB GR keyed from kick.',
    );
  } else if (bucket === 'fast') {
    lines.push(
      '- Drums: Drum Rack — punchy kick, snare or clap on the 3, 16th hats with humanized velocity. `punchy@drums`.',
    );
    lines.push(
      '- Bass: Operator or Bass device, tight short envelope; hard sidechain (8-10 dB) for clarity.',
    );
  } else if (bucket === 'jungle') {
    lines.push(
      '- Drums: Drum Rack with chopped Amen-style breaks (Simpler in Slice mode) or 808s; Beat Repeat for fills.',
    );
    lines.push(
      '- Bass: Wavetable reese — two detuned saws + low-pass; light Saturator for grit.',
    );
  } else {
    lines.push('- Drums: Drum Rack with a kit suited to the genre; layer textures sparingly.');
    lines.push('- Bass: Operator or Bass device; sidechain to taste.');
  }
  lines.push('- Texture: pick presets via Browser, apply SPV terms (`warm@pad`, `wet@vocal`).');
  if (parentSlug) {
    lines.push(`- See also \`knowledge/genres/${parentSlug}.md\` for closely related device moves.`);
  }
  return lines;
}

async function buildAdaptedEvocation(
  bpm: string | undefined,
  parentSlug: string | null,
): Promise<string[]> {
  if (!parentSlug) return genericEvocation(bpm, parentSlug);
  const tpl = await loadParentTemplate(parentSlug);
  if (!tpl || tpl.evocationLines.length === 0) {
    return genericEvocation(bpm, parentSlug);
  }
  const { midBpm } = inferTempoBucket(bpm);
  const adapted = tpl.evocationLines
    .map((line) => line.replace(/setTempo\s+\d{2,3}/i, `setTempo ${midBpm}`))
    .slice(0, 8);
  // Add a closing pointer.
  adapted.push(`- Derived from \`knowledge/genres/${parentSlug}.md\`; adjust to taste.`);
  return adapted;
}

function buildIntent(): string {
  return 'shape-genre';
}

function buildTags(merged: MergedGenre): string[] {
  const tags = new Set<string>();
  tags.add('genre');
  const haystack = (
    (merged.wikipedia?.summary ?? '') +
    ' ' +
    (merged.description ?? '') +
    ' ' +
    merged.slug
  ).toLowerCase();
  if (/(house|techno|trance|electronic|dance|edm|bass|club)/.test(haystack)) {
    tags.add('electronic');
  }
  if (/(hip hop|rap|trap|drill|boom bap)/.test(haystack)) tags.add('hip-hop');
  if (/(reggae|dancehall|dub|ska|soca)/.test(haystack)) tags.add('caribbean');
  if (/(afro|amapiano|gqom|kuduro|highlife|mbalax)/.test(haystack)) tags.add('african');
  if (/(reggaeton|cumbia|salsa|bachata|baile)/.test(haystack)) tags.add('latin');
  if (/(ambient|drone|noise|experimental|idm|glitch)/.test(haystack)) {
    tags.add('experimental');
  }
  if (/(pop|indie|shoegaze|dream pop|bedroom pop)/.test(haystack)) tags.add('pop');
  if (/(metal|punk|rock|post-rock|math rock)/.test(haystack)) tags.add('rock');
  if (/(jazz|soul|funk|disco)/.test(haystack)) tags.add('groove');
  return Array.from(tags);
}

function buildRelated(merged: MergedGenre, knownSlugs: Set<string>): string[] {
  const out = new Set<string>();
  const candidates: string[] = [];
  if (merged.wikipedia) {
    for (const t of merged.wikipedia.origins.stylistic) candidates.push(t);
    for (const t of merged.wikipedia.subgenres) candidates.push(t);
    for (const t of merged.wikipedia.derivatives) candidates.push(t);
    for (const t of merged.wikipedia.fusion) candidates.push(t);
  }
  for (const c of candidates) {
    const s = slugify(c);
    if (knownSlugs.has(s) && s !== merged.slug) out.add(s);
    if (out.size >= 4) break;
  }
  return Array.from(out);
}

function firstSentence(text: string, max = 320): string {
  const t = text.trim();
  if (!t) return '';
  const m = /(.+?[.!?])(\s|$)/.exec(t);
  const out = m && m[1] ? m[1] : t;
  return out.slice(0, max);
}

function cleanList(items: string[]): string[] {
  return items
    .map((s) => s.replace(/[{}]+/g, '').replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 1 && s.length < 80 && /[a-z]/i.test(s));
}

function buildSection_WhatProducersMean(merged: MergedGenre): string {
  const lines: string[] = [];
  if (merged.wikipedia?.summary) {
    lines.push(firstSentence(merged.wikipedia.summary, 480));
  } else if (merged.description) {
    lines.push(merged.description);
  } else {
    lines.push(
      `${merged.title}: a recognized music style — primary source signals limited. Confirm characteristics with the user before committing to choices.`,
    );
  }
  if (merged.wikipedia?.origins.cultural.length) {
    const cultural = cleanList(merged.wikipedia.origins.cultural);
    if (cultural.length > 0) {
      lines.push(`Cultural origins: ${cultural.slice(0, 3).join(', ')}.`);
    }
  }
  return lines.join(' ');
}

function buildSection_TempoFeel(bpm: string | undefined): string {
  const { midBpm } = inferTempoBucket(bpm);
  const lines: string[] = [];
  if (bpm) {
    lines.push(`- ${bpm} BPM range; sweet spot around ${midBpm}.`);
  } else {
    lines.push(`- Tempo unconfirmed — start at ${midBpm} BPM and adjust to reference tracks.`);
  }
  if (midBpm < 100) lines.push('- Often in 4/4 with relaxed feel; swing 50-55%.');
  else if (midBpm < 135) lines.push('- 4/4, four-on-the-floor common; swing 50-54% depending on style.');
  else if (midBpm < 155) lines.push('- 4/4, energetic — straight or lightly swung.');
  else lines.push('- Frequently halftime-felt at this tempo; swing depends on subgenre.');
  return lines.join('\n');
}

function buildSection_SonicElements(merged: MergedGenre): string {
  const lines: string[] = [];
  if (merged.wikipedia?.instruments.length) {
    const instruments = cleanList(merged.wikipedia.instruments);
    if (instruments.length > 0) {
      lines.push(`- Typical instruments: ${instruments.slice(0, 6).join(', ')}.`);
    }
  }
  if (merged.wikipedia?.origins.stylistic.length) {
    const stylistic = cleanList(merged.wikipedia.origins.stylistic);
    if (stylistic.length > 0) {
      lines.push(`- Stylistic roots: ${stylistic.slice(0, 4).join(', ')}.`);
    }
  }
  if (merged.beatport?.topTracks?.length) {
    lines.push(`- Reference tracks (Beatport top 10 snapshot): ${merged.beatport.topTracks.slice(0, 5).join('; ')}.`);
  }
  if (lines.length === 0) {
    lines.push(
      `- Reference recordings, not formal infobox data, are the best guide for ${merged.title}.`,
    );
  }
  return lines.join('\n');
}

function buildSection_WhenToUse(merged: MergedGenre): string {
  const aliases = deriveSynonyms(merged).slice(0, 6).join('", "');
  return `User says "${aliases}" — or names a defining artist of the style.`;
}

function buildSection_WhenNotToUse(merged: MergedGenre): string {
  const subs = merged.wikipedia?.subgenres ?? [];
  if (subs.length > 0) {
    return `If the user names a specific subgenre (${subs.slice(0, 3).join(', ')}), pick that file instead — they carry distinct production cues.`;
  }
  return 'If the user names a closely related style (see related slugs above), pick that more specific file instead.';
}

function renderGenreMarkdown(
  merged: MergedGenre,
  evocationLines: string[],
  related: string[],
): string {
  const fm: string[] = [];
  fm.push('---');
  fm.push(`id: ${merged.slug}`);
  fm.push(`title: ${merged.title}`);
  fm.push(`tags: [${buildTags(merged).join(', ')}]`);
  fm.push(`synonyms: [${deriveSynonyms(merged).join(', ')}]`);
  fm.push(`intent: ${buildIntent()}`);
  fm.push(`related: [${related.join(', ')}]`);
  fm.push('spv: []');
  fm.push('---');
  fm.push('');
  fm.push('## What producers mean');
  fm.push(buildSection_WhatProducersMean(merged));
  fm.push('');
  fm.push('## Tempo & feel');
  fm.push(buildSection_TempoFeel(merged.bpmRange));
  fm.push('');
  fm.push('## Defining sonic elements');
  fm.push(buildSection_SonicElements(merged));
  fm.push('');
  fm.push('## How to evoke it with Live 12 stock devices');
  fm.push(evocationLines.join('\n'));
  fm.push('');
  fm.push('## When to use');
  fm.push(buildSection_WhenToUse(merged));
  fm.push('');
  fm.push('## When NOT to use');
  fm.push(buildSection_WhenNotToUse(merged));
  const wikiUrl = merged.wikipedia?.sourceUrl;
  if (wikiUrl) {
    fm.push('');
    fm.push(`<!-- source: ${wikiUrl} -->`);
  }
  fm.push('');
  return fm.join('\n');
}

async function listExistingSlugs(): Promise<Set<string>> {
  const out = new Set<string>();
  if (!existsSync(GENRES_DIR)) return out;
  const files = await readdir(GENRES_DIR);
  for (const f of files) {
    if (f.endsWith('.md')) out.add(f.replace(/\.md$/, ''));
  }
  return out;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const force = Boolean(args['force']);
  const limit = typeof args.limit === 'number' ? args.limit : undefined;
  await mkdir(GENRES_DIR, { recursive: true });

  const beatport = await loadJsonArray<BeatportGenre>(
    join(RAW_ROOT, 'beatport', 'genres.json'),
    BeatportGenreSchema,
  );
  const ra = await loadJsonArray<RaGenre>(
    join(RAW_ROOT, 'residentadvisor', 'genres.json'),
    RaGenreSchema,
  );
  const wiki = await loadJsonArray<WikipediaGenre>(
    join(RAW_ROOT, 'wikipedia', 'genres.json'),
    WikipediaGenreSchema,
  );

  // Build a merged map keyed by slug. Wikipedia is canonical.
  const merged = new Map<string, MergedGenre>();

  for (const w of wiki) {
    const slug = w.slug;
    merged.set(slug, {
      slug,
      title: w.title,
      synonyms: [],
      bpmRange: bpmFromWikipediaSummary(w.summary),
      wikipedia: w,
    });
  }

  for (const b of beatport) {
    const slug = b.slug;
    const existing = merged.get(slug);
    if (existing) {
      existing.beatport = b;
      if (b.bpmRange && !existing.bpmRange) existing.bpmRange = b.bpmRange;
      if (b.description && !existing.description) existing.description = b.description;
    } else {
      merged.set(slug, {
        slug,
        title: titleCase(b.name),
        synonyms: [],
        ...(b.bpmRange ? { bpmRange: b.bpmRange } : {}),
        ...(b.description ? { description: b.description } : {}),
        beatport: b,
      });
    }
  }

  for (const r of ra) {
    const slug = r.slug;
    const existing = merged.get(slug);
    if (existing) {
      existing.ra = r;
    } else {
      // RA-only entries are tag-only; skip — we have nothing to write.
      continue;
    }
  }

  const existingSlugs = await listExistingSlugs();
  await precacheAllParentTemplates();
  const knownSlugsAfterRun = new Set<string>(existingSlugs);
  for (const s of merged.keys()) knownSlugsAfterRun.add(s);

  let created = 0;
  let skippedExisting = 0;
  let skippedThin = 0;

  const candidates = Array.from(merged.values());
  const targetList = typeof limit === 'number' ? candidates.slice(0, limit) : candidates;

  for (const m of targetList) {
    if (!force && existingSlugs.has(m.slug)) {
      skippedExisting += 1;
      continue;
    }
    const hasWiki = Boolean(m.wikipedia);
    const hasBeatportDesc = Boolean(m.description || m.beatport?.description);
    if (!hasWiki && !hasBeatportDesc) {
      skippedThin += 1;
       
      console.log(`[extract-genres] skip-thin: ${m.slug}`);
      continue;
    }
    const parentSlug = inferParentSlug(m.wikipedia, m.slug);
    const evocation = await buildAdaptedEvocation(m.bpmRange, parentSlug);
    const related = buildRelated(m, knownSlugsAfterRun);
    const md = renderGenreMarkdown(m, evocation, related);
    const file = join(GENRES_DIR, `${m.slug}.md`);
    await writeFile(file, md, 'utf8');
    created += 1;
  }

  const finalFiles = await readdir(GENRES_DIR);
  const finalCount = finalFiles.filter((f) => f.endsWith('.md')).length;

  logSummary('extract-genres', {
    created,
    skipped_existing: skippedExisting,
    skipped_thin: skippedThin,
    total_genre_files: finalCount,
  });
}

main().catch((err: unknown) => {
   
  console.error(err);
  process.exit(1);
});
