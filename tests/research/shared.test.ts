import { describe, it, expect } from 'vitest';
import {
  FrontmatterSchema,
  KnowledgeDraftSchema,
  htmlToText,
  parseArgs,
  parseFrontmatter,
  renderMarkdown,
  slugify,
} from '../../scripts/research/_shared.ts';

describe('slugify', () => {
  it('lowercases and kebab-cases', () => {
    expect(slugify('Warm Vintage Character')).toBe('warm-vintage-character');
  });
  it('strips non-alphanumerics', () => {
    expect(slugify('  Hello, World!  ')).toBe('hello-world');
  });
  it('caps length', () => {
    const s = slugify('a'.repeat(200));
    expect(s.length).toBeLessThanOrEqual(80);
  });
});

describe('parseArgs', () => {
  it('defaults max=20, refresh=false', () => {
    const a = parseArgs([]);
    expect(a.max).toBe(20);
    expect(a.refresh).toBe(false);
  });
  it('parses --max=N', () => {
    expect(parseArgs(['--max=5']).max).toBe(5);
  });
  it('parses --refresh=true', () => {
    expect(parseArgs(['--refresh=true']).refresh).toBe(true);
  });
  it('parses string flags', () => {
    const a = parseArgs(['--source=reddit', '--category=techniques']);
    expect(a.source).toBe('reddit');
    expect(a.category).toBe('techniques');
  });
  it('parses --dry-run as boolean', () => {
    expect(parseArgs(['--dry-run']).dryRun).toBe(true);
  });
});

describe('htmlToText', () => {
  it('strips tags and decodes basic entities', () => {
    const out = htmlToText('<p>Hello&nbsp;<b>world</b> &amp; friends</p>');
    expect(out).toContain('Hello');
    expect(out).toContain('world');
    expect(out).toContain('&');
    expect(out).not.toContain('<');
  });
  it('removes script and style blocks', () => {
    const out = htmlToText('<script>alert(1)</script><p>ok</p><style>.x{}</style>');
    expect(out).not.toContain('alert(1)');
    expect(out).not.toContain('.x{}');
    expect(out).toContain('ok');
  });
  it('inserts newlines for block tags', () => {
    const out = htmlToText('<h1>A</h1><p>B</p>');
    expect(out.split(/\n+/).filter(Boolean).length).toBeGreaterThanOrEqual(2);
  });
});

describe('parseFrontmatter', () => {
  it('parses a corpus-style frontmatter block', () => {
    const md = `---\nid: warm-vintage\ntitle: Warm character\ntags: [character, warmth]\nsynonyms: [analog, tape]\nintent: shape-character\nrelated: [low-end-mud]\nspv: [warm@bass]\n---\n\nbody`;
    const { frontmatter, body } = parseFrontmatter(md);
    expect(frontmatter.id).toBe('warm-vintage');
    expect(frontmatter.tags).toEqual(['character', 'warmth']);
    expect(body.trim()).toBe('body');
  });
  it('returns empty frontmatter when missing', () => {
    const { frontmatter } = parseFrontmatter('no frontmatter here');
    expect(frontmatter).toEqual({});
  });
});

describe('FrontmatterSchema', () => {
  const valid = {
    id: 'warm-vintage',
    title: 'Warm character',
    tags: ['character'],
    synonyms: ['analog'],
    intent: 'shape-character',
    related: [],
    spv: ['warm@bass'],
  };
  it('accepts a valid record', () => {
    expect(() => FrontmatterSchema.parse(valid)).not.toThrow();
  });
  it('rejects non-kebab id', () => {
    expect(() => FrontmatterSchema.parse({ ...valid, id: 'Warm Vintage' })).toThrow();
  });
  it('requires at least one tag', () => {
    expect(() => FrontmatterSchema.parse({ ...valid, tags: [] })).toThrow();
  });
});

describe('renderMarkdown', () => {
  it('produces a corpus-shaped markdown body', () => {
    const draft = KnowledgeDraftSchema.parse({
      frontmatter: {
        id: 'test-concept',
        title: 'Test concept',
        tags: ['test'],
        synonyms: ['ex'],
        intent: 'shape-character',
        related: [],
        spv: ['test@bass'],
      },
      what_producers_mean: 'A test description that is long enough to pass validation.',
      how_to_achieve: '- EQ Eight: cut 100 Hz\n- Saturator: drive 3 dB',
      when_to_use: 'When testing',
      when_not_to_use: 'When not testing',
      source_url: 'https://example.com/x',
    });
    const md = renderMarkdown(draft);
    expect(md).toMatch(/^---\n/);
    expect(md).toContain('## What producers mean');
    expect(md).toContain('## How to achieve it in Live 12 stock devices');
    expect(md).toContain('## When to use');
    expect(md).toContain('## When NOT to use');
    expect(md).toContain('<!-- source: https://example.com/x -->');
  });
});
