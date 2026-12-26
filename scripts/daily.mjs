import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { clearSegment } from '../src/routes.js';
import { byId } from '../src/world/gazetteer.js';
import { survey, unpack } from '../src/world/parcel.js';
import { residents } from '../src/world/actors.js';
import { clearAt } from '../src/world/workshop.js';
import { pick, greet } from '../src/encounters.js';
import { sampleLine, whereTo } from '../src/world/bundles.js';

const screen = Object.assign(Object.create(Painting.prototype), {
  scene: new THREE.Scene(),
  ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } }, side: THREE.DoubleSide }),
  shade: new THREE.ShaderMaterial(),
  lamps: []
});

test('The market, tea and lamplight rounds all run after a worker transfer', () => {
  const packages = new Set(),
    names = new Set(),
    lines = new Set(),
    faults = [];
  let all = 0,
    curves = 0,
    completed = 0;
  for (const id of byId.keys()) {
    const { body, buffers } = survey(id);
    screen.eye = body.town.goods.arrival;
    const { scene, town, lamps } = unpack(screen, structuredClone(body, { transfer: buffers }), screen.eye);
    Object.assign(screen, { scene, lamps });
    screen.prepare(town);
    const visiting = town.figures.filter((f) => f.actor.visits);
    const check = (ok, why) => {
      if (!ok) faults.push(id + ' ' + why);
    };
    const city = id === 'hanyang';
    check(town.host.name === '길동무' && town.host.x === town.guide.x, 'host after transfer');
    check(town.market.x === town.stall.x && town.market.z === town.stall.z, 'wrong shop');
    check(town.stall !== town.runner, 'shopkeeper and carrier');
    for (const [w, h] of [
      [320, 568],
      [1366, 768]
    ])
      for (const night of [0, 1])
        check(
          pick(town, town.host.arrival, night, w, h) === town.guide &&
            pick(town, town.market.arrival, night, w, h) === town.stall,
          'market at ' + w + ' night=' + night
        );
    check(visiting.length === (city ? 14 : 5), 'schedules');
    const a = town.runner,
      face = town.goods.arrival;
    const runner = visiting.find((f) => f.actor === a);
    assert.ok(runner?.detail, id);
    const label = a.name;
    names.add(label);
    packages.add(a.parcel);
    lines.add(sampleLine(id));
    check(clearAt(town, face.x, face.z, 0.29), 'arrival');
    for (const [w, h] of [
      [390, 820],
      [1366, 768],
      [320, 576]
    ])
      for (const night of [0, 1]) {
        check(pick(town, face, night, w, h) === a, label + ' ' + w + ' ' + night);
      }
    check(runner.detail.index.count / 3 <= 4400, 'close outfit');
    check(runner.far.index.count / 3 <= 600, 'distant outfit');
    for (const g of [runner.far, runner.detail]) {
      const { position, joint, tint } = g.attributes;
      check(
        position.array.every(Number.isFinite) &&
          position.count === joint.count &&
          position.count === tint.count,
        'mesh'
      );
      check(joint.array.filter((j) => j === 8).length > 24, 'tray');
    }
    for (const f of visiting) {
      check(f.actor.visits.length === 3, 'number of stops');
      for (const p of f.actor.visits) {
        all++;
        curves += +(p.points.length > 2);
        for (let i = 1; i < p.points.length; i++)
          assert.ok(clearSegment(p.points[i - 1], p.points[i], town.blocks, 0.294), id + ' ' + p.kind);
      }
    }
    // Keep the same player while the sky changes. Ordinary passers-by, the
    // workshop, the lantern bearer and the evening guests all share the paths.
    const viewer = { x: city ? 28 : 0, z: city ? -16 : 25, yaw: 0 };
    const dt = 0.1737;
    const state = { time: 0, night: 0, dusk: 0 };
    for (const hour of [0, 1, 2, 0]) {
      state.night = +(hour === 2);
      state.dusk = +(hour === 1);
      const found = new Set();
      for (let k = 0; k < 540; k++) {
        state.time += dt;
        if (city) viewer.z = k % 2 ? -7 : -48;
        if (k % 6 === 0) viewer.yaw += 0.12;
        for (const f of visiting) {
          f.lastX = f.actor.x;
          f.lastZ = f.actor.z;
        }
        residents(town, viewer, state, dt, true);
        for (const f of visiting) {
          const a = f.actor;
          if (
            Math.hypot(a.x - f.lastX, a.z - f.lastZ) > 0.19 ||
            !Number.isFinite(f.yaw) ||
            !clearAt(town, a.x, a.z, 0.293)
          )
            assert.fail(id + ' ' + a.name + ' jumps or crosses a wall');
          if (f.visit === hour && a.reached && !found.has(f)) {
            check(Math.hypot(a.x - f.end.x, a.z - f.end.z) < 0.01, 'stopped early');
            const { words, label } = whereTo(a, town);
            check(words && label && !/undefined/.test(words + label), 'greeting');
            found.add(f);
            completed++;
          }
        }
      }
      for (const f of visiting) check(found.has(f), f.actor.name + ' ' + f.actor.visits[hour].kind);
    }
    // A greeting pauses the current errand and disabling animation freezes it.
    const location = [a.x, a.z];
    greet(town, a, face, 1.74);
    for (const dt of [0.13, 0.2, 0.05, 0]) {
      state.time += dt;
      residents(town, face, state, dt, true);
      assert.deepEqual([a.x, a.z], location);
    }
    screen.clear();
  }
  assert.equal(packages.size, 40);
  assert.equal(names.size, 40);
  assert.equal(lines.size, 40);
  assert.deepEqual(faults, []);
  assert.equal(all, 627);
  assert.equal(completed, 836);
  console.log(all + ' routes of which ' + curves + ' turn corners and ' + completed + ' completed visits.');
});
