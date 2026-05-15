import { invoke } from '@tauri-apps/api/core';

export type LlmMessage = { role: 'user' | 'assistant'; content: unknown };
export type LlmResponse = { content: unknown; stop_reason: string | null };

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
