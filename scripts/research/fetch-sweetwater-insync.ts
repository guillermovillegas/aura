/**
 * fetch-sweetwater-insync.ts — Sweetwater InSync glossary crawler.
 *
 * Start at https://www.sweetwater.com/insync/category/glossary/, follow
 * pagination, scrape each term article. Save one raw record per term.
 *
 * Status: functional for the listing + article extraction. Pagination is
 * detected via "page/<N>/" links in the listing markup.
 *
 * Usage: tsx scripts/research/fetch-sweetwater-insync.ts --max=30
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

const SOURCE = 'sweetwater-insync';
const LIST_URL = 'https://www.sweetwater.com/insync/category/glossary/';

function discoverArticles(html: string): string[] {
  const set = new Set<string>();
  const re = /href="(https:\/\/www\.sweetwater\.com\/insync\/[a-z0-9-]+\/?)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const url = m[1];
    if (typeof url !== 'string') continue;
    if (url.includes('/category/') || url.includes('/page/')) continue;
    set.add(url);
  }
  return Array.from(set);
}

function discoverNextPages(html: string, max = 5): string[] {
  const set = new Set<string>();
  const re = /href="(https:\/\/www\.sweetwater\.com\/insync\/category\/glossary\/page\/\d+\/?)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    if (typeof m[1] === 'string') set.add(m[1]);
    if (set.size >= max) break;
  }
  return Array.from(set);
}

function extractArticleText(html: string): string {
  const article = /<article[\s\S]*?<\/article>/i.exec(html);
  return htmlToText(article?.[0] ?? html);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const listingPages = [LIST_URL];
  const first = await politeFetch(LIST_URL);
  if (first.status !== 200) throw new Error(`sweetwater list ${first.status}`);
  for (const p of discoverNextPages(first.body, 5)) listingPages.push(p);

  const articleUrls = new Set<string>(discoverArticles(first.body));
  for (const page of listingPages.slice(1)) {
    const r = await politeFetch(page);
    if (r.status === 200) for (const u of discoverArticles(r.body)) articleUrls.add(u);
  }

  const urls = Array.from(articleUrls).slice(0, args.max);
  let written = 0;
  let skipped = 0;
  let failures = 0;
  for (const url of urls) {
    const slug = slugify(url.replace('https://www.sweetwater.com/insync/', ''));
    const id = `sweetwater-${slug}`;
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
      // eslint-disable-next-line no-console
      console.warn(`sweetwater article failed: ${url}`, err);
    }
  }
  logSummary(SOURCE, { discovered: urls.length, written, skipped, failures });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
