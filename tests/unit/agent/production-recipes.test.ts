import { describe, it, expect } from 'vitest';
import { loadRecipes, getRecipe, parseOpLine } from '@/agent/production-recipes';

const KNOWN_VERBS = ['ensureDevice', 'loadDevice', 'setDeviceParam', 'setMixer', 'applySpv'];

describe('production recipes', () => {
  // synthetic-drum-kit is a meta-recipe: it orchestrates buildDrumSynthKitV2 +
  // per-pad recipes rather than carrying device-param ops of its own.
  const META_RECIPES = new Set(['synthetic-drum-kit']);

  it('loads the markdown corpus with parsed ops', () => {
    const all = loadRecipes();
    expect(all.length).toBeGreaterThanOrEqual(30);
    for (const r of all) {
      expect(r.id.length, `recipe with empty id`).toBeGreaterThan(0);
      if (!META_RECIPES.has(r.id)) {
        expect(r.ops.length, `recipe "${r.id}" has no parsed ops`).toBeGreaterThan(0);
      }
    }
  });

  // The four recipes added in the 2026-05 audit pass must parse cleanly.
  for (const slug of ['vocal-chain', 'sidechain-pump', 'acid-303', 'riser-fx']) {
    it(`recipe "${slug}" parses with valid ops`, () => {
      const r = getRecipe(slug);
      expect(r, `recipe ${slug} not found`).not.toBeNull();
      expect(r!.ops.length).toBeGreaterThan(0);
      for (const op of r!.ops) {
        expect(KNOWN_VERBS, `unknown verb "${op.verb}" in ${slug}`).toContain(op.verb);
        expect(Object.keys(op.params).length, `op with no params in ${slug}`).toBeGreaterThan(0);
      }
    });
  }

  it('parseOpLine handles quoted device/param names', () => {
    const op = parseOpLine('4. setDeviceParam: device="EQ Eight" param="1 Frequency A" value=90');
    expect(op).not.toBeNull();
    expect(op!.verb).toBe('setDeviceParam');
    expect(op!.params.device).toBe('EQ Eight');
    expect(op!.params.param).toBe('1 Frequency A');
    expect(op!.params.value).toBe('90');
  });
});
