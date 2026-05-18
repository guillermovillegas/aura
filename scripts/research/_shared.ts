/**
 * Shared helpers for research crawlers.
 *
 * - Per-domain rate limiting (>= 1 req/sec to any host).
 * - Raw-file write/skip helpers (idempotent re-runs).
 * - Minimal HTML -> text extraction without external deps (cheerio not in
 *   devDeps in this repo, so we use a tolerant regex-based stripper).
 * - Tiny CLI arg parser.
 * - Slugify + corpus schema.
 *
 * All I/O boundaries are validated with Zod. No `any`.
 */

import { mkdir, stat, writeFile, readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// ---------- paths ----------

export const REPO_ROOT = resolve(fileURLToPath(import.meta.url), '../../..');
export const RAW_ROOT = join(REPO_ROOT, 'research', 'raw');
export const KNOWLEDGE_ROOT = join(REPO_ROOT, 'knowledge');

// ---------- delay / rate limit ----------

export function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

const lastHitByHost = new Map<string, number>();
const MIN_INTERVAL_MS = 1000;

/**
 * Wait until at least MIN_INTERVAL_MS has elapsed since the last call for
 * this host, then record the current time.
 */
export async function rateLimit(url: string): Promise<void> {
  const host = new URL(url).host;
  const now = Date.now();
  const last = lastHitByHost.get(host) ?? 0;
  const wait = Math.max(0, last + MIN_INTERVAL_MS - now);
  if (wait > 0) await delay(wait);
  lastHitByHost.set(host, Date.now());
}

// ---------- fetch with rate limit ----------

export interface FetchOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function politeFetch(
  url: string,
  opts: FetchOptions = {},
): Promise<{ status: number; body: string; contentType: string | null }> {
  await rateLimit(url);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 30_000);
  try {
    const res = await fetch(url, {
      headers: {
        'user-agent': 'aura-research-crawler/0.1 (+https://github.com/aura)',
        accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
        ...opts.headers,
      },
      signal: controller.signal,
    });
    const body = await res.text();
    return { status: res.status, body, contentType: res.headers.get('content-type') };
  } finally {
    clearTimeout(timeout);
  }
}

// ---------- raw file storage ----------

export const RawRecordSchema = z.object({
  url: z.string().url(),
  fetched_at: z.string(),
  title: z.string(),
  body: z.string(),
  meta: z.record(z.unknown()).optional(),
});
export type RawRecord = z.infer<typeof RawRecordSchema>;

export async function ensureDir(path: string): Promise<void> {
  await mkdir(path, { recursive: true });
}

/**
 * Returns true if the cached file exists and is younger than maxAgeMs.
 * If maxAgeMs is undefined the file is considered fresh whenever it exists.
 */
export async function isFresh(filePath: string, maxAgeMs?: number): Promise<boolean> {
  if (!existsSync(filePath)) return false;
  if (maxAgeMs === undefined) return true;
  const s = await stat(filePath);
  return Date.now() - s.mtimeMs < maxAgeMs;
}

export async function saveRaw(
  source: string,
  id: string,
  record: RawRecord,
): Promise<string> {
  const validated = RawRecordSchema.parse(record);
  const dir = join(RAW_ROOT, source);
  await ensureDir(dir);
  const file = join(dir, `${id}.json`);
  await writeFile(file, JSON.stringify(validated, null, 2), 'utf8');
  return file;
}

export async function listRaw(source: string): Promise<string[]> {
  const dir = join(RAW_ROOT, source);
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir);
  return entries.filter((f) => f.endsWith('.json')).map((f) => join(dir, f));
}

export async function readRaw(filePath: string): Promise<RawRecord> {
  const text = await readFile(filePath, 'utf8');
  const parsed: unknown = JSON.parse(text);
  return RawRecordSchema.parse(parsed);
}

// ---------- HTML -> text ----------

const BLOCK_TAGS = new Set([
  'p',
  'div',
  'br',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'section',
  'article',
  'header',
  'footer',
  'tr',
]);

/**
 * Strip script/style/nav/comments, replace block tags with newlines, then
 * decode a handful of common entities. Good enough for crawl + later LLM
 * synthesis — not for rendering.
 */
export function htmlToText(html: string): string {
  let s = html;
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/<(script|style|noscript|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<\/?([a-zA-Z0-9]+)[^>]*>/g, (_m, tag: string) => {
    return BLOCK_TAGS.has(tag.toLowerCase()) ? '\n' : ' ';
  });
  s = s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_m, code: string) => String.fromCharCode(Number(code)));
  s = s.replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n');
  return s.trim();
}

export function extractTitle(html: string): string {
  const m = /<title>([\s\S]*?)<\/title>/i.exec(html);
  if (!m || !m[1]) return '';
  return htmlToText(m[1]).slice(0, 200);
}

// ---------- slugify + frontmatter ----------

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const FrontmatterSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id must be kebab-case'),
  title: z.string().min(1),
  tags: z.array(z.string()).min(1),
  synonyms: z.array(z.string()),
  intent: z.string().min(1),
  related: z.array(z.string()),
  spv: z.array(z.string()),
});
export type Frontmatter = z.infer<typeof FrontmatterSchema>;

export const KnowledgeDraftSchema = z.object({
  frontmatter: FrontmatterSchema,
  what_producers_mean: z.string().min(20),
  how_to_achieve: z.string().min(20),
  when_to_use: z.string().min(5),
  when_not_to_use: z.string().min(5),
  source_url: z.string().url().optional(),
});
export type KnowledgeDraft = z.infer<typeof KnowledgeDraftSchema>;

export function renderMarkdown(draft: KnowledgeDraft): string {
  const fm = draft.frontmatter;
  const lines: string[] = [];
  lines.push('---');
  lines.push(`id: ${fm.id}`);
  lines.push(`title: ${fm.title}`);
  lines.push(`tags: [${fm.tags.join(', ')}]`);
  lines.push(`synonyms: [${fm.synonyms.join(', ')}]`);
  lines.push(`intent: ${fm.intent}`);
  lines.push(`related: [${fm.related.join(', ')}]`);
  lines.push(`spv: [${fm.spv.join(', ')}]`);
  lines.push('---');
  lines.push('');
  lines.push('## What producers mean');
  lines.push(draft.what_producers_mean.trim());
  lines.push('');
  lines.push('## How to achieve it in Live 12 stock devices');
  lines.push(draft.how_to_achieve.trim());
  lines.push('');
  lines.push('## When to use');
  lines.push(draft.when_to_use.trim());
  lines.push('');
  lines.push('## When NOT to use');
  lines.push(draft.when_not_to_use.trim());
  if (draft.source_url) {
    lines.push('');
    lines.push(`<!-- source: ${draft.source_url} -->`);
  }
  lines.push('');
  return lines.join('\n');
}

/**
 * Minimal YAML frontmatter parser — supports the simple shape used by the
 * corpus (string scalars and flow-style arrays `[a, b, c]`). Returns the
 * raw object so callers can validate with Zod.
 */
export function parseFrontmatter(md: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(md);
  if (!match || !match[1]) return { frontmatter: {}, body: md };
  const block = match[1];
  const body = match[2] ?? '';
  const out: Record<string, unknown> = {};
  for (const raw of block.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      const inner = value.slice(1, -1).trim();
      out[key] = inner.length === 0 ? [] : inner.split(',').map((s) => s.trim());
    } else {
      out[key] = value;
    }
  }
  return { frontmatter: out, body };
}

// ---------- CLI args ----------

export interface CliArgs {
  max: number;
  refresh: boolean;
  source?: string;
  category?: string;
  limit?: number;
  dryRun: boolean;
  [k: string]: string | number | boolean | undefined;
}

const TruthyStrings = new Set(['1', 'true', 'yes', 'y']);

export function parseArgs(argv: string[]): CliArgs {
  const out: CliArgs = { max: 20, refresh: false, dryRun: false };
  for (const a of argv) {
    if (!a.startsWith('--')) continue;
    const eq = a.indexOf('=');
    const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
    const raw = eq === -1 ? 'true' : a.slice(eq + 1);
    if (key === 'max' || key === 'limit') {
      const n = Number(raw);
      if (Number.isFinite(n)) out[key] = n;
    } else if (key === 'refresh' || key === 'dry-run' || key === 'dryRun') {
      const v = TruthyStrings.has(raw.toLowerCase());
      if (key === 'refresh') out.refresh = v;
      else out.dryRun = v;
    } else {
      out[key] = raw;
    }
  }
  return out;
}

export function logSummary(source: string, counts: Record<string, number>): void {
  const parts = Object.entries(counts).map(([k, v]) => `${k}=${v}`);
  // eslint-disable-next-line no-console
  console.log(`[${source}] ${parts.join(' ')}`);
}

// Re-exported for callers
export { dirname, join };
