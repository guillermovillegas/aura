import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Guard against the knowledge corpus referencing tools that do not exist in the
// agent's real tool surface. When auto-RAG retrieval pulls a snippet naming a
// phantom tool into the prompt, the model confidently calls it and fails.
//
// This guard is intentionally a DENYLIST of known phantom names rather than a
// full "every camelCase token in the docs must be a real tool" check. A full
// allowlist check produces too many false positives: prose in these files is
// littered with ordinary camelCase-looking words and shorthand that are not
// tool calls. The denylist asserts the specific phantoms we have already fixed
// can never silently reappear. Add a name here if a new phantom is discovered.
const PHANTOM_TOOLS = ['generateChords', 'basicProgression', 'melodyFromChords'];

const KNOWLEDGE_DIR = resolve(__dirname, '../../knowledge');
const TOOLS_SRC_PATH = resolve(__dirname, '../../src/ableton/tools.ts');

// Read tools.ts as text (not an import — it pulls in browser-only deps that
// cannot load under vitest's node environment) and regex out the real names.
function realToolNames(): Set<string> {
  const src = readFileSync(TOOLS_SRC_PATH, 'utf8');
  const names = new Set<string>();
  for (const m of src.matchAll(/name:\s*'([a-zA-Z]+)'/g)) {
    names.add(m[1]);
  }
  return names;
}

// Recursively collect every .md file under knowledge/.
function knowledgeMarkdownFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...knowledgeMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

describe('knowledge corpus phantom-tool guard', () => {
  it('confirms the denylisted names are genuinely NOT real tools', () => {
    // Sanity check: if any phantom name ever becomes a real tool, this test
    // should be revisited rather than silently passing.
    const real = realToolNames();
    expect(real.size).toBeGreaterThan(0);
    for (const phantom of PHANTOM_TOOLS) {
      expect(real.has(phantom)).toBe(false);
    }
  });

  it('references no phantom tools in any knowledge/**/*.md file', () => {
    const files = knowledgeMarkdownFiles(KNOWLEDGE_DIR);
    expect(files.length).toBeGreaterThan(0);

    const offenders: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const phantom of PHANTOM_TOOLS) {
        if (text.includes(phantom)) {
          offenders.push(`${file} references phantom tool "${phantom}"`);
        }
      }
    }

    expect(offenders, offenders.join('\n')).toEqual([]);
  });
});
