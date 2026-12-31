import test from 'node:test';
import assert from 'node:assert/strict';
import { Ambience } from '../src/audio.js';

function studio(t) {
  const sounds = new Ambience({}, { x: 0, z: 0 }, { stop: {} });
  const stats = { started: 0, stopped: 0, suspended: 0 };
  const gain = { gain: { setTargetAtTime() {} }, connect() {}, disconnect() {} };
  sounds.context = {
    currentTime: 0,
    resume: async () => {},
    suspend: async () => { stats.suspended++; },
    createGain: () => ({ ...gain }),
    decodeAudioData: async () => ({}),
    createBufferSource: () => ({
      connect() {}, disconnect() {},
      start() { stats.started++; },
      stop() { stats.stopped++; }
    })
  };
  sounds.master = sounds.score = sounds.surroundings = gain;
  t.mock.method(sounds, 'update', () => {});
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  return { sounds, stats, fetch };
}

test('closing the audio bus frees loops and effects after the fade, unless reopened', async (t) => {
  const { sounds, stats, fetch } = studio(t);
  await sounds.toggle();
  assert.equal(fetch.mock.callCount(), 0);
  sounds.layer('morning', 1, true);
  await sounds.buffer('morning');
  assert.equal(stats.started, 1);
  for (const name of ['paper', 'drum', 'woodbell', 'mallet', 'coin', 'tea', 'cannon']) await sounds.buffer(name);
  assert.equal(sounds.samples.size, 6);
  assert.ok(sounds.samples.has('morning'));
  assert.ok(!sounds.samples.has('paper'));
  await sounds.toggle();
  t.mock.timers.tick(450);
  await sounds.toggle();
  t.mock.timers.tick(900);
  assert.equal(stats.stopped, 0);
  assert.equal(stats.suspended, 0);
  sounds.pause(true);
  assert.equal(sounds.birdTimer, null);
  sounds.pause(false);
  assert.ok(sounds.birdTimer);
  await sounds.toggle();
  t.mock.timers.tick(900);
  assert.equal(stats.stopped, 1);
  assert.equal(stats.suspended, 2);
  assert.equal(sounds.layers.size, 0);
  assert.equal(sounds.samples.size, 0);
  assert.equal(sounds.effects.size, 0);
  assert.equal(sounds.birdTimer, null);
});

test('a late decode cannot restart a retired loop or a muted effect', async (t) => {
  const { sounds, stats, fetch } = studio(t);
  await sounds.toggle();
  sounds.volume(0.6, 0);
  await sounds.effect('coin');
  assert.equal(fetch.mock.callCount(), 0);
  sounds.layer('morning', 1, true);
  const late = sounds.buffer('morning');
  sounds.releaseSounds();
  sounds.layer('morning', 1, true);
  await late;
  await sounds.buffer('morning');
  assert.equal(stats.started, 1);
  sounds.layer('morning', 0, true);
  t.mock.timers.tick(4200);
  assert.equal(sounds.samples.size, 0);
  assert.equal(stats.stopped, 1);
});
