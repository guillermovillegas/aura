import { invoke } from '@tauri-apps/api/core';

export type OscArg =
  | { kind: 'Int'; value: number }
  | { kind: 'Float'; value: number }
  | { kind: 'Str'; value: string }
  | { kind: 'Bool'; value: boolean };

export type OscSendRequest = {
  host: string;
  port: number;
  address: string;
  args: OscArg[];
};

export async function oscSend(req: OscSendRequest): Promise<{ bytes_sent: number }> {
  return invoke('osc_send', { req });
}

// Convenience constructors.
export const arg = {
  i: (v: number): OscArg => ({ kind: 'Int', value: v | 0 }),
  f: (v: number): OscArg => ({ kind: 'Float', value: v }),
  s: (v: string): OscArg => ({ kind: 'Str', value: v }),
  b: (v: boolean): OscArg => ({ kind: 'Bool', value: v }),
};

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 8765;

export async function send(address: string, ...args: OscArg[]): Promise<void> {
  await oscSend({ host: DEFAULT_HOST, port: DEFAULT_PORT, address, args });
}
