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
