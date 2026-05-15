import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { ProjectIRSchema } from '@/ir/schema';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const STARTERS = [
  { slug: 'lo-fi-loop', tempo: 78, tracks: 2 },
  { slug: 'boom-bap', tempo: 90, tracks: 3 },
  { slug: 'ambient-pad', tempo: 70, tracks: 2 },
  { slug: 'techno-sketch', tempo: 128, tracks: 3 },
] as const;

async function loadStarter(slug: string): Promise<unknown> {
  const path = resolve(ROOT, 'examples', `${slug}.aura`);
  const bytes = readFileSync(path);
  const zip = await JSZip.loadAsync(bytes);
  const file = zip.file('project.json');
  if (!file) throw new Error(`no project.json in ${slug}.aura`);
  const text = await file.async('string');
  return JSON.parse(text);
}

describe('starter projects', () => {
  for (const s of STARTERS) {
    it(`${s.slug} validates against ProjectIRSchema`, async () => {
      const raw = await loadStarter(s.slug);
      const parsed = ProjectIRSchema.parse(raw);
      expect(parsed.meta.tempo).toBe(s.tempo);
      expect(parsed.tracks).toHaveLength(s.tracks);
    });
  }

  it('starter files exist in src-tauri/resources/examples for bundling', () => {
    for (const s of STARTERS) {
      const path = resolve(ROOT, 'src-tauri', 'resources', 'examples', `${s.slug}.aura`);
      expect(() => readFileSync(path)).not.toThrow();
    }
  });
});
