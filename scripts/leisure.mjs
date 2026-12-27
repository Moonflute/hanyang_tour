import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { buildTime } from '../src/time/scene.js';
import { at } from '../src/time/years.js';
import { neighbours } from '../src/leisure/living.js';
import { residents } from '../src/world/actors.js';
function studio() {
  return Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.MeshBasicMaterial(),
    lamps: []
  });
}
test('animals, exchanges and shelter across a downpour and sunset', () => {
  let species = new Set(),
    nods = 0,
    sheltered = 0;
  for (const stop of [byId.get('hanyang'), byId.get('namwon'), at(552, 'han'), at(1919, 'seoul')]) {
    const world = studio(),
      town = stop.epoch ? buildTime(world, stop) : createStop(world, stop);
    const n = world.scene.children.length;
    neighbours(world, town);
    neighbours(world, town);
    const extra = world.scene.children.slice(n);
    assert.ok(extra.length <= 10 && extra.length > 1);
    assert.ok(extra.reduce((a, m) => a + m.geometry.index.count / 3, 0) < 5800);
    for (let i = 0; i < 480; i++) {
      const state = {
        night: +(i > 340),
        rain: +(i > 150 && i < 290),
        dusk: 0,
        peopleTime: i / 12,
        living: true
      };
      residents(town, town.start, state, 1 / 12);
      for (const f of town.figures) {
        if (f.nod > 0) nods++;
        if (f.detour?.mode === 'cover' && f.walk === 0) sheltered++;
        assert.ok(Number.isFinite(f.mesh.position.y + f.yaw));
      }
      for (const m of extra) {
        m.userData.living(m, town.start, state);
        if (m.userData.species) species.add(m.userData.species);
        if (i % 60 === 0) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      }
    }
    world.clear();
  }
  assert.equal(species.size, 5);
  assert.ok(nods > 0 && sheltered > 0);
});

import { seasonInk, homesteads, boughs } from '../src/leisure/almanac.js';
test('winter, summer, blossom and autumn washes restore the exact local painting', () => {
  const w = studio(),
    town = createStop(w, byId.get('hanyang'));
  homesteads(town, w);
  boughs(w, town);
  assert.ok(town.eaves.length && town.screens.length);
  const raw = w.scene.children.map((o) => o.geometry.attributes.tint.array.slice());
  for (const season of ['winter', 'summer', 'spring', 'autumn', 'local']) {
    seasonInk(w, season);
    const dirty = w.scene.children.filter(
      (o, i) => !Buffer.from(raw[i]).equals(Buffer.from(o.geometry.attributes.tint.array))
    );
    if (season === 'local') assert.equal(dirty.length, 0);
    else assert.ok(dirty.length > 2);
    const version = w.scene.children.map((o) => o.geometry.attributes.tint.version);
    seasonInk(w, season);
    assert.deepEqual(
      w.scene.children.map((o) => o.geometry.attributes.tint.version),
      version
    );
  }
  w.clear();
});

import { chapters } from '../src/time/years.js';
import { inscription } from '../src/leisure/crossing.js';
test('every time crossing has a legible inscription and the court changes through war and rebuilding', () => {
  for (const stop of chapters) {
    const info = inscription(stop);
    for (const t of [info.poem, info.detail]) assert.ok(t.length > 2 && !t.includes('undefined'), stop.id);
  }
  const court = (y) => inscription(at(y, 'seoul')).detail;
  assert.match(court(1600), /그을린/);
  assert.match(court(1867), /중건/);
  assert.match(court(1900), /1899년.*전차/);
  assert.match(court(1935), /동쪽/);
});

import { interior, roomsFor } from '../src/leisure/houses.js';
import { walk } from '../src/town.js';
import { clearAt } from '../src/world/workshop.js';
test('indoor floors, furniture, animated inhabitants, era restrictions and disposal', () => {
  const stop = byId.get('hanyang');
  assert.equal(roomsFor(stop).length, 8);
  assert.equal(roomsFor(at(552, 'han')).length, 0);
  assert.ok(!roomsFor(at(1600, 'seoul')).includes('royal'));
  for (const kind of roomsFor(stop)) {
    const w = studio(),
      room = interior(w, stop, kind);
    w.prepare(room);
    assert.ok(clearAt(room, room.start.x, room.start.z), kind);
    for (let i = 0; i < 24; i++) {
      const a = { ...room.start };
      walk(a, 19 * Math.cos(i * 0.26), 19 * Math.sin(i * 0.26), room.blocks);
      assert.ok(Math.abs(a.x) < 4.8 && Math.abs(a.z) < 4, kind);
      residents(room, a, { night: 0, living: true, peopleTime: i / 10 }, 0.1, true);
    }
    assert.ok(w.scene.children.reduce((r, m) => r + m.geometry.index.count, 0) < 220000);
    for (const m of w.scene.children) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    w.clear();
    assert.equal(w.scene.children.length, 0);
  }
});

import { arrange, programmes, present } from '../src/leisure/fair.js';
import { stops } from '../src/world/gazetteer.js';
test('street shows, stop-specific sights, tram and resource release outside the scene', () => {
  assert.equal(programmes(at(1600, 'seoul')).length, 0);
  for (const stop of [...stops, at(1900, 'seoul')]) {
    const w = studio(),
      town = stop.epoch ? buildTime(w, stop) : createStop(w, stop);
    arrange(town);
    assert.ok(town.fair, stop.id);
    const n = w.scene.children.length;
    const { site, keys } = town.fair;
    assert.ok(clearAt(town, site.point.x, site.point.z), stop.id);
    if (stop.id === 'hanyang' || stop.epoch)
      for (const k of keys) {
        town.fair.pick = k;
        for (let j = 0; j < 20; j++)
          present(w, town, site.point, { peopleTime: 0.2 * j, night: 0, rain: 0, living: true });
        assert.ok(w.scene.children.length <= n + 7);
        for (const mesh of town.fair.play.pieces) {
          assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
          assert.ok(Number.isFinite(mesh.position.y + mesh.position.x + mesh.position.z));
        }
      }
    present(w, town, { x: 200, z: 200 }, { peopleTime: 5, night: 1, rain: 0 });
    assert.equal(w.scene.children.length, n);
    w.clear();
  }
});

import { directionAt } from '../src/audio.js';
test('listener orientation and a continuous walk with the mountain spirit', () => {
  for (const yaw of [0, 0.5, 1.6, 3.2, 6.2]) {
    const player = { x: 0, z: 0, yaw };
    assert.ok(Math.abs(directionAt(player, 8 * Math.sin(yaw), -8 * Math.cos(yaw))) < 1e-10);
    assert.ok(directionAt(player, 5 * Math.cos(yaw), 5 * Math.sin(yaw)) > 0.85);
    assert.ok(directionAt(player, -5 * Math.cos(yaw), -5 * Math.sin(yaw)) < -0.85);
  }
  const w = studio(),
    town = createStop(w, byId.get('hanyang'));
  arrange(town);
  const { site, night } = town.fair;
  assert.equal(night.length, 3);
  for (const key of night) {
    town.fair.pick = key;
    for (let i = 0; i < 49; i++) {
      const pathGuide = key === 'hermit' ? { x: 0, z: site.z + i, heading: 0 } : null;
      present(w, town, pathGuide || site.point, { night: 1, rain: 0, peopleTime: i * 0.2, pathGuide });
      assert.equal(town.fair.active, key);
      const actor = town.fair.play.pieces[0];
      assert.ok(Number.isFinite(actor.position.y));
      if (pathGuide) assert.equal(actor.position.z, pathGuide.z);
    }
  }
  w.clear();
});

import { itineraryLog, caption } from '../src/leisure/album.js';
test('travel diary handles missing and invalid storage, history visits and original poetry', () => {
  let value = '[null,{"id":"stale","date":1234}]';
  const storage = {
    getItem() {
      return value;
    },
    setItem(_, v) {
      value = v;
    }
  };
  const log = itineraryLog(storage);
  assert.equal(log.rows.length, 0);
  const sky = { season: 'local', hour: 'day', sky: 'clear' };
  for (const stop of [...stops, ...chapters]) {
    const info = caption({ stop, area: () => stop.name }, {}, {}, sky);
    assert.ok(info.line.includes('/') && !info.title.includes('undefined'), stop.id);
    log.add(stop);
    log.add(stop);
  }
  assert.equal(log.rows.length, Math.min(stops.length + chapters.length, 120));
  assert.deepEqual(log.rows, itineraryLog(storage).rows);
  const session = itineraryLog();
  session.add(byId.get('hanyang'));
  assert.ok(!session.saved && session.rows.length === 1);
});
