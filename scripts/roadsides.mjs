import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { buildTime } from '../src/time/scene.js';
import { at } from '../src/time/years.js';
import { InkBatch } from '../src/geometry.js';
import { ornament } from '../src/life/ornaments.js';
import { survey } from '../src/world/parcel.js';

function studio() {
  return Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.MeshBasicMaterial(),
    lamps: []
  });
}
test('decorative band has separate bounded UVs, and worker transport preserves the ink', () => {
  const b = new InkBatch();
  for (const n of ['lotus', 'stone', 'door', 'bars', 'end', 'batten', 'blossom'])
    ornament(b, n, 0, 2, 0, 1, 1);
  const g = b.geometry();
  assert.equal(g.index.count, 42);
  const cells = new Set();
  for (let i = 0; i < 28; i++) {
    const u = g.attributes.uv.getX(i),
      v = g.attributes.uv.getY(i);
    assert.ok(u > 2 && u < 3 && v > 0 && v < 1);
    if (!(i % 4)) cells.add([u, v].join());
  }
  assert.equal(cells.size, 7);
  const { body } = survey('hanyang');
  let hits = 0;
  for (const part of body.meshes) {
    const uv = part.attributes.uv.array;
    for (let i = 0; i < uv.length; i += 2)
      if (uv[i] > 2 && uv[i + 1] > g.attributes.uv.getY(0) && uv[i + 1] <= g.attributes.uv.getY(6)) hits++;
  }
  assert.ok(hits > 300);
});

import { streetLife, everyday } from '../src/life/neighbours.js';
import { arrange } from '../src/leisure/fair.js';
import { clearAt } from '../src/world/workshop.js';
import { stops } from '../src/world/gazetteer.js';
test('every village has space for the four daily visits with alternating speech, a limited cast and no retained geometry', () => {
  for (const stop of stops) {
    const w = studio(),
      town = createStop(w, stop);
    arrange(town);
    streetLife(town);
    streetLife(town);
    assert.equal(town.yards.length, 4, stop.id);
    const n = w.scene.children.length;
    for (const site of town.yards) {
      assert.ok(clearAt(town, site.point.x, site.point.z));
      if (stop.number % 5) continue;
      const s = { peopleTime: 1, night: 0, rain: 0, living: true };
      site.selected = 18;
      const a = everyday(w, town, site.point, s);
      s.peopleTime = 5;
      const b = everyday(w, town, site.point, s);
      assert.notEqual(a[0], b[0]);
      assert.ok(w.scene.children.length <= n + 7);
      for (const f of site.cast.stage.figures)
        assert.ok(f.bones.every((m) => m.elements.every(Number.isFinite)));
      s.rain = 1;
      everyday(w, town, site.point, s);
      site.selected = 0;
      assert.equal(w.scene.children.length, n);
    }
    w.clear();
  }
});

import { countryside } from '../src/life/country.js';
test('four wind landscapes share the clock, change season and fit a bounded mesh budget', () => {
  for (const [id, kind] of [
    ['damyang', 'bamboo'],
    ['hwangju', 'rice'],
    ['geumgang', 'falls'],
    ['hanyang', 'reeds']
  ]) {
    const w = studio(),
      town = createStop(w, byId.get(id));
    const before = w.scene.children.length;
    countryside(w, town);
    const ms = w.scene.children.slice(before);
    assert.ok(ms.some((m) => m.userData.flora === kind));
    assert.ok(ms.reduce((s, m) => s + m.geometry.index.count / 3, 0) < 12500);
    countryside(w, town);
    assert.equal(w.scene.children.length, before + ms.length);
    for (const [, name, p] of town.scenic) {
      assert.ok(clearAt(town, p.x, p.z, 0.31), id + ' ' + name);
      for (const season of ['spring', 'winter', 'summer', 'autumn', 'local'])
        for (const m of ms) {
          m.userData.living(m, p, { time: 3, season, rain: 1 });
          assert.ok(Number.isFinite(m.rotation.z + m.position.z));
          assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
        }
    }
    w.clear();
  }
});

import { rides, outing } from '../src/life/rides.js';
test('round trips stop exactly on shore, never unload into water or carry a seated bob', () => {
  for (const [id] of rides) {
    const w = studio(),
      t = outing(w, id),
      p = { ...t.start },
      state = { time: 1, living: true };
    t.paint(p, state);
    const lift = t.lift;
    assert.ok(lift !== 0);
    for (let i = 0; i < 8; i++) t.step(0.16, p, 0, 0);
    t.action(0, p);
    const stop = p.z;
    t.step(0.217, p, 0, 0);
    assert.equal(stop, p.z);
    t.action(0, p);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 230; i++) t.step(0.219, p, 0, 0);
      t.paint(p, state);
      assert.equal(t.primary, '돌아가기');
      assert.ok(j === 0 ? p.z < -30 : Math.abs(p.z) < 1);
      t.action(1, p);
      assert.equal(t.lift, 0);
      assert.ok(clearAt(t.world, p.x, p.z));
      t.action(0, p);
      t.action(0, p);
      assert.ok(t.active);
    }
    assert.ok(w.scene.children.reduce((n, o) => n + o.geometry.index.count / 3, 0) < 100000);
    w.clear();
  }
});
