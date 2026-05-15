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

export type SampleHit = {
  filename: string;
  bpm?: number;
  key_root?: string;
  duration?: number;
};

export async function findSample(query: string, k = 8): Promise<SampleHit[]> {
  // The sample library command may not be wired yet in this worktree;
  // call through Tauri if available, else return empty list as a graceful fallback.
  try {
    return await invoke<SampleHit[]>('find_sample', { query, k });
  } catch {
    return [];
  }
}
