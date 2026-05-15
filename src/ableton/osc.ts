// Stub for src/ableton/osc.ts — to be replaced by Task 3.
// Provides the minimal surface (`send`, `arg`) so Task 4 can compile against it.

export type OscArg =
  | { kind: 'Int'; value: number }
  | { kind: 'Float'; value: number }
  | { kind: 'Str'; value: string }
  | { kind: 'Bool'; value: boolean };

export const arg = {
  i: (v: number): OscArg => ({ kind: 'Int', value: v | 0 }),
  f: (v: number): OscArg => ({ kind: 'Float', value: v }),
  s: (v: string): OscArg => ({ kind: 'Str', value: v }),
  b: (v: boolean): OscArg => ({ kind: 'Bool', value: v }),
};

export async function send(_address: string, ..._args: OscArg[]): Promise<void> {
  // no-op stub; Task 3 replaces this with the real Tauri-backed OSC bridge.
}
