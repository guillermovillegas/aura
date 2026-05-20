/**
 * fetch-splice-glossary.ts — Splice blog glossary scraper.
 *
 * Status: SCAFFOLD. Splice's blog (splice.com/blog) does not expose a
 * stable glossary index — terms are scattered across articles tagged
 * "music-theory" or similar. A full implementation would need to either
 * (a) use Splice's site-search HTML (returns a JS-rendered SPA — not
 * scrapeable without a headless browser) or (b) hand-curate a seed list
 * of glossary article URLs.
 *
 * For now we ship the seed-list approach. Edit SEED_URLS below to grow
 * the corpus. Pass --dry-run to log what WOULD be fetched without writing.
 *
 * Usage: tsx scripts/research/fetch-splice-glossary.ts --max=10 --dry-run
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  RAW_ROOT,
  extractTitle,
  htmlToText,
  logSummary,
  parseArgs,
  politeFetch,
  saveRaw,
  slugify,
} from './_shared.ts';

const SOURCE = 'splice';

// TODO(2026-05-20): replace with a maintained seed list (or implement a
// headless crawler if Splice ever exposes a static index). See
// docs/research/splice-catalog-access.md — the GraphQL endpoint covers
// the sample catalog but not the blog/glossary.
const SEED_URLS: string[] = [
  'https://splice.com/blog/music-production-terms/',
  'https://splice.com/blog/music-theory-basics/',
  'https://splice.com/blog/sampling-terms/',
];

function extractArticleText(html: string): string {
  const article = /<article[\s\S]*?<\/article>/i.exec(html);
  return htmlToText(article?.[0] ?? html);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const urls = SEED_URLS.slice(0, args.max);
  if (args.dryRun) {
    for (const u of urls) {
      console.log(`[dry-run] would fetch ${u}`);
    }
    logSummary(SOURCE, { discovered: urls.length, dry_run: 1 });
    return;
  }

  let written = 0;
  let skipped = 0;
  let failures = 0;
  for (const url of urls) {
    const slug = slugify(url.replace('https://splice.com/blog/', ''));
    const id = `splice-${slug}`;
    const cachePath = join(RAW_ROOT, SOURCE, `${id}.json`);
    if (!args.refresh && existsSync(cachePath)) {
      skipped += 1;
      continue;
    }
    try {
      const page = await politeFetch(url);
      if (page.status !== 200) {
        failures += 1;
        continue;
      }
      const body = extractArticleText(page.body);
      if (body.length < 100) {
        failures += 1;
        continue;
      }
      await saveRaw(SOURCE, id, {
        url,
        fetched_at: new Date().toISOString(),
        title: extractTitle(page.body) || slug,
        body,
      });
      written += 1;
    } catch (err) {
      failures += 1;
      console.warn(`splice article failed: ${url}`, err);
    }
  }
  logSummary(SOURCE, { discovered: urls.length, written, skipped, failures });
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
