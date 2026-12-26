import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { costume, distantCostume, pivots } from '../src/world/costume.js';
import { occupations, residents } from '../src/world/actors.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { clearAt } from '../src/world/workshop.js';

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
