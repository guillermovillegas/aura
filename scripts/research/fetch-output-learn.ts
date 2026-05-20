/**
 * fetch-output-learn.ts — Output's learning blog scraper.
 *
 * Status: PARTIALLY SCAFFOLDED. Output (output.com) publishes long-form
 * articles under /blog/. They don't expose a category index that lists
 * every "learn" article, so we crawl the blog landing page for article
 * links and fall back to a seed list.
 *
 * Usage: tsx scripts/research/fetch-output-learn.ts --max=20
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

const SOURCE = 'output';
const INDEX_URL = 'https://output.com/blog';

// TODO(2026-05-20): refine once Output's blog structure is mapped.
// Currently we just take any /blog/<slug> link from the landing page,
// which over-collects (includes product announcements, hiring posts).
// Action: spider one full pass, audit the resulting taxonomy, then
// whitelist topic prefixes.
function discoverArticles(html: string): string[] {
  const set = new Set<string>();
  const re = /href="(\/blog\/[a-z0-9-]+\/?)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const path = m[1];
    if (typeof path === 'string' && path !== '/blog/') set.add(`https://output.com${path}`);
  }
  return Array.from(set);
}

function extractArticleText(html: string): string {
  const article = /<article[\s\S]*?<\/article>/i.exec(html);
  const main = /<main[\s\S]*?<\/main>/i.exec(html);
  return htmlToText(article?.[0] ?? main?.[0] ?? html);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const index = await politeFetch(INDEX_URL);
  if (index.status !== 200) {
    console.warn(`output index ${index.status} — nothing to crawl`);
    logSummary(SOURCE, { discovered: 0, failures: 1 });
    return;
  }
  const urls = discoverArticles(index.body).slice(0, args.max);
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
    const slug = slugify(url.replace('https://output.com/blog/', ''));
    const id = `output-${slug}`;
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
      if (body.length < 200) {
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
      console.warn(`output article failed: ${url}`, err);
    }
  }
  logSummary(SOURCE, { discovered: urls.length, written, skipped, failures });
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
