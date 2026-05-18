// Trace helpers for local agent observability.
//
// Tiny utilities the chat loop uses to build a chat_traces row: a UUID
// generator (RFC 4122 v4) and a deterministic stable hash for the
// system prompt + retrieved knowledge block.
//
// We use djb2 instead of SHA-256 because:
//   1. It's synchronous (SubtleCrypto.digest is async, which would force
//      another await in the chat loop's hot path).
//   2. We only need *stability* — the hash is a fingerprint for
//      grouping turns by prompt version, not a security-sensitive
//      digest.
//   3. djb2 over a few-KB system prompt collides at ~2^16 prompts,
//      vastly more than any user will produce locally.

export function djb2Hex(s: string): string {
  // Classic djb2: h = h * 33 + c, seeded at 5381.
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    // `<< 5` + h is equivalent to `h * 33`; xor c keeps the avalanche.
    h = ((h << 5) + h) ^ s.charCodeAt(i);
  }
  // Convert to unsigned and hex-pad to 8 chars for a stable label.
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function uuidv4(): string {
  // Prefer the platform RNG when available (Tauri / modern browsers).
  const c: Crypto | undefined =
    typeof globalThis !== 'undefined' ? (globalThis.crypto as Crypto | undefined) : undefined;
  if (c && typeof c.randomUUID === 'function') {
    return c.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (c && typeof c.getRandomValues === 'function') {
    c.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  // RFC 4122 v4: version + variant bits.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n) + '…';
}
