import { invoke } from '@tauri-apps/api/core';
import { z } from 'zod';
import type { CompatTraceData } from '@/agent/trace';

export type LlmMessage = { role: 'user' | 'assistant'; content: unknown };
export type LlmUsage = {
  input_tokens?: number;
  output_tokens?: number;
  cache_read_input_tokens?: number;
  cache_creation_input_tokens?: number;
};
export type LlmResponse = {
  content: unknown;
  stop_reason: string | null;
  usage?: LlmUsage | null;
  model?: string | null;
};

export type AnalyzeResult = {
  kind: 'hum' | 'sing' | 'beatbox' | 'unknown';
  notes: { pitch_midi: number; start: number; length: number; velocity: number }[];
  onsets: number[];
};

export async function analyzeCapture(args: {
  wavBytes: Uint8Array;
  sessionTempo: number;
  sessionKeyRoot: string;
  sessionMode: string;
}): Promise<AnalyzeResult> {
  return invoke<AnalyzeResult>('analyze_capture', {
    req: {
      wav_bytes: Array.from(args.wavBytes),
      session_tempo: args.sessionTempo,
      session_key_root: args.sessionKeyRoot,
      session_mode: args.sessionMode,
    },
  });
}

export async function llmCall(args: {
  apiKey: string;
  model: string;
  system: string;
  messages: LlmMessage[];
  tools: unknown;
}): Promise<LlmResponse> {
  return invoke<LlmResponse>('llm_call', {
    req: {
      api_key: args.apiKey,
      model: args.model,
      system: args.system,
      messages: args.messages,
      tools: args.tools,
    },
  });
}

export type SampleRow = {
  id: string;
  path: string;
  filename: string;
  duration: number;
  sample_rate: number;
  bpm: number | null;
  key_root: string | null;
  key_mode: string | null;
  kind: string | null;
  tags: string | null;
  hash: string | null;
  indexed_at: number;
};

export type IndexProgress = { scanned: number; indexed: number; errors: number };

export async function indexFolders(folders: string[]): Promise<IndexProgress> {
  return invoke<IndexProgress>('index_folders', { req: { folders } });
}

export async function findSample(query: string, k = 8): Promise<SampleRow[]> {
  return invoke<SampleRow[]>('find_sample', { req: { query, k } });
}

// ---------------------------------------------------------------------------
// Sample library discovery — auto-detect Splice + common DAW sample roots.
// Returned shape is Zod-validated because Tauri command I/O is untyped at the
// FFI boundary; we want a loud parse error if the Rust shape drifts.
// ---------------------------------------------------------------------------

const sampleLibrarySchema = z.object({
  path: z.string(),
  label: z.string(),
  sampleCount: z.number().int().nonnegative(),
  exists: z.boolean(),
});
export type SampleLibrary = z.infer<typeof sampleLibrarySchema>;

const indexedFolderSchema = z.object({
  folder: z.string(),
  sampleCount: z.number().int().nonnegative(),
  sources: z.array(z.string()),
});
export type IndexedFolder = z.infer<typeof indexedFolderSchema>;

export async function detectSampleLibraries(): Promise<SampleLibrary[]> {
  const raw = await invoke<unknown>('detect_sample_libraries');
  return z.array(sampleLibrarySchema).parse(raw);
}

export async function listIndexedFolders(): Promise<IndexedFolder[]> {
  const raw = await invoke<unknown>('list_indexed_folders');
  return z.array(indexedFolderSchema).parse(raw);
}

/**
 * Subscribe Tauri's filesystem watcher to the given sample-library roots.
 * Idempotent on the Rust side: re-calling drops the previous watcher.
 * Emits `sample-library-updated` events as new files land.
 */
export async function startSampleWatcher(paths: string[]): Promise<void> {
  await invoke<void>('start_sample_watcher', { paths });
}

export type FreesoundResult = {
  id: number;
  name: string;
  preview_hq: string;
  duration: number;
  license: string;
};

export async function freesoundSearch(
  apiKey: string,
  query: string,
  limit = 8,
): Promise<FreesoundResult[]> {
  return invoke<FreesoundResult[]>('freesound_search', {
    req: { api_key: apiKey, query, limit },
  });
}

// ---------------------------------------------------------------------------
// Splice catalog search — anonymous metadata-only search over Splice's
// public GraphQL endpoint. ToS-safe surface: no preview audio URLs.
// See src-tauri/src/commands/splice.rs and docs/research/splice-catalog-access.md.
// ---------------------------------------------------------------------------

const spliceHitSchema = z.object({
  name: z.string(),
  bpm: z.number().nullable().optional().transform((v) => v ?? null),
  key: z.string().nullable().optional().transform((v) => v ?? null),
  duration_ms: z.number().int().nullable().optional().transform((v) => v ?? null),
  tags: z.array(z.string()),
  sample_url: z.string().url(),
  provider: z.literal('splice'),
});
export type SpliceHit = z.infer<typeof spliceHitSchema>;

export async function spliceSearch(query: string, pageSize = 20): Promise<SpliceHit[]> {
  const raw = await invoke<unknown>('splice_search', { query, pageSize });
  return z.array(spliceHitSchema).parse(raw);
}

// Project I/O + stem/MIDI export were standalone-Aura features. The
// Ableton companion writes through to Live's own session; there are no
// `.aura` files to save, no per-track stem render to manage, no MIDI
// export path. The Rust commands these used to invoke (`save_project`,
// `load_project`, `export_stems`, `export_midi`) were removed in the
// pivot. Preserved on branch `standalone-v0`; see
// docs/superpowers/specs/2026-05-15-aura-design.md.

export async function transcribeAudio(wavBytes: Uint8Array): Promise<string> {
  return invoke<string>('transcribe_audio', { wavBytes: Array.from(wavBytes) });
}

export const keychain = {
  set: (account: string, secret: string) => invoke<void>('keychain_set', { account, secret }),
  get: (account: string) => invoke<string | null>('keychain_get', { account }),
  delete: (account: string) => invoke<void>('keychain_delete', { account }),
};

export type KnowledgeRow = {
  id: string;
  title: string;
  tags: string[];
  synonyms: string[];
  intent: string;
  related: string[];
  spv: string[];
  snippet: string;
  body: string;
};

export async function indexKnowledge(folder: string): Promise<number> {
  return invoke<number>('index_knowledge', { folder });
}

export type KnowledgeBrowseRow = {
  id: string;
  title: string;
  category: string;
  tags: string[];
  synonyms: string[];
  intent: string;
  spv: string[];
};

export async function listKnowledge(): Promise<KnowledgeBrowseRow[]> {
  return invoke<KnowledgeBrowseRow[]>('list_knowledge');
}

export async function searchKnowledge(query: string, k = 4): Promise<KnowledgeRow[]> {
  return invoke<KnowledgeRow[]>('search_knowledge', { query, k });
}

// ---------------------------------------------------------------------------
// Live presets — Ableton stock & User Library .adg/.adv/.alc index.
// ---------------------------------------------------------------------------

export type LivePresetRow = {
  path: string;
  name: string;
  file_type: string;
  category: string | null;
  source: string;
};

export type IndexPresetsResult = { stock: number; user: number; errors: number };

export async function indexLivePresets(): Promise<IndexPresetsResult> {
  return invoke<IndexPresetsResult>('index_live_presets');
}

export async function searchLivePresets(
  query: string,
  k = 8,
  category?: string,
  fileType?: string,
): Promise<LivePresetRow[]> {
  return invoke<LivePresetRow[]>('search_live_presets', {
    query,
    k,
    category: category ?? null,
    fileType: fileType ?? null,
  });
}

// ---------------------------------------------------------------------------
// Chat traces — local-only agent observability.
//
// Shape mirrors the OpenTelemetry GenAI semantic conventions so a future
// exporter (Langfuse, Helicone, …) can be added without changing storage.
// JSON-shaped fields (rag_snippet_ids, tool_calls, token_usage) are
// transmitted as native objects/arrays; the Rust side stringifies them
// before insert and we pass through on read.
// ---------------------------------------------------------------------------

export type ChatTraceToolCall = {
  name: string;
  input: unknown;
  result_summary: string;
  latency_ms: number;
  is_error: boolean;
};

export type ChatTraceTokenUsage = {
  input_tokens?: number;
  output_tokens?: number;
  cache_read_tokens?: number;
  cache_creation_tokens?: number;
};

export type ChatTraceInput = {
  id: string;
  started_at: number;
  duration_ms: number | null;
  user_text: string;
  system_prompt_hash: string | null;
  rag_snippet_ids: string[];
  assistant_text: string;
  tool_calls: ChatTraceToolCall[];
  token_usage: ChatTraceTokenUsage | null;
  error: string | null;
  model: string | null;
  /** Compatibility-score data captured this turn (Task 6 of compat-mesh v1). */
  compat_data: CompatTraceData | null;
};

export type ChatTraceRow = ChatTraceInput;

// The Rust command takes raw JSON strings for the flexible fields so the
// table schema can stay loose. We serialize here, deserialize on read.
type ChatTraceWire = {
  id: string;
  started_at: number;
  duration_ms: number | null;
  user_text: string;
  system_prompt_hash: string | null;
  rag_snippet_ids: string | null;
  assistant_text: string | null;
  tool_calls: string | null;
  token_usage: string | null;
  error: string | null;
  model: string | null;
  compat_data: string | null;
};

function toWire(t: ChatTraceInput): ChatTraceWire {
  return {
    id: t.id,
    started_at: t.started_at,
    duration_ms: t.duration_ms,
    user_text: t.user_text,
    system_prompt_hash: t.system_prompt_hash,
    rag_snippet_ids: JSON.stringify(t.rag_snippet_ids),
    assistant_text: t.assistant_text,
    tool_calls: JSON.stringify(t.tool_calls),
    token_usage: t.token_usage ? JSON.stringify(t.token_usage) : null,
    error: t.error,
    model: t.model,
    compat_data: t.compat_data ? JSON.stringify(t.compat_data) : null,
  };
}

function fromWire(w: ChatTraceWire): ChatTraceRow {
  const parseArr = <T,>(s: string | null, fallback: T[]): T[] => {
    if (!s) return fallback;
    try {
      const v = JSON.parse(s);
      return Array.isArray(v) ? (v as T[]) : fallback;
    } catch {
      return fallback;
    }
  };
  const parseObj = <T,>(s: string | null): T | null => {
    if (!s) return null;
    try {
      return JSON.parse(s) as T;
    } catch {
      return null;
    }
  };
  return {
    id: w.id,
    started_at: w.started_at,
    duration_ms: w.duration_ms,
    user_text: w.user_text,
    system_prompt_hash: w.system_prompt_hash,
    rag_snippet_ids: parseArr<string>(w.rag_snippet_ids, []),
    assistant_text: w.assistant_text ?? '',
    tool_calls: parseArr<ChatTraceToolCall>(w.tool_calls, []),
    token_usage: parseObj<ChatTraceTokenUsage>(w.token_usage),
    error: w.error,
    model: w.model,
    compat_data: parseObj<CompatTraceData>(w.compat_data),
  };
}

export async function logChatTrace(trace: ChatTraceInput): Promise<void> {
  return invoke('log_chat_trace', { trace: toWire(trace) });
}

export async function listChatTraces(limit = 50): Promise<ChatTraceRow[]> {
  const rows = await invoke<ChatTraceWire[]>('list_chat_traces', { limit });
  return rows.map(fromWire);
}

export async function clearChatTraces(): Promise<number> {
  return invoke<number>('clear_chat_traces');
}

// ---------------------------------------------------------------------------
// Session references — per-project aesthetic anchors (Task 5 of the
// compatibility-mesh v1 plan). Cap 5 per project, LRU eviction. References
// are scoped by the Live .als project path; an empty path is folded to the
// literal "__unsaved__" by the Rust layer so callers don't need to branch.
// ---------------------------------------------------------------------------

const referenceSourceSchema = z.enum(['sample', 'preset', 'description']);
export type ReferenceSource = z.infer<typeof referenceSourceSchema>;

const referenceRowSchema = z.object({
  id: z.string(),
  project_path: z.string(),
  source: referenceSourceSchema,
  label: z.string(),
  embedding: z.array(z.number()).length(512),
  added_at: z.number(),
});
export type ReferenceRow = z.infer<typeof referenceRowSchema>;

const addReferenceArgsSchema = z.object({
  projectPath: z.string(),
  source: referenceSourceSchema,
  label: z.string().min(1),
  embedding: z.array(z.number()).length(512),
});

export async function addSessionReference(args: {
  projectPath: string;
  source: ReferenceSource;
  label: string;
  embedding: number[];
}): Promise<ReferenceRow> {
  const parsed = addReferenceArgsSchema.parse(args);
  const raw = await invoke<unknown>('add_session_reference', {
    projectPath: parsed.projectPath,
    source: parsed.source,
    label: parsed.label,
    embedding: parsed.embedding,
  });
  return referenceRowSchema.parse(raw);
}

export async function listSessionReferences(projectPath: string): Promise<ReferenceRow[]> {
  const raw = await invoke<unknown>('list_session_references', { projectPath });
  return z.array(referenceRowSchema).parse(raw);
}

export async function clearSessionReferences(projectPath: string): Promise<number> {
  return invoke<number>('clear_session_references', { projectPath });
}

// Returns the 512-dim CLAP embedding stored alongside an indexed sample,
// or null if the sample isn't indexed or was indexed before embeddings
// were enabled. Used by addReference to populate the timbre dimension.
export async function getSampleEmbedding(path: string): Promise<number[] | null> {
  const raw = await invoke<number[] | null>('get_sample_embedding', { path });
  if (!Array.isArray(raw)) return null;
  if (raw.length !== 512) return null;
  return raw;
}

// ---------------------------------------------------------------------------
// Session-state probe — readSessionState() in the Max device writes
// ~/Music/Ableton/aura-session-state.json with bpm/scaleRoot/scaleMode/
// tuning/projectPath. We clear the file first then poll the read command
// so a stale file from a prior session can't be misread.
//
// Returns null on any failure (no Tauri, Live not running, parse error).
// ---------------------------------------------------------------------------

export type SessionStateReadback = {
  bpm: number | null;
  scaleRoot: number | string | null;
  scaleMode: number | string | null;
  tuning: string | null;
  projectPath: string | null;
};

type SessionStateProbeWire = {
  state: {
    bpm?: unknown;
    scaleRoot?: unknown;
    scaleMode?: unknown;
    tuning?: unknown;
    projectPath?: unknown;
  };
  source_path: string;
};

function pickNumOrNull(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function pickStringOrNull(v: unknown): string | null {
  if (typeof v === 'string' && v.length > 0) return v;
  return null;
}

function pickScalarOrNull(v: unknown): number | string | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') return v;
  return null;
}

// Healthcheck — detect whether Aura.amxd is loaded + responsive in Live.
// OSC is fire-and-forget; without a roundtrip we can't tell whether a
// /aura/setTempo etc. actually landed. Probe-file roundtrip closes the
// loop: clear aura-health.json, send /aura/healthcheck <requestId>, poll
// for the file to reappear with matching requestId.
//
// Returns: 'ok' (device alive + LiveAPI available),
//          'no-live' (file appeared but LiveAPI=false — Aura.amxd loaded
//                     in a non-Live host, unlikely),
//          'unreachable' (timeout — device not loaded or v8 crashed).
export type HealthStatus = 'ok' | 'no-live' | 'unreachable';
export type HealthResult = {
  status: HealthStatus;
  requestId: string;
  latencyMs: number | null;
  /** Device firmware version string from the health probe (e.g.
   *  'aura-mxd-v2'), or null when the device didn't respond. Used to gate
   *  the ACK protocol — only v2+ devices understand the request-id envelope. */
  version: string | null;
};

// Drum-rack pad inspection. Clear-then-poll mirroring listTracks.
// Returns null if the Max device doesn't write the probe file within
// the timeout (Aura.amxd unreachable / track has no Drum Rack).
export type DrumPadInfo = {
  midi: number;
  name: string;
  role: string | null;
  hasSample: boolean;
};
export type DrumPadsResult = {
  trackIdx: number;
  deviceIdx: number;
  totalPadsScanned: number;
  populated: DrumPadInfo[];
};

export async function listDrumPads(
  trackIdx: number,
  deviceIdx = 0,
  timeoutMs = 4000,
): Promise<DrumPadsResult | null> {
  try {
    await invoke('clear_probe_file', { name: 'aura-drum-pads.json' });
  } catch (e) {
    console.warn('[aura] clear_probe_file(aura-drum-pads.json) failed:', e);
  }
  try {
    const oscMod = await import('@/ableton/osc');
    await oscMod.send(
      '/aura/listDrumPads',
      oscMod.arg.i(trackIdx | 0),
      oscMod.arg.i(deviceIdx | 0),
    );
  } catch (e) {
    console.warn('[aura] /aura/listDrumPads send failed:', e);
    return null;
  }
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const probe = await invoke<{ data: Record<string, unknown> }>(
        'read_drum_pads_probe',
      );
      const d = probe.data;
      const populated = Array.isArray(d.populated) ? (d.populated as DrumPadInfo[]) : [];
      return {
        trackIdx: Number(d.trackIdx) || 0,
        deviceIdx: Number(d.deviceIdx) || 0,
        totalPadsScanned: Number(d.totalPadsScanned) || 0,
        populated,
      };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  return null;
}

// Device introspection — dump every LiveAPI parameter on a device with
// its authoritative LOM `name`, min/max/default, isQuantized + enum
// value_items. Used to recover the real param strings when a recipe
// silently no-ops. Mirrors `listDrumPads`'s clear-then-poll pattern.
export type DeviceParamInfo = {
  index: number;
  name: string;
  min: number | null;
  max: number | null;
  defaultValue: number | null;
  isQuantized: boolean;
  valueItems?: string[];
};
export type DeviceIntrospectResult = {
  trackIdx: number;
  deviceIdx: number;
  className: string;
  name: string;
  parameterCount: number;
  parameters: DeviceParamInfo[];
};

export async function introspectDevice(
  trackIdx: number,
  deviceIdx = 0,
  timeoutMs = 2000,
): Promise<DeviceIntrospectResult | null> {
  try {
    await invoke('clear_probe_file', { name: 'aura-device-introspect.json' });
  } catch (e) {
    console.warn('[aura] clear_probe_file(aura-device-introspect.json) failed:', e);
  }
  try {
    const oscMod = await import('@/ableton/osc');
    await oscMod.send(
      '/aura/introspectDevice',
      oscMod.arg.i(trackIdx | 0),
      oscMod.arg.i(deviceIdx | 0),
    );
  } catch (e) {
    console.warn('[aura] /aura/introspectDevice send failed:', e);
    return null;
  }
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const probe = await invoke<{ data: Record<string, unknown> }>(
        'read_device_introspect_probe',
      );
      const d = probe.data;
      const params = Array.isArray(d.parameters)
        ? (d.parameters as DeviceParamInfo[])
        : [];
      return {
        trackIdx: Number(d.trackIdx) || 0,
        deviceIdx: Number(d.deviceIdx) || 0,
        className: String(d.className ?? ''),
        name: String(d.name ?? ''),
        parameterCount: Number(d.parameterCount) || 0,
        parameters: params,
      };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  return null;
}

export async function verifyMaxLoaded(timeoutMs = 1000): Promise<HealthResult> {
  const requestId = `aura-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  try {
    await invoke('clear_probe_file', { name: 'aura-health.json' });
  } catch (e) {
    console.warn('[aura] clear_probe_file(aura-health.json) failed:', e);
  }
  const startMs = Date.now();
  try {
    const oscMod = await import('@/ableton/osc');
    await oscMod.send('/aura/healthcheck', oscMod.arg.s(requestId));
  } catch (e) {
    console.warn('[aura] /aura/healthcheck send failed:', e);
    return { status: 'unreachable', requestId, latencyMs: null, version: null };
  }
  const deadline = startMs + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const probe = await invoke<{ data: Record<string, unknown> }>(
        'read_health_probe',
      );
      const d = probe.data ?? {};
      if (d.requestId !== requestId) {
        // Stale file from a prior call; keep polling for the fresh one.
        await new Promise((resolve) => setTimeout(resolve, 40));
        continue;
      }
      const live = Boolean(d.liveApiAvailable);
      return {
        status: live ? 'ok' : 'no-live',
        requestId,
        latencyMs: Date.now() - startMs,
        version: typeof d.version === 'string' ? d.version : null,
      };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }
  return { status: 'unreachable', requestId, latencyMs: null, version: null };
}

// ---------------------------------------------------------------------------
// Max Log — companion-side view of Max's post() output.
//
// The Aura device patches `post()` to tee every line into
// ~/Music/Ableton/aura-max.log. These wrappers expose tail + truncate so
// the Settings > Max Log panel doesn't need to copy-paste from Live's Max
// Console.
// ---------------------------------------------------------------------------

const maxLogChunkSchema = z.object({
  content: z.string(),
  total_bytes: z.number().int().nonnegative(),
  truncated: z.boolean(),
  source_path: z.string(),
});

export type MaxLogChunk = {
  content: string;
  totalBytes: number;
  truncated: boolean;
  sourcePath: string;
};

export async function readMaxLog(tailKb = 128): Promise<MaxLogChunk> {
  const raw = await invoke<unknown>('read_max_log', { tailKb });
  const parsed = maxLogChunkSchema.parse(raw);
  return {
    content: parsed.content,
    totalBytes: parsed.total_bytes,
    truncated: parsed.truncated,
    sourcePath: parsed.source_path,
  };
}

export async function clearMaxLog(): Promise<void> {
  await invoke<void>('clear_max_log');
}

export async function readSessionState(): Promise<SessionStateReadback | null> {
  // Clear the probe file so the next read can only succeed if the Max
  // device writes a fresh file in response to /aura/readSessionState.
  try {
    await invoke('clear_probe_file', { name: 'aura-session-state.json' });
  } catch (e) {
    console.warn('[aura] clear_probe_file(aura-session-state.json) failed:', e);
  }
  // Fire the OSC trigger. We import lazily to avoid a circular dep with
  // the agent/derive module that calls into this bridge.
  try {
    const oscMod = await import('@/ableton/osc');
    await oscMod.send('/aura/readSessionState');
  } catch (e) {
    console.warn('[aura] /aura/readSessionState send failed:', e);
  }
  const deadline = Date.now() + 2000;
  let lastErr: unknown;
  while (Date.now() < deadline) {
    try {
      const probe = await invoke<SessionStateProbeWire>('read_session_state_probe');
      const s = probe.state ?? {};
      return {
        bpm: pickNumOrNull(s.bpm),
        scaleRoot: pickScalarOrNull(s.scaleRoot),
        scaleMode: pickScalarOrNull(s.scaleMode),
        tuning: pickStringOrNull(s.tuning),
        projectPath: pickStringOrNull(s.projectPath),
      };
    } catch (e) {
      lastErr = e;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  if (lastErr) {
    console.warn('[aura] readSessionState probe poll timed out:', lastErr);
  }
  return null;
}

