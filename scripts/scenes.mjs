import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Painting } from '../src/renderer.js';
import { fieldScene } from '../src/history/stage.js';
import { fields, fieldLink, inYear } from '../src/history/catalog.js';
import * as THREE from 'three';
import { clearAt } from '../src/world/workshop.js';
import { at, stopsIn } from '../src/time/years.js';
import { purse } from '../src/time/walk.js';
import { sources } from '../src/time/register.js';
import { buildTime } from '../src/time/scene.js';

const studio = (slow = false) =>
  Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    display: { slow },
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.MeshBasicMaterial(),
    lamps: []
  });
const state = { night: 0, dusk: 0, living: true, peopleTime: 1 };
const budget = (w) => w.scene.children.reduce((n, m) => n + m.geometry.index.count / 3, 0);
test('one dated index for the dial, direct links and the five 1592 visits', () => {
  assert.equal(fields.length, 22);
  assert.equal(new Set(fields.map((e) => e.key)).size, fields.length);
  assert.deepEqual(
    inYear(1592).map((e) => e.key),
    ['busanjin', 'dongnae', 'flight', 'hansan', 'jinju']
  );
  assert.equal(new Set(fields.map((e) => e.person).filter(Boolean)).size, 5);
  for (const info of fields) {
    assert.equal(fieldLink('#scene/' + info.key), info);
    assert.ok(at(info.year) && info.story && info.when && info.verse.includes('/'));
    assert.ok(sources[info.ref]?.[1].startsWith('https://'));
  }
  for (const s of ['#scene/', 'scene/dongnae', '#scene/../x', '#scene/xyz', '#scene/constructor'])
    assert.equal(fieldLink(s), undefined);
});

for (const slow of [false, true])
  test(
    slow ? 'reduced formations and film controls' : 'full cast, formation, stage and buffer budgets',
    () => {
      for (const info of fields) {
        const w = studio(slow);
        const e = fieldScene(w, info.key);
        w.prepare(e.world);
        const p = { ...e.start },
          fresh = info.kind !== 'existing';
        e.paint(p, state);
        const count = w.scene.children.length;
        if (fresh) {
          assert.ok(count <= 82, info.key);
          assert.ok(budget(w) < 155000, info.key);
        }
        if (info.kind === 'siege' || info.kind === 'field') assert.ok(e.soldiers >= 180);
        if (info.kind === 'navy') assert.ok(e.ships >= 20);
        const signature = () =>
          w.scene.children
            .filter((m) => m.visible && m.userData.living)
            .map((m) => [...m.position.toArray(), m.rotation.y]);
        for (let i = 0; i < (e.chapters?.length || 1); i++) {
          if (e.chapters) e.jump(i, p);
          assert.ok(clearAt(e.world, p.x, p.z), info.key + '/' + i);
          for (const t of [0, 0.74, 6.2, 13.6, 19.8, 23.7, 30.1, 35.9, e.duration]) {
            if (fresh) e.elapsed = t;
            e.paint(p, state);
            assert.equal(w.scene.children.length, count, info.key);
            if (e.used) {
              const limit = e.capacity;
              assert.ok(e.used[0] < limit && e.used[1] < Math.ceil(limit * 0.46), info.key);
            }
            for (const m of w.scene.children) {
              assert.ok(Number.isFinite(m.position.x + m.position.y + m.position.z + m.rotation.y), info.key);
              if (m.visible && m.geometry.userData.quadStream) {
                const { attributes, drawRange } = m.geometry;
                for (const a of [attributes.position, attributes.tint]) {
                  const count = drawRange.count / 6 * 4 * a.itemSize;
                  assert.deepEqual(a.updateRanges, [{ start: 0, count }]);
                  assert.ok(count <= a.array.length);
                }
              }
            }
          }
        }
        e.reset(p);
        e.seek(7.39, p);
        e.active = false;
        e.paint(p, state);
        const shot = signature();
        e.step(0.18, p, 0, 0, state);
        assert.equal(e.elapsed, 7.39, info.key);
        e.seek(14, p);
        e.paint(p, state);
        assert.notDeepEqual(signature(), shot, info.key);
        e.seek(7.39, p);
        e.paint(p, state);
        assert.deepEqual(signature(), shot, info.key);
        e.seek(200, p);
        assert.equal(e.elapsed, e.duration);
        assert.equal(e.active, false);
        e.reset(p);
        assert.equal(e.elapsed, 0);
        assert.equal(e.active, true);
        for (let round = 0; round < 2; round++) {
          for (let j = 0; j < 60; j++) {
            e.step(0.12, p, 0, -0.095, state);
            if (j % 4 === 0) e.paint(p, state);
          }
          assert.equal(w.scene.children.length, count);
          e.reset(p);
        }
        w.clear();
        assert.equal(w.scene.children.length, 0);
      }
    }
  );
test('street conditions and wartime trade through the invasion and rebuilding', () => {
  for (const y of [1591, 1592, 1593, 1597, 1600, 1636, 1867]) {
    const shop = at(y).key,
      cost = [1592, 1593, 1597, 1636].includes(y) ? 2 : 1;
    assert.equal(purse(y).cost, cost);
    assert.equal(purse(y, 'get', shop).balance, 3 - cost);
    if (cost === 2) assert.equal(purse(y, 'get', shop).items.length, 1);
    assert.equal(purse(y, 'give', 0).balance, 3);
    for (const stop of stopsIn(y)) {
      const w = studio(),
        town = buildTime(w, stop);
      w.prepare(town);
      assert.ok(clearAt(town, town.start.x, town.start.z));
      assert.equal(!!town.chronicle, [1592, 1593, 1597, 1636].includes(y));
      const n = w.scene.children.length;
      for (let t = 0; t < 26; t += 0.42) town.chronicle?.(town.start, { ...state, peopleTime: t });
      assert.equal(w.scene.children.length, n);
      w.clear();
    }
  }
});
