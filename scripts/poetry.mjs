import test from 'node:test';
import assert from 'node:assert/strict';
import { passages } from '../src/poetry.js';
import { localVerses, occasions, poemById, poemPlace } from '../src/verses.js';
import { byId } from '../src/world/gazetteer.js';

test('each original verse fits two columns and is safe to reopen from the journal', () => {
  assert.deepEqual(Object.keys(localVerses).sort(), [...byId.keys()].sort());
  const words = new Set();
  const read = (id) => {
    const text = poemById(id);
    const parts = text.split('/');
    assert.equal(parts.length, 2);
    for (const line of parts) assert.ok([...line].length <= 13 && line.length >= 4, text);
    assert.ok(!words.has(text));
    words.add(text);
  };
  for (const id of byId.keys()) read(id);
  for (const [key, items] of Object.entries(occasions)) {
    for (const i of items.keys()) {
      const id = key + '-' + i;
      read(id);
      assert.ok(poemPlace(id));
    }
  }
  assert.equal(words.size, 82);
  for (const id of ['constructor', 'bogus', 'rain--2', 'rain-80', 'rain-constructor', '__proto__-4'])
    assert.ok(!poemById(id));
});

test('poems only respond to unpaused visits, scenes and the immediate landscape', () => {
  const town = {
    stop: byId.get('hanyang'),
    water: [-41, -31],
    crossings: [[-2, -42, 2, -30]],
    stall: { x: 16, z: 2 }
  };
  const pos = { x: 0, z: 0 },
    state = { intro: 0, turn: 0, aloft: false, lamp: false };
  const light = { hour: 'dusk', sky: 'clear' };
  const timer = passages();
  const read = (seconds, allow = true) => {
    const words = [];
    for (let i = 0; i < seconds * 10; i++) {
      const id = timer.check(0.1, town, pos, state, light, allow);
      if (id) words.push(id);
    }
    return words;
  };
  assert.deepEqual(read(4), []);
  assert.deepEqual(read(3), ['hanyang']);
  light.hour = 'night';
  assert.deepEqual(read(5), []);
  assert.deepEqual(read(19), ['night-0']);
  assert.deepEqual(read(20), []);
  pos.z = -35;
  assert.deepEqual(read(4), ['bridge-0']);
  pos.z = -5;
  state.aloft = true;
  assert.deepEqual(read(18), ['flight-0']);
  state.aloft = false;
  assert.deepEqual(read(24), []);
  light.sky = 'rain';
  state.turn = 1;
  assert.deepEqual(read(5), []);
  state.turn = 0;
  assert.deepEqual(read(2), ['rain-0']);
  town.stop = byId.get('jeju');
  assert.deepEqual(read(17), ['jeju']);
  town.stop = byId.get('suwon');
  assert.deepEqual(read(35, false), []);
  light.sky = 'clear';
  state.tea = true;
  assert.deepEqual(read(3), ['tea-0']);
});
