#!/usr/bin/env node
/**
 * Aura Sprint 2 smoke test.
 *
 * Prereqs:
 *   - Ableton Live 12 Suite running with an empty set
 *   - Aura.amxd loaded on the master track
 *   - CNMAT odot installed in Max
 *   - aura-dispatch.js path resolved in the [v8] object
 *
 * Run: `node scripts/osc-smoke-full.mjs`
 */

import osc from 'osc';
import readline from 'node:readline';

const REMOTE_PORT = 8765;
const LOCAL_PORT = 8766;
const SEND_DELAY_MS = 250;

const udp = new osc.UDPPort({
  localAddress: '127.0.0.1',
  localPort: LOCAL_PORT,
  remoteAddress: '127.0.0.1',
  remotePort: REMOTE_PORT,
  metadata: true,
});

let sentCount = 0;
let replyCount = 0;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fmtArgs(args) {
  return args
    .map((a) => {
      if (typeof a === 'string') return `'${a}'`;
      return String(a);
    })
    .join(' ');
}

function send(address, args = []) {
  const oscArgs = args.map((value) => {
    if (typeof value === 'string') return { type: 's', value };
    if (typeof value === 'number') {
      return Number.isInteger(value)
        ? { type: 'i', value }
        : { type: 'f', value };
    }
    if (typeof value === 'boolean') {
      return { type: 'i', value: value ? 1 : 0 };
    }
    throw new Error(`Unsupported OSC arg type: ${typeof value}`);
  });
  udp.send({ address, args: oscArgs });
  sentCount += 1;
}

function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

async function step(n, checklist, address, args = []) {
  console.log(`\n[${n}] ${checklist}`);
  console.log(`    -> ${address} ${fmtArgs(args)}`);
  send(address, args);
  await sleep(SEND_DELAY_MS);
}

udp.on('message', (msg) => {
  if (msg.address === '/aura/reply' || msg.address?.startsWith('/aura/')) {
    replyCount += 1;
    const args = (msg.args ?? []).map((a) =>
      typeof a === 'object' && a !== null && 'value' in a ? a.value : a,
    );
    console.log(`    <- ${msg.address} ${fmtArgs(args)}`);
  }
});

udp.on('error', (err) => {
  console.error('[osc-smoke-full] UDP error:', err.message);
});

udp.on('ready', async () => {
  console.log('[osc-smoke-full] Listening for replies on UDP', LOCAL_PORT);
  console.log('[osc-smoke-full] Sending to 127.0.0.1:' + REMOTE_PORT);
  console.log('[osc-smoke-full] Starting Sprint 2 smoke test sequence…');

  try {
    await step(1, 'Ping: expect a /aura/reply with "pong".', '/aura/ping');
    await step(2, 'setTempo: expect Live tempo = 92 BPM.', '/aura/setTempo', [92]);
    await step(
      3,
      "setKey: expect Live 12 key indicator shows Cm.",
      '/aura/setKey',
      ['C', 'minor'],
    );
    await step(
      4,
      'createMidiTrack: expect a new MIDI track named "Bass".',
      '/aura/createMidiTrack',
      ['Bass'],
    );
    await step(
      5,
      'createMidiTrack: expect a new MIDI track named "Keys".',
      '/aura/createMidiTrack',
      ['Keys'],
    );
    await step(
      6,
      'createAudioTrack: expect a new audio track named "Sample".',
      '/aura/createAudioTrack',
      ['Sample'],
    );
    await step(
      7,
      'selectTrack 0: expect "Bass" highlighted in session view.',
      '/aura/selectTrack',
      [0],
    );
    await step(
      8,
      'loadDevice: expect EQ Eight loaded on Bass.',
      '/aura/loadDevice',
      [0, 'EQ Eight'],
    );
    await step(
      9,
      'setDeviceParam: expect EQ Eight band 1 enabled.',
      '/aura/setDeviceParam',
      [0, 'EQ Eight', '1 Filter On A', 1],
    );
    await step(
      10,
      'setDeviceParam: expect EQ Eight band 1 gain at +2 dB.',
      '/aura/setDeviceParam',
      [0, 'EQ Eight', '1 Gain A', 2],
    );
    await step(
      11,
      'setMixer volume: expect Bass volume at -6 dB.',
      '/aura/setMixer',
      [0, 'volume', -6],
    );
    await step(
      12,
      'setMixer panning: expect Bass panned 30% R.',
      '/aura/setMixer',
      [0, 'panning', 0.3],
    );

    const answer = await prompt(
      "\n[13] Did the new track 'Bass' appear with EQ Eight, +2dB at band 1, volume -6, pan 30%R? (y to continue, n to abort): ",
    );
    if (answer !== 'y') {
      console.log('[osc-smoke-full] Aborted by user.');
      udp.close();
      process.exit(0);
    }

    await step(
      14,
      "applySpv 'warm' on Keys (track 1): expect SPV device chain applied to Keys.",
      '/aura/applySpv',
      [1, 'warm', 'bass'],
    );
    await step(
      15,
      "applySpv 'lo-fi' on Sample (track 2): expect Redux + Saturator on Sample.",
      '/aura/applySpv',
      [2, 'lo-fi', '*'],
    );
    await step(
      16,
      'dropSample with missing file: expect a Max console warning about missing file.',
      '/aura/dropSample',
      ['/tmp/nonexistent.wav', 2],
    );

    // Give Max a moment to flush final replies.
    await sleep(500);

    console.log(
      `\n[osc-smoke-full] Ran ${sentCount} tools, ${replyCount} replies received.`,
    );
    console.log(
      '[osc-smoke-full] If everything matched the checklist, Sprint 2 round-trip is verified.',
    );
    udp.close();
    process.exit(0);
  } catch (err) {
    console.error('[osc-smoke-full] Error during sequence:', err);
    udp.close();
    process.exit(1);
  }
});

udp.open();
