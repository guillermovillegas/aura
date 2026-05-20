// Production-recipe runtime.
//
// Reads structured recipes from knowledge/production-recipes/*.md and turns
// their Ops sections into a sequence of agent dispatch calls (loadDevice,
// setDeviceParam, setMixer, applySpv). This is the engine behind the
// `applyProductionRecipe` and `listProductionRecipes` agent tools.
//
// Defensive by design: a malformed step is logged + skipped, never crashes
// the agent. Recipes are loaded eagerly via import.meta.glob so the same
// browser/vitest pattern used by genre-graph + tips works without a Node
// fs dependency.

const RECIPE_FILES = import.meta.glob('/knowledge/production-recipes/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export type RecipeOpVerb =
  | 'ensureDevice'
  | 'loadDevice'
  | 'setDeviceParam'
  | 'setMixer'
  | 'applySpv';

export type RecipeOp = {
  verb: RecipeOpVerb;
  params: Record<string, string>;
  // Raw source line (for diagnostics / chat-step rendering).
  raw: string;
};

export type Recipe = {
  id: string;
  title: string;
  tags: string[];
  synonyms: string[];
  intent: string;
  summary: string;
  ops: RecipeOp[];
};

let cache: Recipe[] | null = null;

function parseFrontmatter(text: string): Record<string, string | string[]> {
  const match = text.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!match) return {};
  const out: Record<string, string | string[]> = {};
  for (const rawLine of match[1].split('\n')) {
    const line = rawLine.trimEnd();
    if (!line || line.startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      out[key] = value
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      out[key] = value;
    }
  }
  return out;
}

/**
 * Parse a single Ops line of the form:
 *   `<verb>: key1=value [key2=value2 ...]`
 * Values may be quoted ("EQ Eight") to allow spaces.
 *
 * Returns null on parse failure so the caller can skip + warn rather than
 * crash on a malformed recipe.
 */
export function parseOpLine(line: string): RecipeOp | null {
  // Strip leading "1.", "12.", bullet markers, whitespace.
  const cleaned = line.replace(/^\s*\d+\.\s*/, '').replace(/^\s*[-*]\s*/, '').trim();
  if (!cleaned) return null;
  const colon = cleaned.indexOf(':');
  if (colon === -1) return null;
  const verbRaw = cleaned.slice(0, colon).trim();
  const verbs: RecipeOpVerb[] = [
    'ensureDevice',
    'loadDevice',
    'setDeviceParam',
    'setMixer',
    'applySpv',
  ];
  if (!verbs.includes(verbRaw as RecipeOpVerb)) return null;
  const verb = verbRaw as RecipeOpVerb;
  const rest = cleaned.slice(colon + 1).trim();
  const params: Record<string, string> = {};
  // Tokenize key=value pairs honoring "quoted strings".
  const re = /(\w+)=("([^"]*)"|(\S+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(rest)) !== null) {
    const k = m[1];
    const v = m[3] !== undefined ? m[3] : m[4];
    params[k] = v;
  }
  if (Object.keys(params).length === 0) return null;
  return { verb, params, raw: cleaned };
}

/**
 * Extract the body of the `## Ops` section, then parse each non-empty
 * line. Lines that fail parsing are recorded in console.warn and skipped.
 */
function parseOpsSection(body: string, recipeId: string): RecipeOp[] {
  const opsHeader = body.match(/^##\s+Ops[^\n]*\n/m);
  if (!opsHeader) return [];
  const start = opsHeader.index! + opsHeader[0].length;
  const rest = body.slice(start);
  // Stop at next H2.
  const nextSection = rest.search(/^##\s+/m);
  const opsBody = nextSection === -1 ? rest : rest.slice(0, nextSection);
  const out: RecipeOp[] = [];
  for (const rawLine of opsBody.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    // Skip non-step lines (sub-bullets, prose, parenthetical notes).
    if (!/^\d+\./.test(line)) continue;
    const op = parseOpLine(line);
    if (op === null) {
      console.warn(
        `[aura] production-recipes: skipping malformed Ops line in ${recipeId}: ${line}`,
      );
      continue;
    }
    out.push(op);
  }
  return out;
}

function buildSummary(body: string): string {
  // First paragraph of `## Target sound` if present, else first paragraph.
  const targetMatch = body.match(/^##\s+Target sound\s*\n([\s\S]*?)(?:\n##\s+|\n*$)/m);
  const paragraph = (targetMatch ? targetMatch[1] : body).trim().split('\n')[0];
  return paragraph.length > 200 ? paragraph.slice(0, 197) + '...' : paragraph;
}

export function loadRecipes(): Recipe[] {
  if (cache) return cache;
  const out: Recipe[] = [];
  for (const [absPath, raw] of Object.entries(RECIPE_FILES)) {
    try {
      const fm = parseFrontmatter(raw);
      const id = typeof fm.id === 'string' ? fm.id : '';
      if (!id) {
        console.warn(`[aura] production-recipes: missing id frontmatter in ${absPath}`);
        continue;
      }
      const fmAfter = raw.replace(/^---\s*\n[\s\S]*?\n---\s*\n?/, '');
      const ops = parseOpsSection(fmAfter, id);
      out.push({
        id,
        title: typeof fm.title === 'string' ? fm.title : id,
        tags: Array.isArray(fm.tags) ? fm.tags : [],
        synonyms: Array.isArray(fm.synonyms) ? fm.synonyms : [],
        intent: typeof fm.intent === 'string' ? fm.intent : '',
        summary: buildSummary(fmAfter),
        ops,
      });
    } catch (e) {
      console.warn(`[aura] production-recipes: failed to parse ${absPath}:`, e);
    }
  }
  cache = out;
  return out;
}

export function getRecipe(slug: string): Recipe | null {
  const target = slug.toLowerCase();
  for (const r of loadRecipes()) {
    if (r.id.toLowerCase() === target) return r;
  }
  return null;
}

export type ExecutedStep = {
  index: number;
  raw: string;
  toolName: string;
  toolInput: Record<string, unknown>;
  result: string;
  isError: boolean;
};

export type StepDispatcher = (
  toolName: string,
  toolInput: Record<string, unknown>,
) => Promise<string>;

// Clamp utility for intensity scaling. Intensity 1.0 = full recipe;
// intensity 0.5 = halve "scalable" params (drive, dry/wet, lfo amount,
// reverb wet, chorus amount). Pitch / frequencies / envelope times are
// NOT scaled — those define the sound; intensity only attenuates depths.
const SCALABLE_PARAM_RE =
  /(drive|wet|amount|depth|feedback|drytwet|dry\/wet|width|amount|gain a)/i;

function maybeScaleParam(name: string, value: string, intensity: number): string {
  if (intensity >= 0.999) return value;
  const num = Number(value);
  if (!Number.isFinite(num)) return value;
  if (!SCALABLE_PARAM_RE.test(name)) return value;
  // Preserve sign + apply linear scale. Frequencies and other large positive
  // values that happen to match "amount" would be wrong, but our recipes use
  // explicit param names (Frequency, Decay Time, Predelay) that don't match
  // the regex.
  return String(num * intensity);
}

/**
 * Translate one RecipeOp into (toolName, toolInput). Returns null if the op
 * isn't dispatchable as-is (e.g. ensureDevice when the agent has already
 * confirmed the device class is present — currently we DOWNGRADE
 * ensureDevice to loadDevice; the LOM helper is responsible for not
 * stacking duplicates if it can detect them, otherwise a duplicate is the
 * safer failure mode than a silent skip).
 */
export function opToToolCall(
  op: RecipeOp,
  trackIndex: number,
  intensity: number,
): { toolName: string; toolInput: Record<string, unknown> } | null {
  switch (op.verb) {
    case 'ensureDevice':
    case 'loadDevice': {
      const cls = op.params.class || op.params.device || op.params.deviceName;
      if (!cls) return null;
      return {
        toolName: 'loadDevice',
        toolInput: { trackIndex, deviceName: cls },
      };
    }
    case 'setDeviceParam': {
      const device = op.params.device || op.params.deviceName;
      const paramName = op.params.param || op.params.paramName;
      const rawValue = op.params.value;
      if (!device || !paramName || rawValue === undefined) return null;
      const scaled = maybeScaleParam(paramName, rawValue, intensity);
      const num = Number(scaled);
      if (!Number.isFinite(num)) return null;
      // deviceIndex 0 is a best-effort default — the LOM helper resolves
      // by name when name is present; passing 0 keeps the OSC argument
      // count stable for setups that need it.
      return {
        toolName: 'setDeviceParam',
        toolInput: {
          trackIndex,
          deviceIndex: 0,
          paramName,
          value: num,
          // Hint passed through for helpers that resolve by name.
          deviceName: device,
        },
      };
    }
    case 'setMixer': {
      const toolInput: Record<string, unknown> = { trackIndex };
      for (const key of ['volume', 'panning'] as const) {
        if (op.params[key] !== undefined) {
          const n = Number(op.params[key]);
          if (Number.isFinite(n)) toolInput[key] = n;
        }
      }
      for (const key of ['mute', 'solo'] as const) {
        if (op.params[key] !== undefined) {
          toolInput[key] = op.params[key] === 'true' || op.params[key] === '1';
        }
      }
      if (Object.keys(toolInput).length === 1) return null;
      return { toolName: 'setMixer', toolInput };
    }
    case 'applySpv': {
      const word = op.params.word;
      if (!word) return null;
      const input: Record<string, unknown> = { trackIndex, word };
      if (op.params.context) input.context = op.params.context;
      return { toolName: 'applySpv', toolInput: input };
    }
    default:
      return null;
  }
}

/**
 * Pad-context variant of opToToolCall. Translates a RecipeOp into the
 * pad-aware tool surface (loadPadDevice / setPadDeviceParam), so the same
 * Ops syntax used by track-level recipes can target an Operator (or
 * follow-on EQ / Auto Filter / Saturator) sitting INSIDE a Drum Rack pad
 * chain. The caller supplies trackIndex + deviceIndex (the Drum Rack) +
 * padMidi (the pad's in_note).
 *
 * setMixer / applySpv are NOT supported in pad context — they're track-
 * level concepts. ensureDevice / loadDevice become loadPadDevice. Anything
 * else returns null so the executor records a skip rather than dispatching
 * something nonsensical.
 */
export function opToPadToolCall(
  op: RecipeOp,
  trackIndex: number,
  deviceIndex: number,
  padMidi: number,
  intensity: number,
): { toolName: string; toolInput: Record<string, unknown> } | null {
  switch (op.verb) {
    case 'ensureDevice':
    case 'loadDevice': {
      const cls = op.params.class || op.params.device || op.params.deviceName;
      if (!cls) return null;
      return {
        toolName: 'loadPadDevice',
        toolInput: { trackIndex, deviceIndex, padMidi, deviceClass: cls },
      };
    }
    case 'setDeviceParam': {
      const device = op.params.device || op.params.deviceName;
      const paramName = op.params.param || op.params.paramName;
      const rawValue = op.params.value;
      if (!device || !paramName || rawValue === undefined) return null;
      const scaled = maybeScaleParam(paramName, rawValue, intensity);
      const num = Number(scaled);
      if (!Number.isFinite(num)) return null;
      return {
        toolName: 'setPadDeviceParam',
        toolInput: {
          trackIndex,
          deviceIndex,
          padMidi,
          deviceName: device,
          paramName,
          value: num,
        },
      };
    }
    default:
      return null;
  }
}

/**
 * Execute a recipe against the chain of a single Drum Rack pad. Mirrors
 * executeRecipe but routes through the pad-context tool surface so the
 * recipe targets the Operator (and any follow-on EQ / filter / saturator)
 * sitting in `live_set tracks T devices D chains C devices E`.
 */
export async function executeRecipeOnPad(
  recipe: Recipe,
  trackIndex: number,
  deviceIndex: number,
  padMidi: number,
  intensity: number,
  dispatch: StepDispatcher,
): Promise<ExecutedStep[]> {
  const out: ExecutedStep[] = [];
  for (let i = 0; i < recipe.ops.length; i++) {
    const op = recipe.ops[i];
    const call = opToPadToolCall(op, trackIndex, deviceIndex, padMidi, intensity);
    if (call === null) {
      out.push({
        index: i + 1,
        raw: op.raw,
        toolName: '(skipped)',
        toolInput: {},
        result: 'skipped: non-dispatchable op for pad context',
        isError: true,
      });
      continue;
    }
    try {
      const result = await dispatch(call.toolName, call.toolInput);
      out.push({
        index: i + 1,
        raw: op.raw,
        toolName: call.toolName,
        toolInput: call.toolInput,
        result,
        isError: false,
      });
    } catch (e) {
      out.push({
        index: i + 1,
        raw: op.raw,
        toolName: call.toolName,
        toolInput: call.toolInput,
        result: e instanceof Error ? e.message : String(e),
        isError: true,
      });
    }
  }
  return out;
}

/**
 * Run every Op in the recipe against the supplied dispatcher. The
 * dispatcher is injected (not imported) so chat.ts can keep ownership of
 * the agent surface (action-stack push, error capture, OSC send) and this
 * module stays pure.
 */
export async function executeRecipe(
  recipe: Recipe,
  trackIndex: number,
  intensity: number,
  dispatch: StepDispatcher,
): Promise<ExecutedStep[]> {
  const out: ExecutedStep[] = [];
  for (let i = 0; i < recipe.ops.length; i++) {
    const op = recipe.ops[i];
    const call = opToToolCall(op, trackIndex, intensity);
    if (call === null) {
      out.push({
        index: i + 1,
        raw: op.raw,
        toolName: '(skipped)',
        toolInput: {},
        result: 'skipped: malformed or non-dispatchable op',
        isError: true,
      });
      continue;
    }
    try {
      const result = await dispatch(call.toolName, call.toolInput);
      out.push({
        index: i + 1,
        raw: op.raw,
        toolName: call.toolName,
        toolInput: call.toolInput,
        result,
        isError: false,
      });
    } catch (e) {
      out.push({
        index: i + 1,
        raw: op.raw,
        toolName: call.toolName,
        toolInput: call.toolInput,
        result: e instanceof Error ? e.message : String(e),
        isError: true,
      });
    }
  }
  return out;
}
