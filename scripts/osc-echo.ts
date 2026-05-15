// Simple OSC echo for testing the companion before the M4L device exists.
// Listens on 127.0.0.1:8765 and prints every message received.
//
// Usage: npx tsx scripts/osc-echo.ts
import osc from 'osc';

const udp = new osc.UDPPort({ localAddress: '127.0.0.1', localPort: 8765 });
udp.on('message', (m: { address: string; args: unknown[] }) => {
  console.log(`[osc-echo] ${m.address}`, m.args);
});
udp.on('ready', () => {
  console.log('[osc-echo] listening on 127.0.0.1:8765');
});
udp.open();
