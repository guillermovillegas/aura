import { invoke } from '@tauri-apps/api/core';

export type LlmMessage = { role: 'user' | 'assistant'; content: unknown };
export type LlmResponse = { content: unknown; stop_reason: string | null };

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
  system: string;
  messages: LlmMessage[];
  tools: unknown;
}): Promise<LlmResponse> {
  return invoke<LlmResponse>('llm_call', {
    req: { api_key: args.apiKey, system: args.system, messages: args.messages, tools: args.tools },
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

export type AssetRefDto = { original_path: string; bytes: number[] };
export type LoadProjectResp = { project_json: string; asset_paths: string[] };
export type StemDto = { track_id: string; wav_bytes: number[] };

export async function saveProject(
  path: string,
  projectJson: string,
  assets: AssetRefDto[] = [],
): Promise<string> {
  return invoke<string>('save_project', { req: { path, project_json: projectJson, assets } });
}

export async function loadProject(path: string): Promise<LoadProjectResp> {
  return invoke<LoadProjectResp>('load_project', { req: { path } });
}

export async function exportStems(dir: string, stems: StemDto[]): Promise<string[]> {
  return invoke<string[]>('export_stems', { req: { dir, stems } });
}

export async function exportMidi(path: string, bytes: number[]): Promise<string> {
  return invoke<string>('export_midi', { req: { path, bytes } });
}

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
