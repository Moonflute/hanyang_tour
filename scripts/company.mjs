import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { costume, distantCostume, pivots, cuffs } from '../src/world/costume.js';
import { framing } from '../src/conversation.js';
import { swatch } from '../src/world/attire.js';
import { occupations, residents, speak, part, drawActor, beginDay } from '../src/world/actors.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { clearAt } from '../src/world/workshop.js';

function checkFoot(town, f) {
  const point = new THREE.Vector3();
  let lowest = Infinity;
  for (const k of [6, 7]) {
    for (const z of [-0.097, 0.187]) {
      point.set(k === 6 ? -0.1 : 0.1, 0.004, z).applyMatrix4(f.bones[k]);
      lowest = Math.min(lowest, point.y);
    }
  }
  const shoe = f.mesh.position.y + f.mesh.scale.y * lowest;
  const street = town.elevation(f.actor) + 0.007 + 0.004 * f.mesh.scale.y;
  assert.ok(Math.abs(shoe - street) < 0.001, town.stop.id + ' planted foot, error ' + (shoe - street));
}

test('a held leg pose stays planted between animation ticks on both level and rising streets', () => {
  const painting = Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.MeshBasicMaterial(),
    lamps: []
  });
  const town = {
    stop: { id: 'slope', number: 1 },
    start: { x: 0, z: 4, yaw: 0 },
    blocks: [],
    figures: [],
    elevation: ({ x }) => Math.max(0, x) * 0.12
  };
  const actor = { kind: 'neighbour', art: 8, x: -2, z: 0, beat: { x: 6, z: 0 } };
  drawActor({ town, painting, figures: town.figures }, actor);
  beginDay(town, painting);
  const [f] = town.figures;
  f.wait = 0;
  let time = 0;
  for (const [distance, hz] of [[4, 60], [9, 120], [17, 30]]) {
    let held = 0;
    for (let i = 0; i < hz * 2; i++) {
      const dt = 1 / hz;
      const eye = { x: actor.x, z: distance, yaw: 0 };
      const y = f.mesh.position.y - town.elevation(actor);
      const last = f.lastPose;
      time += dt;
      residents(town, eye, { night: 0, time }, dt);
      checkFoot(town, f);
      if (last === f.lastPose) {
        held++;
        assert.ok(Math.abs(f.mesh.position.y - town.elevation(actor) - y) < 1e-8);
      }
    }
    assert.ok(held > 0 && held < hz * 2);
  }
  assert.ok(actor.x > 1);
  const ground = town.elevation(actor) + 0.007;
  assert.ok(f.mesh.position.y > ground);
  speak(f, town.start, 1.605, 0, 0);
  speak(f, town.start, 1.605, 0.2, 0.2);
  assert.ok(Math.abs(f.mesh.position.y - ground) < 1e-8);
  part(f);
  residents(town, town.start, { night: 0, time }, 0, true);
  checkFoot(town, f);
  // Pause on the slope and settle both shoes without retaining a stale lift.
  for (let i = 0; i < 60; i++) {
    time += 1 / 60;
    residents(town, { x: actor.x, z: 1, yaw: 0 }, { night: 0, time }, 1 / 60);
  }
  assert.equal(f.walk, 0);
  assert.ok(Math.abs(f.mesh.position.y - town.elevation(actor) - 0.007) < 1e-8);
  painting.clear();
});

test('all 24 characters have solid profiles and a compact outfit for the far bank', () => {
  for (const [art, name] of occupations.entries()) {
    const detailed = costume(art);
    const small = distantCostume(art);
    const mesh = (g) => {
      const { position, tint, joint, uv } = g.attributes;
      assert.ok(position.array.every(Number.isFinite) && uv.array.every(Number.isFinite));
      assert.ok(g.index.array.every((k) => k < position.count));
      assert.equal(joint.count, position.count);
      assert.equal(tint.count, position.count);
      assert.equal(uv.count, position.count);
      assert.ok(joint.array.every((k) => k < pivots.length));
      assert.ok(new Set(joint.array).size >= (art === 20 ? 2 : 6), name);
      g.computeBoundingBox();
      const s = g.boundingBox.getSize(new THREE.Vector3());
      assert.ok(s.z > 0.36 && s.x > 0.46 && s.y > 1.25, name);
      g.dispose();
    };
    mesh(detailed);
    mesh(small);
    assert.ok(detailed.index.count / 3 < 4400);
    assert.ok(small.index.count / detailed.index.count < 0.21, name);
  }
});

test('streets are busy, anchored hosts work in place, walkers respect walls, light and the river', () => {
  const world = Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.ShaderMaterial(),
    lamps: []
  });
  let walkers = 0;
  for (const id of ['hanyang', 'gangneung', 'namwon', 'dongnae', 'jeju', 'pyeongyang', 'hoeryeong']) {
    const town = createStop(world, byId.get(id));
    world.prepare(town);
    const hero = town.figures.find((f) => f.actor === town.guide);
    assert.ok(hero.detail);
    const hand = hero.bones[3].clone();
    const player = { ...town.start };
    const moved = new Set();
    for (let t = 1; t <= 136; t++) {
      const dt = 0.165;
      player.yaw += 0.12;
      residents(town, player, { night: t > 60 ? 1 : 0, time: t * dt }, dt);
      for (const f of town.figures) {
        const { x, z } = f.actor;
        if (f.end && Math.hypot(f.home.x - x, f.home.z - z) > 0.3) {
          assert.ok(clearAt(town, x, z, 0.284), id + ' ' + f.actor.name);
          moved.add(f);
        }
        if (f.walk > 0 && !f.actor.night) checkFoot(town, f);
        assert.ok(Math.hypot(x - f.mesh.position.x, z - f.mesh.position.z) < 1e-5);
        assert.ok(f.bones.every((m) => m.elements.every(Number.isFinite)));
      }
    }
    assert.ok(!hero.bones[3].equals(hand));
    assert.equal(hero.home.x, town.guide.x);
    assert.equal(hero.home.z, town.guide.z);
    assert.ok(moved.size > 1, id);
    walkers += moved.size;
    const detail = hero.detail;
    let disposed = false;
    detail.addEventListener('dispose', () => (disposed = true));
    residents(town, { x: -77, z: 80, yaw: 0 }, { night: 1, time: 24 }, 0.18);
    assert.ok(disposed && !hero.detail);
    world.clear();
  }
  console.log('Walkers observed in seven settlements', walkers);
});
test('38 workshops run a complete work cycle and two troupes perform on raised stages', () => {
  const world = Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } }, side: THREE.DoubleSide }),
    shade: new THREE.ShaderMaterial(),
    lamps: []
  });
  const stories = new Set();
  let live = 0,
    crafts = 0;
  for (const stop of byId.values()) {
    const town = createStop(world, stop);
    world.prepare(town);
    const actor = town.worker;
    assert.ok(actor?.job, stop.id);
    const f = town.figures.find((x) => x.actor === actor);
    assert.ok(actor.lines.length === 4 && actor.lines[2].length > 42, stop.id);
    stories.add(actor.lines[0]);
    const player = town.workplace.arrival;
    const stage = actor.platform;
    const sight = new THREE.Vector3(player.x, 1.605 + town.elevation(player), player.z);
    const face = new THREE.Vector3(f.home.x, 1.527 * f.mesh.scale.y + f.mesh.position.y, f.home.z);
    const ray = new THREE.Raycaster(
      sight,
      face.clone().sub(sight).normalize(),
      0.004,
      sight.distanceTo(face) - 0.245
    );
    const props = world.scene.children.filter(
      (m) =>
        m.material === world.ink &&
        m.userData.actor == null &&
        m.geometry.boundingBox.distanceToPoint(sight) < 4.3
    );
    world.scene.updateMatrixWorld();
    assert.equal(ray.intersectObjects(props, false).length, 0, stop.id + ' view of face');
    const hands = f.bones[2].clone();
    if (stage) {
      assert.equal(town.figures.filter((q) => q.actor.platform).length, 3);
      assert.equal(f.end, null);
      live++;
    } else {
      assert.equal(f.end, actor.beat, stop.id);
      crafts++;
    }
    let reached = false,
      returned = false;
    // A virtual visitor standing across the workbench should be able to see
    // the worker finish a piece, take it to the side and return on foot.
    for (let frame = 1; frame <= 245; frame++) {
      const dt = 0.132;
      residents(town, player, { night: 0, time: dt * frame }, dt);
      assert.ok(
        f.bones.every((b) => b.elements.every(Number.isFinite)),
        stop.id
      );
      if (frame === 1) {
        assert.ok(f.detail && f.far);
        for (const g of [f.detail, f.far]) {
          assert.ok(g.attributes.position.array.every(Number.isFinite), stop.id);
          assert.equal(g.attributes.joint.count, g.attributes.position.count);
          assert.ok(g.attributes.joint.array.every((i) => i < pivots.length));
        }
      }
      if (stage) {
        assert.ok(Math.abs(f.mesh.position.y - 0.427) < 0.005);
        for (const [arm, cloth] of [
          [2, 8],
          [3, 10]
        ]) {
          const wrist = new THREE.Vector3(...cuffs[arm - 2]);
          const seam = wrist.clone().applyMatrix4(f.bones[cloth]);
          assert.ok(wrist.applyMatrix4(f.bones[arm]).distanceTo(seam) < 1e-6);
        }
        continue;
      }
      assert.ok(clearAt(town, actor.x, actor.z, 0.29), stop.id);
      if (Math.hypot(f.end.x - actor.x, f.end.z - actor.z) < 0.085) reached = true;
      if (reached && Math.hypot(f.home.x - actor.x, f.home.z - actor.z) < 0.085) returned = true;
    }
    assert.ok(!f.bones[2].equals(hands), stop.id);
    if (!stage) assert.ok(reached && returned, stop.id);
    else {
      speak(f, player, sight.y, 0, 0);
      const legs = f.bones.slice(4, 8).map((m) => m.clone());
      speak(f, player, sight.y, 1.147, 0.375);
      assert.ok(
        legs.every((leg, i) => leg.equals(f.bones[4 + i])),
        stop.id + ' greeting'
      );
      part(f);
    }
    world.clear();
  }
  assert.deepEqual([crafts, live, stories.size], [38, 2, 40]);
});

test('a local host faces the visitor and leaves the traveller in the same street', () => {
  const palettes = [...byId.values()].map((stop) => swatch(1 + stop.number).join(' '));
  assert.equal(new Set(palettes).size, 40);
  const world = Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.ShaderMaterial(),
    lamps: [],
    settings: { tanHalfFov: {}, opticalShift: { value: new THREE.Vector2() } }
  });
  const town = createStop(world, byId.get('hanyang'));
  world.prepare(town);
  const f = town.figures.find((f) => f.actor === town.guide);
  const old = f.mesh.position.clone();
  const player = { ...town.host.arrival },
    eye = 1.605 + town.elevation(player);
  speak(f, player, eye, 0, 0);
  assert.ok(f.bones[11].equals(f.bones[1]) && f.bones[12].equals(f.bones[1]));
  const blink = 3.167 + 0.28 * f.phase + 0.51 - f.phase * 1.831;
  speak(f, player, eye, blink, 0.357);
  assert.ok(!f.bones[11].equals(f.bones[1]));
  assert.ok(!f.bones[12].equals(f.bones[1]));
  assert.ok(f.bones.every((m) => m.elements.every(Number.isFinite)));
  for (const [width, height] of [
    [320, 568],
    [390, 820],
    [568, 320],
    [812, 375],
    [1024, 840],
    [1440, 900]
  ]) {
    const below = width <= height;
    const left = below ? 22 : width * 0.47,
      top = below ? height * 0.45 : 25;
    const view = framing(player, eye, f, { left, top }, width, height);
    const camera = (world.camera = new THREE.PerspectiveCamera(below ? 70 : 57, width / height, 0.042, 105));
    camera.position.set(player.x, eye, player.z);
    camera.rotation.set(view.pitch, -view.yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    world.lensAt(view.zoom, view.shiftX, view.shiftY, width, height);
    for (const y of [1.272, 1.5, 1.832]) {
      const point = old
        .clone()
        .add(new THREE.Vector3(0, y * f.mesh.scale.y, 0))
        .project(camera);
      const x = (width * (point.x + 1)) / 2,
        v = (height * (1 - point.y)) / 2;
      assert.ok(
        x > 0 && x < width && v > 0 && v < height && (below ? v < top : x < left),
        width + ' at ' + x + ' ' + v
      );
    }
    world.lensAt(1, 0, 0, width, height);
    assert.equal(camera.zoom, 1);
    assert.equal(camera.view.enabled, false);
    assert.equal(world.settings.opticalShift.value.length(), 0);
  }
  assert.deepEqual(player, town.host.arrival);
  part(f);
  assert.ok(old.equals(f.mesh.position));
  assert.equal(f.mesh.rotation.y, f.yaw);
  world.clear();
});
