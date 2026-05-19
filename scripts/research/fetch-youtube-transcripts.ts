/**
 * fetch-youtube-transcripts.ts — YouTube auto-transcript scraper.
 *
 * Uses two complementary libs:
 *   - youtubei.js (Innertube client) for video metadata (title, channel,
 *     duration). No API key required.
 *   - youtube-transcript for caption-track segments. The youtubei.js
 *     `getTranscript()` path currently returns HTTP 400 from YouTube's
 *     get_transcript endpoint, while youtube-transcript still works by
 *     pulling caption-track XML directly.
 *
 * Polite: 1 req/sec to youtube.com via the shared rateLimit helper, with
 * exponential backoff (max 3 retries) on transient failures.
 *
 * Output per video: research/raw/youtube/yt-<videoId>.json with
 *   {
 *     videoId, title, channel, durationSec,
 *     transcript: [{ startSec, text }],
 *     fetchedAt, url
 *   }
 *
 * Usage:
 *   tsx scripts/research/fetch-youtube-transcripts.ts \
 *     --videos=id1,id2,id3 [--live] [--force]
 *
 *   tsx scripts/research/fetch-youtube-transcripts.ts \
 *     --from-list=docs/research/youtube-production-channels.md [--live]
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Innertube } from 'youtubei.js';
import { YoutubeTranscript } from 'youtube-transcript';
import {
  RAW_ROOT,
  REPO_ROOT,
  delay,
  logSummary,
  parseArgs,
  rateLimit,
} from './_shared.ts';

const SOURCE = 'youtube';
const OUT_DIR = join(RAW_ROOT, SOURCE);
const RATE_LIMIT_URL = 'https://www.youtube.com/watch';

interface TranscriptSegment {
  startSec: number;
  text: string;
}

interface TranscriptRecord {
  videoId: string;
  title: string;
  channel: string;
  durationSec: number;
  transcript: TranscriptSegment[];
  fetchedAt: string;
  url: string;
}

interface FetchResult {
  status: 'written' | 'skipped-cached' | 'no-captions' | 'unavailable' | 'error';
  videoId: string;
  note?: string;
}

interface BasicInfo {
  title: string;
  channel: string;
  durationSec: number;
}

interface RawTranscriptItem {
  text: string;
  offset?: number;
  duration?: number;
  lang?: string;
}

function slugForVideo(videoId: string): string {
  return `yt-${videoId}`;
}

function cachePath(videoId: string): string {
  return join(OUT_DIR, `${slugForVideo(videoId)}.json`);
}

async function readCachedTranscriptCount(p: string): Promise<number> {
  try {
    const raw = await readFile(p, 'utf8');
    const parsed = JSON.parse(raw) as { transcript?: unknown };
    return Array.isArray(parsed.transcript) ? parsed.transcript.length : 0;
  } catch {
    return 0;
  }
}

function extractBasicInfo(info: unknown): BasicInfo {
  const out: BasicInfo = { title: '', channel: '', durationSec: 0 };
  if (!info || typeof info !== 'object') return out;
  const rec = info as Record<string, unknown>;
  const basic = rec['basic_info'];
  if (basic && typeof basic === 'object') {
    const b = basic as Record<string, unknown>;
    if (typeof b['title'] === 'string') out.title = b['title'];
    const author = b['author'];
    if (typeof author === 'string') out.channel = author;
    const d = b['duration'];
    if (typeof d === 'number') out.durationSec = d;
  }
  return out;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;#39;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function normalizeTranscript(raw: unknown): TranscriptSegment[] {
  if (!Array.isArray(raw)) return [];
  const out: TranscriptSegment[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const r = entry as RawTranscriptItem;
    if (typeof r.text !== 'string') continue;
    const text = decodeEntities(r.text).trim();
    if (text.length === 0) continue;
    // youtube-transcript returns offset in milliseconds.
    const startMs = typeof r.offset === 'number' ? r.offset : 0;
    out.push({ startSec: Math.round((startMs / 1000) * 100) / 100, text });
  }
  return out;
}

async function fetchOne(
  innertube: Innertube,
  videoId: string,
  opts: { force: boolean },
): Promise<FetchResult> {
  const p = cachePath(videoId);
  if (!opts.force && existsSync(p)) {
    const count = await readCachedTranscriptCount(p);
    if (count > 0) return { status: 'skipped-cached', videoId };
  }

  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await rateLimit(RATE_LIMIT_URL);

      // --- Metadata via Innertube ---
      let basic: BasicInfo = { title: '', channel: '', durationSec: 0 };
      try {
        const info = await innertube.getInfo(videoId);
        basic = extractBasicInfo(info);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/unavailable|private|removed|deleted|country|geo|age/i.test(msg)) {
          return { status: 'unavailable', videoId, note: msg.slice(0, 120) };
        }
        // Non-fatal — we can still try the transcript.
      }

      // --- Transcript via youtube-transcript ---
      await rateLimit(RATE_LIMIT_URL);
      let segments: TranscriptSegment[] = [];
      try {
        const raw = await YoutubeTranscript.fetchTranscript(videoId);
        segments = normalizeTranscript(raw);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          /transcript is disabled|no transcript|could not find|captions|TranscriptsDisabled|not available/i.test(
            msg,
          )
        ) {
          return { status: 'no-captions', videoId, note: msg.slice(0, 120) };
        }
        throw err;
      }
      if (segments.length === 0) {
        return { status: 'no-captions', videoId, note: 'transcript empty' };
      }

      const record: TranscriptRecord = {
        videoId,
        title: basic.title,
        channel: basic.channel,
        durationSec: basic.durationSec,
        transcript: segments,
        fetchedAt: new Date().toISOString(),
        url: `https://www.youtube.com/watch?v=${videoId}`,
      };
      await mkdir(OUT_DIR, { recursive: true });
      await writeFile(p, JSON.stringify(record, null, 2), 'utf8');
      return { status: 'written', videoId };
    } catch (err) {
      lastErr = err;
      // Exponential backoff: 1s, 2s, 4s
      await delay(1000 * Math.pow(2, attempt));
    }
  }
  const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
  return { status: 'error', videoId, note: msg.slice(0, 160) };
}

async function parseVideoIdsFromList(path: string): Promise<string[]> {
  const full = resolve(REPO_ROOT, path);
  if (!existsSync(full)) return [];
  const txt = await readFile(full, 'utf8');
  const ids: string[] = [];
  const seen = new Set<string>();
  const re = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(txt)) !== null) {
    const id = m[1];
    if (id && !seen.has(id)) {
      seen.add(id);
      ids.push(id);
    }
  }
  return ids;
}

function parseVideoList(raw: string | number | boolean | undefined): string[] {
  if (typeof raw !== 'string') return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[A-Za-z0-9_-]{11}$/.test(s));
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const live = args.live === true || args.live === 'true';
  const force =
    args.refresh === true || args.force === true || args.force === 'true';

  const explicit = parseVideoList(args.videos);
  const videoIds: string[] = explicit.slice();
  const fromList =
    typeof args['from-list'] === 'string' ? (args['from-list'] as string) : undefined;
  if (fromList) {
    const fromDoc = await parseVideoIdsFromList(fromList);
    for (const id of fromDoc) {
      if (!videoIds.includes(id)) videoIds.push(id);
    }
  }

  if (videoIds.length === 0) {
    // eslint-disable-next-line no-console
    console.log(
      `[${SOURCE}] no video IDs provided. Pass --videos=id1,id2 or --from-list=<path>.`,
    );
    return;
  }

  if (!live) {
    for (const id of videoIds) {
      // eslint-disable-next-line no-console
      console.log(`[dry-run] would fetch transcript for ${id}`);
    }
    logSummary(SOURCE, { planned: videoIds.length, dry_run: 1 });
    return;
  }

  await mkdir(OUT_DIR, { recursive: true });
  const innertube = await Innertube.create();

  const counts = {
    written: 0,
    skipped_cached: 0,
    no_captions: 0,
    unavailable: 0,
    error: 0,
  };

  for (const id of videoIds) {
    const r = await fetchOne(innertube, id, { force });
    // eslint-disable-next-line no-console
    console.log(`[${SOURCE}] ${id} -> ${r.status}${r.note ? ` (${r.note})` : ''}`);
    if (r.status === 'written') counts.written += 1;
    else if (r.status === 'skipped-cached') counts.skipped_cached += 1;
    else if (r.status === 'no-captions') counts.no_captions += 1;
    else if (r.status === 'unavailable') counts.unavailable += 1;
    else counts.error += 1;
  }

  logSummary(SOURCE, counts);
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
