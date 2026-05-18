/**
 * fetch-reddit-corpus.ts — pull curated discussion threads from Reddit's
 * public JSON API (the `.json` suffix needs no auth).
 *
 * Usage: tsx scripts/research/fetch-reddit-corpus.ts --max=20 --refresh=false
 *
 * We respect r/edmproduction et al. by ratelimiting to <= 1 req/sec and
 * setting a polite User-Agent. The list of (subreddit, query) pairs is
 * inline; edit it to broaden the crawl.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import {
  RAW_ROOT,
  logSummary,
  parseArgs,
  politeFetch,
  saveRaw,
  slugify,
} from './_shared.ts';

const SOURCE = 'reddit';

interface Query {
  subreddit: string;
  q: string;
}

const QUERIES: Query[] = [
  { subreddit: 'edmproduction', q: 'how do I make' },
  { subreddit: 'edmproduction', q: 'sound design' },
  { subreddit: 'edmproduction', q: 'mixing vocals' },
  { subreddit: 'WeAreTheMusicMakers', q: 'mastering chain' },
  { subreddit: 'makinghiphop', q: 'drum bus' },
  { subreddit: 'AbletonHelp', q: 'side chain' },
  { subreddit: 'AbletonHelp', q: 'glue compressor' },
  { subreddit: 'synthesizers', q: 'warm pad' },
];

const SearchResponseSchema = z.object({
  data: z.object({
    children: z.array(
      z.object({
        data: z.object({
          id: z.string(),
          title: z.string(),
          permalink: z.string(),
          selftext: z.string().optional().default(''),
          subreddit: z.string(),
          score: z.number().optional(),
        }),
      }),
    ),
  }),
});

const CommentsResponseSchema = z.array(z.unknown());

interface RedditComment {
  body: string;
  score?: number;
}

function extractComments(raw: unknown, max: number): RedditComment[] {
  if (!Array.isArray(raw) || raw.length < 2) return [];
  const listing = raw[1] as { data?: { children?: Array<{ data?: { body?: string; score?: number } }> } };
  const children = listing.data?.children ?? [];
  const out: RedditComment[] = [];
  for (const c of children) {
    const body = c.data?.body;
    if (typeof body === 'string' && body.length > 30) {
      out.push({ body, ...(typeof c.data?.score === 'number' ? { score: c.data.score } : {}) });
      if (out.length >= max) break;
    }
  }
  return out;
}

async function fetchThread(permalink: string): Promise<RedditComment[]> {
  const url = `https://www.reddit.com${permalink}.json?limit=20&sort=top`;
  const res = await politeFetch(url, { headers: { accept: 'application/json' } });
  if (res.status !== 200) return [];
  try {
    const parsed: unknown = JSON.parse(res.body);
    CommentsResponseSchema.parse(parsed);
    return extractComments(parsed, 10);
  } catch {
    return [];
  }
}

async function fetchSearch(q: Query, max: number): Promise<number> {
  const url =
    `https://www.reddit.com/r/${encodeURIComponent(q.subreddit)}/search.json` +
    `?q=${encodeURIComponent(q.q)}&restrict_sr=1&sort=top&t=year&limit=${max}`;
  const res = await politeFetch(url, { headers: { accept: 'application/json' } });
  if (res.status !== 200) {
    // eslint-disable-next-line no-console
    console.warn(`reddit search ${q.subreddit}/${q.q}: HTTP ${res.status}`);
    return 0;
  }
  const parsed = SearchResponseSchema.parse(JSON.parse(res.body));
  let written = 0;
  for (const child of parsed.data.children.slice(0, max)) {
    const post = child.data;
    const id = slugify(`reddit-${post.subreddit}-${post.id}`);
    const cachePath = join(RAW_ROOT, SOURCE, `${id}.json`);
    if (existsSync(cachePath)) continue;
    const comments = await fetchThread(post.permalink);
    const body =
      `${post.selftext}\n\n--- comments ---\n` +
      comments.map((c, i) => `(${i + 1}) ${c.body}`).join('\n\n');
    await saveRaw(SOURCE, id, {
      url: `https://www.reddit.com${post.permalink}`,
      fetched_at: new Date().toISOString(),
      title: post.title,
      body,
      meta: {
        subreddit: post.subreddit,
        score: post.score ?? 0,
        query: q.q,
      },
    });
    written += 1;
  }
  return written;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const perQuery = Math.max(1, Math.floor(args.max / QUERIES.length));
  let written = 0;
  let failures = 0;
  for (const q of QUERIES) {
    try {
      written += await fetchSearch(q, perQuery);
    } catch (err) {
      failures += 1;
      // eslint-disable-next-line no-console
      console.warn(`reddit query failed (${q.subreddit}/${q.q}):`, err);
    }
  }
  logSummary(SOURCE, { written, failures, queries: QUERIES.length });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
