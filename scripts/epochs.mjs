import * as THREE from 'three';
import assert from 'node:assert/strict';
import { buildTime, nextPass } from '../src/time/scene.js';
import { epochs, at, placeIndex, chapters, events, fromAnchor, roadsFrom } from '../src/time/years.js';
import { clearAt } from '../src/world/workshop.js';
import { routeFinder } from '../src/routes.js';
import { residents } from '../src/world/actors.js';
import { costume } from '../src/world/costume.js';
import { realm } from '../src/time/borders.js';
import { purse } from '../src/time/walk.js';
import { sources } from '../src/time/register.js';
assert.deepEqual([epochs.length, placeIndex.size, chapters.length, events.length], [24, 29, 82, 60]);
const failures = [],
  budget = [],
  far = [],
  near = [],
  roads = [];
assert.equal(new Set(chapters.map((c) => c.id)).size, 82);
assert.equal(fromAnchor('#time/552/jeonju'), undefined);
assert.notDeepEqual(realm(552).fronts, realm(554).fronts);
assert.notDeepEqual(realm(372).fronts, realm(476).fronts);
assert.equal(realm(-300).fronts.length, 0);
for (const { years, refs, lon, lat } of events) {
  assert.ok(years.every((y) => at(y)));
  assert.ok(refs.every((k) => /^https?:/.test(sources[k][1])));
  assert.ok(Number.isFinite(lon) && Number.isFinite(lat));
}
for (const e of epochs) assert.ok(sources[e.ref] && e.history && e.era);
for (const y of [552, 1796, 1919]) {
  const k = at(y).key;
  for (let t = 0; t < 4; t++) purse(y, 'get', k);
  assert.equal(purse(y).balance, y === 1919 ? 3 : 0);
  assert.equal(purse(y, 'give', 0).balance, y === 1919 ? 3 : 1);
}
assert.equal(purse(554).balance, 3);
assert.equal(purse(552).coins, false);
assert.equal(purse(1796).coins, true);
assert.equal(chapters.flatMap(roadsFrom).length, 42);
const pilot = process.argv.includes('--pilot');
let count = 0;
for (const stop of chapters) {
  if (pilot && !['seoul', 'han', 'suwon', 'jemulpo'].includes(stop.key)) continue;
  const paint = {
    scene: new THREE.Scene(),
    lamps: [],
    ink: new THREE.MeshBasicMaterial(),
    add(batch) {
      if (!batch.count) return;
      const mesh = new THREE.Mesh(batch.geometry(), this.ink);
      this.scene.add(mesh);
      return mesh;
    }
  };
  const check = (ok, item) => {
    if (!ok) failures.push(stop.id + ' ' + item);
  };
  check(fromAnchor('#' + stop.id) === stop, 'hash');
  const town = buildTime(paint, stop);
  check(sources[town.site.ref] && town.site.line && town.site.title, 'evidence');
  roads.push([town.roadCost, town.paths.length, stop.id]);
  check(clearAt(town, town.start.x, town.start.z), 'start');
  check(town.roadCost < 4000 + 11500 * town.paths.length, 'road budget');
  check(!!town.transport === (stop.year >= 1900 && ['seoul', 'jemulpo'].includes(stop.key)), 'rail date');
  check(town.figures.some((f) => f.actor.dayOnly) === (stop.year === 1919), 'rally date');
  if (stop.key === 'seoul' && [1446, 1590, 1867, 1887, 1900].includes(stop.year)) {
    for (const side of [-1, 1]) {
      const row = town.blocks.filter(([l, t, r, b]) =>
        Math.abs((l + r) / 2 - side * 3.687) < 0.01 && t > -36 && b < -24
      );
      check(row.length === (stop.year < 1600 ? 0 : 12), 'court rank stones ' + side);
    }
  }
  const path = routeFinder(town, town.start);
  for (const p of town.places) {
    check(clearAt(town, p.arrival.x, p.arrival.z) && path(p.arrival), 'path ' + p.name);
    count++;
  }
  for (const { to, side } of town.paths) {
    check(to && roadsFrom(to).some((l) => l.to === stop && l.side === -side), 'edge');
    check(path({ x: side * 43, z: 32 }) && nextPass(town, { x: side * 43, z: 32 })?.to === to, 'pass');
  }
  let moved = false;
  // The last marcher leaves after a long pause. Check the turn at the far
  // end as well as the return, since neither requires a workstation heading.
  const marchers = town.figures.filter((f) => f.actor.job === 'march');
  const arrived = new Set();
  let returning = false;
  for (let t = 0; t < (marchers.length ? 440 : 75); t++) {
    residents(town, town.start, { time: t / 10, night: 0 }, 0.1);
    for (const f of marchers) {
      if (!f.end) continue;
      const distance = Math.hypot(f.actor.x - f.end.x, f.actor.z - f.end.z);
      if (distance < 0.09) {
        arrived.add(f);
        assert.ok(f.bones[0].elements.every(Number.isFinite), stop.id + ' march at turnaround');
      }
      if (arrived.has(f) && f.target && f.walk > 0.5 && distance > 0.5) returning = true;
    }
  }
  if (marchers.length) check(returning, 'marchers return');
  for (const f of town.figures) {
    if (f.home.x !== f.actor.x || f.home.z !== f.actor.z) moved = true;
    const { art, variant, job, parcel, features, cut } = f.actor;
    const detail = f.detail ?? costume(art, variant, job, parcel, features, cut);
    far.push([f.far.index.count / 3, art, job, cut]);
    near.push([detail.index.count / 3, art, job, cut]);
    check(f.far.index.count / 3 <= 600 && detail.index.count / 3 < 4400, 'costume budget');
    check(detail.attributes.position.array.every(Number.isFinite), 'detail');
    if (!f.detail) detail.dispose();
    for (const m of f.bones) check(m.elements.every(Number.isFinite), 'joints');
  }
  check(moved, 'motion');
  let tris = 0;
  for (const m of paint.scene.children) {
    const g = m.geometry;
    check(g.attributes.position.array.every(Number.isFinite), 'mesh');
    tris += (g.index ?? g.attributes.position).count / 3;
    g.dispose();
  }
  check(tris < (stop.key === 'seoul' ? 370000 : 155000), 'scene budget');
  budget.push([Math.floor(tris), stop.id]);
}
console.log(count, 'paths, largest scenes', budget.sort((a, b) => b[0] - a[0]).slice(0, 4));
for (const [name, list] of Object.entries({ far, near, roads }))
  console.log(name, list.sort((a, b) => b[0] - a[0]).slice(0, 3));
if (failures.length) {
  console.log(failures.slice(0, 30));
  throw Error(failures.length + ' failures');
}
