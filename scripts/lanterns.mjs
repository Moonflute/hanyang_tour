import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { stroll } from '../src/routes.js';
import { walk } from '../src/town.js';
import { residents } from '../src/world/actors.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { lanternWalk, follow } from '../src/world/lamplighter.js';
import { clearAt } from '../src/world/workshop.js';
import { pick } from '../src/encounters.js';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const manual = { dx: 0, dz: 0, turn: 0 };
const noop = () => {};
test('A lantern in each town leads to a real view, yields the path and returns on foot', () => {
  const world = Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.ShaderMaterial(),
    lamps: []
  });
  const lines = new Set();
  const names = new Set();
  for (const stop of byId.values()) {
    const id = stop.id;
    const town = createStop(world, stop);
    world.prepare(town);
    const player = { ...town.lantern.arrival };
    const actor = town.bearer;
    const { goal, greeting, last } = lanternWalk(town);
    const f = town.figures.find((f) => f.actor === actor);
    const home = actor.patrol.home;
    names.add(actor.name);
    lines.add(greeting);
    lines.add(last);
    assert.ok(goal.name && actor.patrol.plan && distance(home, goal.arrival) > 3.11, id);
    for (const [w, h] of [
      [390, 820],
      [1366, 760]
    ]) {
      for (const night of [0, 1])
        assert.equal(pick(town, player, night, w, h)?.name, actor.name, id + ' talk ' + w + ' ' + night);
    }
    const path = stroll(player, noop, noop, { querySelector: () => ({}) });
    const dt = 0.151;
    let time = 0;
    function advance(move, quiet = false) {
      const before = { x: actor.x, z: actor.z };
      const { dx, dz } = path.read(dt, move);
      walk(player, dx, dz, town.blocks);
      time += dt;
      residents(town, player, { time, night: 1 }, quiet ? 0 : dt, quiet);
      assert.ok(distance(before, actor) < dt * 1.8 + 0.02, id + ' jumped');
      assert.ok(clearAt(town, actor.x, actor.z, 0.289), id + ' obstacle');
      assert.ok(
        [player.x, player.z, player.yaw, player.pitch, f.yaw, ...town.movingLamp].every(Number.isFinite),
        id
      );
      assert.ok(Math.hypot(f.mesh.position.x - actor.x, f.mesh.position.z - actor.z) < 0.001, id + ' feet');
      const [x, y, z] = town.movingLamp;
      assert.ok(
        Math.hypot(x - actor.x, z - actor.z) < 0.9 && y - town.elevation(actor) > 0.52,
        id + ' light'
      );
    }
    const spoken = [];
    const arrive = (line) => spoken.push(line);
    assert.ok(follow(town, player, path, arrive), id);
    for (let n = 0; n < 10; n++) advance(manual);
    advance({ ...manual, dx: 0.002 });
    assert.ok(!path.active && !actor.patrol.leading && !spoken.length, id + ' manual step');
    assert.ok(follow(town, player, path, arrive), id);
    for (let n = 0; n < 1100 && path.active; n++) advance(manual, stop.number % 5 === 0);
    assert.equal(spoken[0], last, id + ' came to the end');
    assert.ok(distance(player, goal.arrival) < 0.045, id + ' view');
    assert.ok(distance(actor, player) > 1 && distance(actor, player) < 3, id + ' aside');
    assert.ok(Math.cos(player.yaw - goal.arrival.yaw) > 0.999, id + ' faced the view');
    assert.ok(
      f.bones.every((m) => m.elements.every(Number.isFinite)),
      id + ' rig'
    );
    if (stop.number % 2 === 0) {
      assert.ok(follow(town, player, path, arrive), id + ' return');
      for (let n = 0; n < 1100 && path.active; n++) advance(manual);
      assert.equal(spoken.length, 2, id + ' arrived back');
      assert.ok(distance(player, home) < 0.05, id + ' returned home');
    } else {
      Object.assign(player, { x: 68, z: 54 });
      for (let n = 0; n < 1400 && distance(actor, home) > 0.1; n++) advance(manual);
      assert.ok(distance(actor, home) < 0.11, id + ' free return');
    }
    world.clear();
  }
  assert.equal(lines.size, 80);
  assert.equal(names.size, 40);
});
