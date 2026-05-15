#!/usr/bin/env node
// Send a handful of OSC packets to 127.0.0.1:8765 to exercise the
// Sprint 1 wire end-to-end (mirrors what the companion's send() does).
//
// Usage: node scripts/osc-smoke.mjs

import osc from 'osc';

const udp = new osc.UDPPort({
  localAddress: '127.0.0.1',
  localPort: 0,
  remoteAddress: '127.0.0.1',
  remotePort: 8765,
  metadata: true,
});

function send(address, args) {
  udp.send({ address, args });
}

udp.on('ready', () => {
  console.log('[osc-smoke] sending sample tool calls…');
  send('/aura/ping', []);
  send('/aura/setTempo', [{ type: 'f', value: 90 }]);
  send('/aura/setKey', [
    { type: 's', value: 'C' },
    { type: 's', value: 'minor' },
  ]);
  send('/aura/createMidiTrack', [{ type: 's', value: 'Bass' }]);
  send('/aura/loadDevice', [
    { type: 'i', value: 0 },
    { type: 's', value: 'EQ Eight' },
  ]);
  send('/aura/setDeviceParam', [
    { type: 'i', value: 0 },
    { type: 's', value: 'EQ Eight' },
    { type: 's', value: '1 Gain A' },
    { type: 'f', value: 2 },
  ]);
  setTimeout(() => {
    udp.close();
    console.log('[osc-smoke] done.');
  }, 200);
});

udp.open();
