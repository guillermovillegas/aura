/**
 * extract.ts — bridge raw research text into knowledge/*.md DRAFTS.
 *
 * Usage:
 *   tsx scripts/research/extract.ts --source=ableton-manual --category=techniques --limit=10
 *
 * Behaviour:
 *   1. Iterate research/raw/<source>/*.json.
 *   2. Call Anthropic Messages API to synthesize one schema-conformant JSON
 *      object per file. The prompt explicitly forbids verbatim copying.
 *   3. Validate the JSON with Zod against the corpus schema.
 *   4. Write to knowledge/<category>/<id>.md if missing, else
 *      knowledge/<category>/<id>.draft.md. Never overwrites originals.
 *   5. Print a summary.
 *
 * ANTHROPIC_API_KEY must be set. No live network in unit tests.
 */

import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import {
  KNOWLEDGE_ROOT,
  KnowledgeDraftSchema,
  listRaw,
  logSummary,
  parseArgs,
  readRaw,
  renderMarkdown,
  type KnowledgeDraft,
  type RawRecord,
  ensureDir,
} from './_shared.ts';

const EXTRACT_MODEL = process.env.AURA_EXTRACT_MODEL ?? 'claude-sonnet-4-5';

const SYSTEM_PROMPT = `You convert raw research text into Aura's knowledge corpus schema.

Aura is a Tauri+React music-production companion. The corpus grounds an
agent in producer vocabulary. Every entry has YAML frontmatter and four
prose sections.

Hard rules:
- Output ONLY a single JSON object. No prose, no code fences, no commentary.
- NEVER reproduce text verbatim from the source. Synthesize in your own
  words. Cite the idea, not the wording.
- Recipes in "how_to_achieve" must use Live 12 Suite stock devices ONLY
  (EQ Eight, Saturator, Glue Compressor, Compressor, Drum Bus, Echo,
  Reverb, Hybrid Reverb, Auto Filter, Auto Pan, Utility, Chorus-Ensemble,
  Phaser-Flanger, Redux, Erosion, Cabinet, Pedal, Spectral Resonator,
  Roar, Meld, Drift, Wavetable, Operator, Sampler, Simpler, Drum Rack,
  Convolution Reverb Pro, Beat Repeat, Frequency Shifter, Vinyl Distortion).
  No third-party plugins.
- Match the JSON schema exactly. Frontmatter id must be kebab-case.

JSON schema:
{
  "frontmatter": {
    "id": "<kebab-case>",
    "title": "<human title>",
    "tags": ["..."],
    "synonyms": ["..."],
    "intent": "<one of: shape-character | fix-problem | arrangement | mixing | mastering | sound-design | workflow | reference>",
    "related": ["<other ids>"],
    "spv": ["<adjective@target, e.g. warm@bass>"]
  },
  "what_producers_mean": "2-4 sentences distinguishing this from adjacent concepts",
  "how_to_achieve": "bullet list (markdown '-') of specific Live 12 stock device parameter moves",
  "when_to_use": "1-2 sentences",
  "when_not_to_use": "1-2 sentences, common mistakes",
  "source_url": "<the input url, optional>"
}`;

const AnthropicResponseSchema = z.object({
  content: z.array(
    z.object({
      type: z.string(),
      text: z.string().optional(),
    }),
  ),
});

interface ExtractOptions {
  source: string;
  category: string;
  limit: number;
  apiKey: string;
}

async function callAnthropic(record: RawRecord, opts: ExtractOptions): Promise<string> {
  const userPrompt =
    `Source URL: ${record.url}\n` +
    `Source title: ${record.title}\n\n` +
    `--- RAW TEXT (do not copy verbatim) ---\n` +
    record.body.slice(0, 20_000);

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': opts.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: EXTRACT_MODEL,
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });
  if (!res.ok) {
    throw new Error(`anthropic api ${res.status}: ${await res.text()}`);
  }
  const json: unknown = await res.json();
  const parsed = AnthropicResponseSchema.parse(json);
  const text = parsed.content.find((c) => c.type === 'text')?.text;
  if (!text) throw new Error('no text content in anthropic response');
  return text;
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/.exec(trimmed);
  const candidate = fence?.[1]?.trim() ?? trimmed;
  return JSON.parse(candidate);
}

export async function extractOne(
  record: RawRecord,
  opts: ExtractOptions,
): Promise<{ draft: KnowledgeDraft; outPath: string; isDraft: boolean }> {
  const raw = await callAnthropic(record, opts);
  const obj = extractJson(raw);
  const draft = KnowledgeDraftSchema.parse(obj);
  const dir = join(KNOWLEDGE_ROOT, opts.category);
  await ensureDir(dir);
  const finalPath = join(dir, `${draft.frontmatter.id}.md`);
  const draftPath = join(dir, `${draft.frontmatter.id}.draft.md`);
  const isDraft = existsSync(finalPath);
  const outPath = isDraft ? draftPath : finalPath;
  await writeFile(outPath, renderMarkdown(draft), 'utf8');
  return { draft, outPath, isDraft };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const source = typeof args.source === 'string' ? args.source : undefined;
  const category = typeof args.category === 'string' ? args.category : undefined;
  const limit = typeof args.limit === 'number' ? args.limit : 10;

  if (!source || !category) {
    // eslint-disable-next-line no-console
    console.error('usage: tsx scripts/research/extract.ts --source=<src> --category=<cat> [--limit=10] [--dry-run]');
    process.exit(2);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey && !args.dryRun) {
    // eslint-disable-next-line no-console
    console.error('ANTHROPIC_API_KEY not set. Use --dry-run to list inputs.');
    process.exit(2);
  }

  const files = (await listRaw(source)).slice(0, limit);
  let written = 0;
  let drafts = 0;
  let skipped = 0;
  let rejected = 0;

  for (const file of files) {
    try {
      const record = await readRaw(file);
      if (args.dryRun) {
        // eslint-disable-next-line no-console
        console.log(`[dry-run] would extract ${file} (${record.title})`);
        continue;
      }
      const result = await extractOne(record, {
        source,
        category,
        limit,
        apiKey: apiKey as string,
      });
      if (result.isDraft) {
        drafts += 1;
        // eslint-disable-next-line no-console
        console.log(`draft   ${result.outPath} (final exists; diff with knowledge/${category}/${result.draft.frontmatter.id}.md)`);
      } else {
        written += 1;
        // eslint-disable-next-line no-console
        console.log(`wrote   ${result.outPath}`);
      }
    } catch (err) {
      const isSkip = err instanceof Error && err.message.includes('already exists');
      if (isSkip) skipped += 1;
      else rejected += 1;
      // eslint-disable-next-line no-console
      console.error(`reject  ${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  logSummary('extract', { written, drafts, skipped, rejected });
}

const invokedFromCli = import.meta.url === `file://${process.argv[1]}`;
if (invokedFromCli) {
  main().catch((err: unknown) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });
}
