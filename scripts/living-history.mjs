import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { stops } from '../src/world/gazetteer.js';
import { clearAt } from '../src/world/workshop.js';
import { routeFinder } from '../src/routes.js';
import { residents } from '../src/world/actors.js';
import { at, chapters, fromAnchor } from '../src/time/years.js';
import { dialStart, choice, dialStops, viewpoint } from '../src/time/turns.js';
import { buildTime } from '../src/time/scene.js';
import { arrange } from '../src/leisure/fair.js';
import { streetLife } from '../src/life/neighbours.js';
import { pick } from '../src/encounters.js';

function studio() {
  return Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.MeshBasicMaterial(),
    lamps: []
  });
}
const pose = { x: 0.68, z: 16, yaw: -0.023, pitch: 0.131 };
const visit = (stop) => {
  const w = studio(),
    town = buildTime(w, stop);
  w.prepare(town);
  arrange(town);
  streetLife(town);
  const path = routeFinder(town, town.start);
  for (const { arrival: p, name } of town.places) {
    assert.ok(clearAt(town, p.x, p.z) && path(p), stop.id + ' ' + name);
  }
  assert.ok(w.scene.children.every((e) => e.geometry.attributes.position.array.every(Number.isFinite)));
  return { w, town };
};
test('the street dial always offers a valid location and year, without a year zero', () => {
  for (const home of [...stops, ...chapters]) {
    const selected = dialStart(home);
    assert.ok(selected.epoch && dialStops(home).length, home.id);
    for (const { stop } of dialStops(home)) assert.equal(fromAnchor('#' + stop.id)?.id, stop.id);
    for (const y of [-300, -1, 1, 553, 1395, 1592, 1795, 1919, 1944]) {
      const p = choice(home, y);
      assert.equal(p.year, y);
      if (home.key && at(y, home.key)) assert.equal(home.key, p.key);
    }
  }
  for (const hash of [
    '#time/1592/seoul/ash',
    '#time/1593/busan/warning',
    '#time/1592/busan/no',
    '#time/0/busan/ash'
  ])
    assert.equal(fromAnchor(hash), undefined);
});
test('fixed viewpoint, moving procession, wheels and residents at the turning points in Seoul', () => {
  const base = at(1500, 'seoul');
  for (const { stop } of dialStops(base)) {
    const { w, town } = visit(stop);
    const { point } = viewpoint(base, pose, town);
    assert.deepEqual(point, pose);
    const inside = town.blocks.find(([x, z, u, v]) => x > -12 && u < 12 && z > 0 && v < 17);
    if (inside) {
      const [x, z, u, v] = inside;
      const other = viewpoint(base, { ...pose, x: (x + u) / 2, z: (z + v) / 2 }, town).point;
      assert.ok(clearAt(town, other.x, other.z, 0.36));
      assert.equal(other.yaw, pose.yaw);
    }
    if (stop.year === 1795) {
      assert.ok(town.procession.figures.length >= 12);
      assert.ok(!town.fair);
    }
    if (stop.year === 1899) assert.equal(town.transport.tram, true);
    if (stop.year === 1935) assert.equal(town.motor.wheels.length, 2);
    const n = w.scene.children.length;
    for (let i = 0; i < 40; i++) {
      const state = { time: i * 0.37, peopleTime: i * 0.37, living: true, night: 0, dusk: 0, rain: 0 };
      town.chronicle?.(point, state);
      residents(town, point, state, 0.13);
      for (const m of w.scene.children) {
        m.userData.living?.(m, point, state);
        assert.ok(Number.isFinite(m.position.x + m.position.y + m.position.z));
      }
      assert.equal(w.scene.children.length, n);
    }
    if (town.motor) {
      const { vehicle, lane } = town.motor;
      const x = vehicle.position.x;
      vehicle.userData.living(vehicle, { x: x + 3, z: lane }, { peopleTime: 17 });
      assert.equal(x, vehicle.position.x);
    }
    w.clear();
  }
});
test('the five moments of one family keep their faces and the street, but change their actions', () => {
  let first;
  const stories = new Set();
  for (const { stop } of dialStops(at(1591, 'busan')).slice(0, 5)) {
    const { town, w } = visit(stop),
      { inn } = town;
    assert.equal(!!town.atWar, inn.step === 'battle');
    assert.ok(!town.fair && !town.yards.length);
    const faces = inn.guests.map((a) => [a.name, a.art, a.features, a.variant]);
    first ??= faces;
    assert.deepEqual(faces, first);
    stories.add(inn.keeper);
    assert.equal(pick(town, inn.arrival, 0, 390, 840), inn.guests[0]);
    const n = w.scene.children.length;
    const f = town.figures.find((f) => f.actor === inn.guests[0]);
    assert.ok(f.end, inn.step);
    for (let i = 0; i < 88; i++) {
      const state = { time: i * 0.14, peopleTime: i * 0.14, rain: 0, dusk: 0, night: 0 };
      town.chronicle?.(town.start, state);
      residents(town, town.start, state, 0.14);
      assert.ok(Number.isFinite(f.mesh.position.y));
    }
    assert.equal(n, w.scene.children.length);
    if (inn.step === 'battle') assert.ok(f.actor.z > 6);
    w.clear();
  }
  assert.equal(stories.size, 5);
});
import { forked, extraHeight, forkWidth, bankSide } from '../src/world/slopes.js';
import { byTown, branch, advance, local, bend } from '../src/world/connections.js';
import { onPath, itinerary, scenicRoute } from '../src/world/traveller.js';
import { createStop } from '../src/world/visits.js';
import { stroll } from '../src/routes.js';
import { walk } from '../src/town.js';
// Sample the actual triangles instead of using another copy of the
// elevation formula. Check both halves of the island of rock between
// the paths, including the side visible only when walking downhill.
function checkTreads(scene, town, edge) {
  const pass = town.stop.id + '/' + edge.to;
  let checked = 0;
  for (const m of scene.children) {
    if (m.userData.road !== edge.index || m.userData.shade) continue;
    const points = m.geometry.attributes.position,
      indices = m.geometry.index.array;
    const axis = edge.dir ? 0 : 2;
    const p = points.array;
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 3,
        b = indices[i + 1] * 3,
        c = indices[i + 2] * 3;
      const A = p[a + axis],
        B = p[b + axis],
        C = p[c + axis];
      if (Math.max(A, B, C) - Math.min(A, B, C) !== 31 / 32) continue;
      const x = (p[a] + p[b] + p[c]) / 3,
        z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
      const pt = { x, z },
        d = advance(edge, pt);
      // Cliff backs and distant silhouettes extend past both collision banks.
      if (d < 17 || d > 51) continue;
      const [u, lateral] = local(edge, pt);
      const v = bankSide(edge) * (lateral - bend(edge, u));
      if (v < -2.74 || v > Math.max(2.98, forkWidth(edge, u) + 1.62) || !clearAt(town, x, z, 0.294)) continue;
      const y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3;
      const gap = Math.abs(town.elevation(pt) - y);
      if (gap > 0.115) assert.fail([pass, ...local(edge, pt), gap].join(' '));
      assert.equal(branch(town, pt), edge, pass);
      checked++;
    }
  }
  assert.ok(checked > 128, pass + ' has too few walkable patches');
}

test('the upper paths rise, turn and rejoin on both sides of every pass', () => {
  const errors = [];
  let count = 0;
  for (const stop of stops) {
    const list = byTown.get(stop.id);
    if (!list.some(forked)) continue;
    const w = studio(),
      town = createStop(w, stop);
    for (const edge of town.exits.filter(forked)) {
      const to = edge.to,
        pass = stop.id + '/' + to;
      const ridge = town['ridge-' + to],
        view = town['way-' + to],
        start = town['climb-' + to].arrival;
      assert.ok(ridge.spur && view.arrival && clearAt(town, start.x, start.z), pass);
      assert.ok(town.area(ridge.arrival).includes(ridge.name), pass);
      checkTreads(w.scene, town, edge);
      if (edge.kind === 'coast') {
        // Only turn towards the open water on an outbound walk up the bluff.
        assert.equal(onPath(edge, 34).glance, undefined);
        assert.equal(onPath(edge, 34, true, -1).glance, undefined);
        assert.equal(onPath(edge, 34, true).glance.weight, 1);
        assert.equal(onPath(edge, 50, true).glance, undefined);
        const walker = { ...onPath(edge, 29, true), yaw: 1, pitch: 0.39 };
        const hike = stroll(
          walker,
          () => {},
          () => {},
          { querySelector: () => ({}) }
        );
        hike.go(view, scenicRoute(town, walker, { ...view, spur: true }));
        const step = hike.read(0.1, { dx: 0, dz: 0, turn: 0, freeLook: true });
        assert.ok(Math.hypot(step.dx, step.dz) > 0 && hike.active);
        assert.equal(walker.yaw, 1);
        assert.equal(walker.pitch, 0.39);
        const manual = { dx: 0.2, dz: 0, turn: 0 };
        assert.equal(hike.read(0.1, manual), manual);
        assert.ok(!hike.active);
      }
      let peak = 0;
      for (const upper of [true, false]) {
        let prev;
        for (let d = 10; d < 72; d += 0.158) {
          const p = onPath(edge, d, upper);
          if (!clearAt(town, p.x, p.z, 0.305)) {
            errors.push([pass, 'obstacle', upper, d]);
            break;
          }
          assert.equal(branch(town, p), edge);
          const h = town.elevation(p);
          if (prev !== undefined && Math.abs(h - prev) > 0.162) {
            errors.push([pass, 'jump', d, h, prev]);
            break;
          }
          assert.ok(Number.isFinite(p.pitch));
          if (upper) peak = Math.max(peak, h - town.elevation(onPath(edge, d)));
          prev = h;
        }
      }
      assert.ok(peak > 2.28, pass);
      assert.equal(extraHeight(edge, 55) + forkWidth(edge, 55), 0);
      for (const [from, end, upper] of [
        [start, view, true],
        [town.road.arrival, ridge, true],
        [onPath(edge, 33), ridge, true],
        [ridge.arrival, view, true],
        [onPath(edge, 24, true), view, true],
        [ridge.arrival, town.road, false],
        [onPath(edge, 65), ridge, true]
      ]) {
        const p = { ...from, yaw: 1, pitch: 0 };
        const plan =
          end === town.road
            ? itinerary(town, p, stop.id, end)?.route
            : scenicRoute(town, p, { ...end, spur: upper });
        if (!plan) {
          errors.push([pass, 'no path', advance(edge, p), end.name]);
          continue;
        }
        let height = 0,
          hi = 0;
        const auto = stroll(
          p,
          () => {},
          () => {},
          { querySelector: () => ({}) }
        );
        auto.go(end, plan);
        for (let i = 0; auto.active && i < 1050; i++) {
          const s = auto.read(i % 3 ? 0.119 : 0.224, { dx: 0, dz: 0, turn: 0 });
          walk(p, s.dx, s.dz, town.blocks);
          if (!Number.isFinite(p.pitch + p.yaw)) throw Error(pass);
          const d = advance(edge, p);
          if (from === start && edge.kind === 'coast' && d > 34 && d < 39) {
            const { glance } = onPath(edge, d, true);
            assert.ok(Math.cos(glance.yaw - p.yaw) > 0.9 && p.pitch < -0.27, pass);
          }
          if (d >= 27 && d < 44) hi = Math.max(hi, town.elevation(p) - town.elevation(onPath(edge, d)));
          height = Math.max(height, town.elevation(p));
        }
        const gap = Math.hypot(p.x - end.arrival.x, p.z - end.arrival.z);
        if (gap > 0.05 || (upper && hi < 2.21))
          errors.push([pass, 'route', advance(edge, from), end.name, gap, hi, height]);
      }
      count++;
    }
    w.clear();
  }
  console.log(count + ' high paths, including incoming, going down, rejoining and turning back');
  assert.equal(count, 46);
  assert.deepEqual(errors, []);
});

import { everyday } from '../src/life/neighbours.js';
import { scenery } from '../src/life/washes.js';
test('five shared tasks in the forty towns are reachable, take turns and leave no stale partner', () => {
  let visits = 0;
  const failures = [];
  for (const stop of stops) {
    const w = studio(),
      town = createStop(w, stop);
    arrange(town);
    streetLife(town);
    assert.equal(town.streetScenes.length, 9, stop.id);
    const n = w.scene.children.length;
    for (const site of town.streetScenes.filter((s) => s.action)) {
      const name = stop.id + '/' + site.key;
      assert.ok(clearAt(town, site.point.x, site.point.z, 0.317), name);
      const state = {
        living: true,
        peopleTime: 0,
        time: 0,
        night: site.hour === 'night' ? 1 : 0,
        rain: 0,
        hour: site.hour
      };
      site.selected = 29;
      const line = everyday(w, town, site.point, state);
      assert.equal(line[0], site.words[2], name);
      assert.equal(town.exchange, site);
      for (const width of [320, 980])
        if (pick(town, site.point, state.night, width, 720) !== site)
          failures.push(name + ' button ' + width);
      state.peopleTime = 5;
      const reply = everyday(w, town, site.point, state);
      assert.notEqual(reply[0], line[0]);
      site.helped = 5.4;
      state.peopleTime = 6;
      const thanks = everyday(w, town, site.point, state);
      assert.equal(thanks[1], site.answer);
      for (const dt of [6.42, 7.28, 11.33, 13.65, 23.6]) {
        state.peopleTime = dt;
        everyday(w, town, site.point, state);
        assert.ok(w.scene.children.length <= n + 7, name);
        for (const f of site.cast.stage.figures) {
          assert.ok(
            f.bones.every((m) => m.elements.every(Number.isFinite)),
            name
          );
          if (!clearAt(town, f.actor.x, f.actor.z, 0.265)) failures.push(name + ' wall');
        }
        for (const m of site.cast.pieces) {
          assert.ok(Number.isFinite(m.rotation.y + m.position.y), name);
          if (stop.number < 2) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite), name);
        }
      }
      state.rain = 1;
      everyday(w, town, site.point, state);
      assert.equal(w.scene.children.length, n);
      assert.ok(!town.exchange && !town.tableLamp);
      site.selected = 0;
      visits++;
    }
    w.clear();
  }
  assert.equal(visits, 200);
  assert.deepEqual(failures, []);
});
test('smoke, streamers, birds and spray use two bounded streams through the crossing', () => {
  for (const stop of stops.filter((s) =>
    ['geumgang', 'samcheok', 'hapcheon', 'gapsan', 'hanyang', 'pyeongchang'].includes(s.id)
  )) {
    const w = studio(),
      town = createStop(w, stop);
    const n = w.scene.children.length;
    const state = { time: 14, night: 0, rain: 0 };
    scenery(w, town, town.start, state);
    assert.equal(w.scene.children.length, n);
    for (const edge of town.exits.filter((e) => !e.water)) {
      for (const d of [11, 24, 35, 40, 61, 71.99, 72.02, 38]) {
        const point = { ...onPath(edge, d, true), yaw: 0.7 };
        const [pen, wash] = scenery(w, town, point, state);
        assert.ok(pen < 160 && wash < 74);
        if (d === 61) assert.ok(pen >= 16);
        assert.equal(w.scene.children.length, n + 2);
        for (const m of w.scene.children.slice(n))
          assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      }
    }
    scenery(w, town, town.start, state);
    assert.ok(w.scene.children.slice(n).every((m) => !m.visible));
    w.clear();
  }
});

import { stepMarks, crossMarks } from '../src/life/weather-ink.js';
import { reflections, glint } from '../src/life/glints.js';
import { river } from '../src/places.js';
import { homesteads } from '../src/leisure/almanac.js';
import { roads, handoff } from '../src/world/connections.js';

test('the three brightest lanterns follow a moving eye and are clipped by the shore', () => {
  const plane = river.level;
  const lamps = [1, 2, 3, 4, 5].map((x) => [2 * x, plane + 2, -8, x * 3]);
  const eye = { x: 0, y: plane + 2, z: 0 };
  const town = { water: [-5, -3], shoreX: 4.5 },
    night = { night: 1, dusk: 0 };
  const out = new Float32Array(12);
  reflections(out, lamps, town, eye, night);
  assert.deepEqual([out[0], out[4], out[8]], [4, 3, 2]);
  assert.ok(glint(out, 4, -4, 0) > 0.56);
  assert.equal(glint(out, 22, 9, 4), 0);
  reflections(out, lamps, town, eye, { night: 0, dusk: 0 });
  assert.ok(out.every((n) => n === 0));
  reflections(out, lamps, town, { ...eye, z: 7 }, night);
  assert.ok(out.every((n) => n === 0));
  reflections(out, lamps, { pools: [[3.8, -4.3, 4.2, -3.8]] }, eye, night);
  assert.deepEqual([out[0], out[1], out[4]], [4, -4, 0]);
  for (let j = 0; j < 16; j++) {
    const order = [...lamps].sort((a, b) => Math.sin(j + a[0]) - Math.sin(j + b[0]));
    reflections(out, order, town, eye, night);
    assert.deepEqual([out[0], out[4], out[8]], [4, 3, 2]);
  }
});
test('the last fourteen alternating prints cross a snowy pass in physical coordinates', () => {
  const {
    ends: [edge, back],
    a,
    b
  } = roads.find((r) => r.kind === 'snow');
  const w = studio(),
    town = createStop(
      w,
      stops.find((s) => s.id === a)
    );
  const state = { time: 2, season: 'local', rain: 0, night: 0 };
  for (let i = 0; i <= 55; i++) stepMarks(town, onPath(edge, 38.9 + i * 0.6, true), state);
  const marks = state.tracks.points;
  assert.equal(marks.length, 14);
  const p = { ...onPath(edge, 71.9), yaw: 1.4 };
  const [, wash] = scenery(w, town, p, state);
  assert.ok(wash >= 56 && wash < 131);
  const next = { stop: { id: b }, exits: [back] };
  crossMarks(state, edge, back, next);
  assert.equal(state.tracks.id, b);
  for (const [i, foot] of marks.entries()) {
    assert.deepEqual(handoff(edge, foot).p, state.tracks.points[i]);
  }
  state.season = 'winter';
  const z = 6;
  for (const [x, dx] of [
    [0, 0],
    [0.6, 1],
    [1.2, 2],
    [1.8, 3]
  ]) {
    stepMarks(town, { x, z }, state);
    assert.equal(state.tracks.points.length, dx);
  }
  assert.ok(state.tracks.points[0].z > z && state.tracks.points[1].z < z);
  state.season = 'summer';
  stepMarks(town, { x: 2.2, z }, state);
  assert.equal(state.tracks, null);
  w.clear();
});
test('dry streets stay idle, nearby weather strokes switch off and reuse both small buffers', () => {
  const w = studio(),
    town = createStop(
      w,
      stops.find((s) => s.id === 'hanyang')
    );
  w.prepare(town);
  homesteads(town, w);
  const state = { time: 4, season: 'summer', night: 0, rain: 0 };
  const bank = { x: 4.2, z: -29, yaw: -0.22 },
    market = { x: 2.2, z: 8.2, yaw: 0.55 };
  const n = w.scene.children.length;
  assert.equal(scenery(w, town, market, state), undefined);
  assert.equal(w.scene.children.length, n);
  assert.ok(scenery(w, town, bank, { ...state, dawn: 0.9 })[1] > 9);
  assert.equal(w.scene.children.length, n + 2);
  assert.equal(scenery(w, town, market, { ...state, dawn: 0.9 })[1], 0);
  assert.ok(scenery(w, town, market, { ...state, dusk: 0.8 })[1] >= 4);
  for (let j = 0; j < 90; j++) {
    const [drops] = scenery(w, town, market, { ...state, time: j * 0.14, rain: 0.95 });
    assert.ok(drops >= 5 && drops <= 135);
  }
  assert.deepEqual(scenery(w, town, market, state), [0, 0]);
  assert.equal(scenery(w, town, market, state), undefined);
  assert.equal(w.scene.children.length, n + 2);
  assert.ok(
    w.scene.children
      .slice(n)
      .every((m) => !m.visible && m.geometry.attributes.position.array.every(Number.isFinite))
  );
  w.clear();
});

import { nightLocation, tales } from '../src/life/tales.js';
import { exchange } from '../src/life/courtyard.js';
test('six moonlit encounters can be visited on foot, answered, paused and put away', () => {
  const distinct = new Set();
  for (const { key, id } of tales) {
    const w = studio(),
      town = createStop(
        w,
        stops.find((s) => s.id === id)
      );
    w.prepare(town);
    arrange(town);
    streetLife(town);
    nightLocation(town);
    const site = town.nightWalk;
    const p = site.point;
    assert.equal(site, town['night-' + key]);
    assert.ok(clearAt(town, p.x, p.z, 0.32));
    if (site.to) {
      const edge = branch(town, p);
      assert.equal(site.to, edge.to);
      assert.ok(forked(edge));
    } else assert.ok(routeFinder(town, town.start)(p));
    const state = {
      living: true,
      hour: 'night',
      time: 0,
      peopleTime: 0,
      night: 1,
      rain: 0,
      dusk: 0,
      dawn: 0
    };
    const n = w.scene.children.length;
    const audio = {
      effect(name, level, pan) {
        assert.ok(level > 0 && level <= 1 && Math.abs(pan) < 1);
      }
    };
    for (let cycle = 0; cycle < 4; cycle++) {
      state.living = cycle % 2 === 0;
      state.night = 1;
      const start = state.peopleTime;
      for (let i = 0; i < 4; i++) {
        state.peopleTime = start + i * 4.2;
        const line = everyday(w, town, p, state, audio);
        assert.deepEqual(line, [site.voices[i % 2], site.verse[i]]);
        assert.equal(town.exchange, site);
        assert.ok(site.cast.pieces.length < 12);
        assert.equal(w.scene.children.length, n + site.cast.pieces.length);
        assert.equal(town.tableLamp, site.light);
        for (const [a, b] of [
          [360, 760],
          [1024, 768],
          [1600, 900]
        ]) {
          assert.equal(pick(town, p, 1, a, b)?.title, site.title, key);
          assert.equal(pick(town, p, 1, a, b, { x: a / 2, y: b / 2 })?.title, site.title, key);
        }
      }
      site.helped = state.peopleTime;
      for (const dt of [0.2, 1.55, 3.1, 4.2, 5.4]) {
        state.peopleTime = site.helped + dt;
        assert.equal(everyday(w, town, p, state, audio)[1], site.answer);
        for (const m of site.cast.pieces) {
          assert.ok(Number.isFinite(m.position.lengthSq() + m.rotation.y + m.rotation.z + m.scale.y));
          if (!cycle) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
        }
        for (const f of site.cast.stage.figures)
          assert.ok(f.bones.every((m) => m.elements.every(Number.isFinite)));
      }
      state.peopleTime += 1;
      assert.equal(everyday(w, town, p, state, audio), null);
      const old = [...site.cast.pieces];
      const far = { ...p, x: p.x + 53, z: p.z + 53 };
      if (cycle < 2) state.night = 0;
      everyday(w, town, cycle < 2 ? p : far, state, audio);
      assert.ok(!site.cast && town.exchange !== site);
      assert.ok(old.every((m) => !m.parent));
      assert.notEqual(town.tableLamp, site.light);
      everyday(w, town, far, state, audio);
      assert.equal(w.scene.children.length, n, key);
    }
    distinct.add(site.answer);
    w.clear();
  }
  assert.equal(distinct.size, 6);
});

test('the straw ball, moving dog and paws stay continuous through the handover in both directions', () => {
  const w = studio(),
    town = createStop(w, stops[0]);
  arrange(town);
  streetLife(town);
  const site = town.streetScenes.find((s) => s.key === 'puppy');
  const cast = exchange(w, town, site);
  const [pet, ball] = cast.pieces.slice(-2);
  const state = { living: true, night: 0, rain: 0, dusk: 1, dawn: 0 };
  let previous;
  for (let i = 0; i <= 600; i++) {
    const t = i / 60;
    state.peopleTime = t;
    cast.animate(site.point, state, t);
    if (previous) {
      assert.ok(previous.ball.distanceTo(ball.position) < 0.083);
      assert.ok(previous.pet.distanceTo(pet.position) < 0.071);
    }
    assert.ok(ball.position.y > 0.11);
    previous = { ball: ball.position.clone(), pet: pet.position.clone() };
  }
  cast.dispose();
  w.clear();
});
