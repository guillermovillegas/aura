/**
 * fetch-musiccaps.ts — download Google's MusicCaps dataset (HuggingFace
 * mirror) and split it into one raw record per row.
 *
 * MusicCaps is CC-BY-SA-4.0; we cache the CSV locally and emit a raw JSON
 * file per caption so the extractor treats it like any other source.
 *
 * Usage: tsx scripts/research/fetch-musiccaps.ts --max=50 --refresh=false
 */

import { writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  RAW_ROOT,
  ensureDir,
  isFresh,
  logSummary,
  parseArgs,
  politeFetch,
  saveRaw,
  slugify,
} from './_shared.ts';

const SOURCE = 'musiccaps';
const CSV_URL =
  'https://huggingface.co/datasets/google/MusicCaps/resolve/main/musiccaps-public.csv';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else if (ch === '"') {
      inQuotes = true;
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

async function loadCsv(refresh: boolean): Promise<string> {
  const cacheDir = join(RAW_ROOT, SOURCE);
  await ensureDir(cacheDir);
  const cachePath = join(cacheDir, '_dataset.csv');
  if (!refresh && (await isFresh(cachePath, ONE_DAY_MS * 30))) {
    return readFile(cachePath, 'utf8');
  }
  const res = await politeFetch(CSV_URL);
  if (res.status !== 200) {
    throw new Error(`musiccaps download failed: ${res.status}`);
  }
  await writeFile(cachePath, res.body, 'utf8');
  return res.body;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const csv = await loadCsv(args.refresh);
  const lines = csv.split(/\r?\n/).filter((l) => l.length > 0);
  if (lines.length === 0) throw new Error('empty csv');
  const header = parseCsvLine(lines[0] ?? '');
  const idxCaption = header.indexOf('caption');
  const idxYt = header.indexOf('ytid');
  if (idxCaption === -1 || idxYt === -1) {
    throw new Error(`unexpected csv header: ${header.join(',')}`);
  }

  let written = 0;
  let skipped = 0;
  for (const line of lines.slice(1, 1 + args.max)) {
    const cols = parseCsvLine(line);
    const ytid = cols[idxYt] ?? '';
    const caption = cols[idxCaption] ?? '';
    if (!ytid || !caption) {
      skipped += 1;
      continue;
    }
    const id = slugify(`musiccaps-${ytid}`);
    const cachePath = join(RAW_ROOT, SOURCE, `${id}.json`);
    if (!args.refresh && existsSync(cachePath)) {
      skipped += 1;
      continue;
    }
    await saveRaw(SOURCE, id, {
      url: `https://www.youtube.com/watch?v=${ytid}`,
      fetched_at: new Date().toISOString(),
      title: `MusicCaps ${ytid}`,
      body: caption,
      meta: { ytid },
    });
    written += 1;
  }
  logSummary(SOURCE, { written, skipped });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
