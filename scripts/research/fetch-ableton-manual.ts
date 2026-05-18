/**
 * fetch-ableton-manual.ts — crawl Ableton's online Live 12 manual.
 *
 * Strategy:
 *   1. GET the manual index, scrape internal hrefs that match the
 *      /en/live-manual/12/<slug>/ pattern.
 *   2. For each, GET the page, extract <main>/<article>, htmlToText().
 *   3. Save under research/raw/ableton-manual/.
 *
 * Robots: Ableton's robots.txt allows the manual. We still rate-limit to
 * 1 req/sec via _shared.ts.
 *
 * Status: functional for index + page-text. The selector heuristics are
 * intentionally tolerant — if Ableton changes layout we fall back to the
 * full <body> text rather than failing.
 *
 * Usage: tsx scripts/research/fetch-ableton-manual.ts --max=20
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

const SOURCE = 'ableton-manual';
const INDEX_URL = 'https://www.ableton.com/en/live-manual/12/';
const ORIGIN = 'https://www.ableton.com';

function discoverLinks(html: string): string[] {
  const found = new Set<string>();
  const re = /href="(\/en\/live-manual\/12\/[a-z0-9-]+\/?)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const path = m[1];
    if (typeof path === 'string') found.add(ORIGIN + path);
  }
  return Array.from(found);
}

function extractMainContent(html: string): string {
  const main = /<main[\s\S]*?<\/main>/i.exec(html);
  const article = /<article[\s\S]*?<\/article>/i.exec(html);
  const chunk = main?.[0] ?? article?.[0] ?? html;
  return htmlToText(chunk);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const index = await politeFetch(INDEX_URL);
  if (index.status !== 200) {
    throw new Error(`ableton index ${index.status}`);
  }
  const urls = discoverLinks(index.body).slice(0, args.max);
  let written = 0;
  let skipped = 0;
  let failures = 0;
  for (const url of urls) {
    const slug = slugify(url.replace(`${ORIGIN}/en/live-manual/12/`, ''));
    const id = `ableton-${slug}`;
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
      const body = extractMainContent(page.body);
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
      // eslint-disable-next-line no-console
      console.warn(`ableton page failed: ${url}`, err);
    }
  }
  logSummary(SOURCE, { discovered: urls.length, written, skipped, failures });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
