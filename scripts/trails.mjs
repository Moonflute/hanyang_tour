import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { routeFinder } from '../src/routes.js';
import { pick } from '../src/encounters.js';
import { passages } from '../src/poetry.js';
import { Painting } from '../src/renderer.js';
import { byId } from '../src/world/gazetteer.js';
import { clearAt } from '../src/world/workshop.js';
import { survey, unpack } from '../src/world/parcel.js';
import { animateTrail, hasTrail, trailNotes, hammerFalls } from '../src/world/trails.js';

test('A mill strike sounds only when the descending pestle reaches the mortar', () => {
  const cycle = Math.PI / (0.538 * 2);
  for (let i = 0; i < 16; i++) {
    const hit = cycle * (i + 0.843);
    assert.equal(hammerFalls(hit - 0.04, hit + 0.03), true);
    assert.equal(hammerFalls(hit + 0.03, hit + cycle - 0.05), false);
    assert.equal(hammerFalls(hit, hit), false);
  }
});

const gallery = {
  ink: new THREE.ShaderMaterial({ side: THREE.DoubleSide }),
  shade: new THREE.ShaderMaterial(),
  add: Painting.prototype.add
};
test('A west trail in each province joins the town at both ends, even after a worker transfer', () => {
  const provinces = new Set();
  for (const stop of byId.values()) {
    if (!hasTrail(stop.id)) continue;
    const { id } = stop;
    provinces.add(stop.province);
    const { body, buffers } = survey(id);
    const next = structuredClone(body, { transfer: buffers });
    const { town, scene } = unpack(gallery, next, { x: 42, z: 37 });
    const { trail, trailNote } = town;
    const where = trail.arrival;
    assert.ok(town.places.includes(trail));
    assert.equal(town.area(where), trail.name);
    assert.ok(Math.abs(town.elevation(where) - trail.rise) < 0.04, id);
    assert.ok(trailNotes[trailNote.code][1].length > 60, id);
    assert.ok(town.figures.find((f) => f.actor.venue?.startsWith(trail.name))?.end, id + ' resident');
    for (const [w, h] of [
      [390, 820],
      [1140, 702]
    ]) {
      assert.equal(pick(town, where, 0, w, h)?.code, trailNote.code, id + ' caption');
    }
    const voice = passages();
    const lines = [];
    for (let j = 0; j < 14; j++) {
      const line = voice.check(0.5, town, where, { intro: 0, turn: 0 }, { sky: 'clear', hour: 'day' }, true);
      if (line) lines.push(line);
    }
    assert.deepEqual(lines, ['path' + stop.province + '-0']);
    const path = routeFinder(town, town.start);
    for (const z of [3.1, 14.13]) {
      const p = { x: -21.93, z };
      assert.ok(clearAt(town, p.x, p.z) && path(p) && routeFinder(town, p)(where), id + ' mouth ' + z);
    }
    const sample = (x, z) => {
      assert.ok(clearAt(town, x, z) && path({ x, z }), id + ' inner path ' + x);
      return town.elevation({ x, z });
    };
    if (id === 'damyang') assert.ok(sample(-43, 0.87) > 0.8);
    if (id === 'dongnae') sample(-41.27, -3.93);
    if (id === 'gapsan') assert.ok(sample(-43, -3.22) > 5);
    if (id === 'ganghwa') sample(-42, 1.056);
    // Check the actual triangles down to the ground and at face height.
    // Leaves are two-sided. Catching even a transparent card is useful here.
    const route = path(where).waypoints;
    scene.updateMatrixWorld();
    const parts = scene.children.filter(
      (o) => o.userData.actor == null && !o.userData.machine && o.material === gallery.ink
    );
    const casts = new THREE.Raycaster();
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1],
        b = route[i],
        d = Math.hypot(b.x - a.x, b.z - a.z),
        n = Math.ceil(d / 0.21);
      for (let j = 0; j < n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n,
          z = a.z + ((b.z - a.z) * j) / n;
        if (x > -21.07) continue;
        const y = town.elevation({ x, z });
        const message = id + ' at ' + x.toFixed(1) + ', ' + z.toFixed(1);
        casts.ray.origin.set(x, y + 1.605, z);
        casts.ray.direction.set(0, -1, 0);
        casts.far = 1.81;
        const hits = casts.intersectObjects(parts);
        assert.ok(
          hits.some((hit) => Math.abs(hit.point.y - y) < 0.19),
          message + ' missing ground'
        );
        assert.ok(
          hits.every((hit) => hit.distance > 0.45),
          message + ' below eye'
        );
        casts.ray.direction.set((b.x - a.x) / d, 0, (b.z - a.z) / d);
        casts.far = 0.214;
        assert.ok(!casts.intersectObjects(parts).length, message + ' blocks eyes');
      }
    }
    const machines = scene.children.filter((o) => o.userData.machine);
    assert.equal(machines.length, id === 'geumgang' ? 3 : id === 'hwangju' ? 2 : 0);
    for (const p of machines) {
      p.updateMatrix();
      const initial = p.matrix.clone();
      animateTrail(p, 0.83);
      p.updateMatrix();
      assert.ok(!initial.equals(p.matrix) && p.matrix.elements.every(Number.isFinite));
    }
    Painting.prototype.release(scene);
  }
  assert.equal(provinces.size, 8);
});
