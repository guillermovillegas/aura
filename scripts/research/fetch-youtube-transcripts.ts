/**
 * fetch-youtube-transcripts.ts — YouTube auto-transcript scraper.
 *
 * Status: SCAFFOLD. A real implementation needs a transcript library
 * (`youtube-transcript` or `youtubei.js`) which is not currently a
 * dependency of this repo. The script is wired up to a curated channel
 * list and runs in dry-run mode by default — pass --live after installing
 * one of those libs and wiring up the fetch.
 *
 *   npm i -D youtube-transcript
 *   tsx scripts/research/fetch-youtube-transcripts.ts --max=10 --live
 *
 * Until then, --dry-run (the default behaviour) logs which channels and
 * search terms would be hit so the user can sanity-check the plan.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  RAW_ROOT,
  logSummary,
  parseArgs,
  saveRaw,
  slugify,
} from './_shared.ts';

const SOURCE = 'youtube';

interface ChannelQuery {
  channel: string;
  terms: string[];
}

const CURATED: ChannelQuery[] = [
  { channel: 'Andrew Huang', terms: ['sound design', 'mixing tips', 'compression'] },
  { channel: 'In The Mix', terms: ['ableton tutorial', 'eq tutorial', 'sidechain'] },
  { channel: 'Reid Stefan', terms: ['vocal mixing', 'auto-tune', 'lo-fi vocals'] },
  { channel: 'You Suck at Producing', terms: ['drum bus', 'arrangement', 'mixing'] },
];

interface TranscriptFetcher {
  fetch: (channel: string, term: string) => Promise<Array<{ videoId: string; title: string; text: string }>>;
}

// Plug a real implementation in here once a transcript library is added.
const fetcher: TranscriptFetcher | null = null;

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const live = args.live === true || args.live === 'true';
  const perChannel = Math.max(1, Math.floor(args.max / CURATED.length));

  if (!live || !fetcher) {
    for (const c of CURATED) {
      for (const term of c.terms.slice(0, perChannel)) {
        // eslint-disable-next-line no-console
        console.log(`[dry-run] would search "${c.channel}" / "${term}"`);
      }
    }
    logSummary(SOURCE, {
      channels: CURATED.length,
      dry_run: 1,
      note: 0,
    });
    // eslint-disable-next-line no-console
    console.log(
      `[${SOURCE}] install a transcript library (youtube-transcript or youtubei.js) and wire \`fetcher\` to enable live mode.`,
    );
    return;
  }

  let written = 0;
  let skipped = 0;
  let failures = 0;
  // Cast satisfies the TS narrowing — guarded above.
  const live_fetcher: TranscriptFetcher = fetcher;
  for (const c of CURATED) {
    for (const term of c.terms.slice(0, perChannel)) {
      try {
        const hits = await live_fetcher.fetch(c.channel, term);
        for (const h of hits) {
          const id = slugify(`yt-${h.videoId}`);
          const cachePath = join(RAW_ROOT, SOURCE, `${id}.json`);
          if (!args.refresh && existsSync(cachePath)) {
            skipped += 1;
            continue;
          }
          await saveRaw(SOURCE, id, {
            url: `https://www.youtube.com/watch?v=${h.videoId}`,
            fetched_at: new Date().toISOString(),
            title: h.title,
            body: h.text,
            meta: { channel: c.channel, term },
          });
          written += 1;
        }
      } catch (err) {
        failures += 1;
        // eslint-disable-next-line no-console
        console.warn(`youtube search failed (${c.channel}/${term}):`, err);
      }
    }
  }
  logSummary(SOURCE, { written, skipped, failures });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
