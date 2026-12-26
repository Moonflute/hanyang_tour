import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Painting } from '../src/renderer.js';
import { createStop } from '../src/world/visits.js';
import { survey, unpack } from '../src/world/parcel.js';
import { byId, stops } from '../src/world/gazetteer.js';
import {
  byTown,
  roads,
  connections,
  world,
  local,
  advance,
  level,
  branch,
  bend,
  frameFor,
  length,
  middle,
  handoff
} from '../src/world/connections.js';
import { itinerary, onPath, ferry } from '../src/world/traveller.js';
import { walk } from '../src/town.js';
import { stroll } from '../src/routes.js';
import { clearAt } from '../src/world/workshop.js';
import { courses, checkVisits } from './outings.mjs';
import { wayStory } from '../src/world/waysides.js';
import { roadsideNotes, isSpan } from '../src/world/waybook.js';
import { scenicRoute } from '../src/world/traveller.js';
import { pick } from '../src/encounters.js';

test('40 places are connected and the 54 passages preserve position, direction and height', () => {
  const nearly = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b);
  assert.equal(roads.length, 54);
  assert.equal(roads.filter((e) => e.water).length, 4);
  assert.equal(new Set(roads.map((e) => e.name)).size, 54);
  assert.equal(new Set(roads.map((e) => e.text)).size, 54);
  for (const link of roads) {
    assert.ok(
      roadsideNotes[link.kind]?.every((t) => t.length > 4),
      link.name
    );
    for (const e of link.ends) {
      assert.equal(e.title, link.name);
      if (isSpan(link.kind))
        for (let x = 62.32; x < 81.68; x += 0.071) {
          nearly(level(e, x), level(e, 72));
          nearly(bend(e, x), 0);
        }
    }
  }
  for (const a of stops) {
    const keys = new Set();
    for (const e of byTown.get(a.id)) {
      keys.add(e.dir);
      const [x, z, angle] = frameFor(e);
      for (const d of [15.3, 27.2, 50, 69.9, 72, 72.01]) {
        const u = e.reverse ? length - d : d;
        for (const v of [-3.2, 0.128, 2.963]) {
          const p = world(e, u, v);
          nearly(x + u * Math.cos(angle) + v * Math.sin(angle), p.x);
          nearly(z - u * Math.sin(angle) + v * Math.cos(angle), p.z);
          const yaw = d * 0.97;
          const { opposite: q, p: r } = handoff(e, { ...p, yaw });
          const [j, k] = local(q, r);
          nearly(u, j);
          nearly(v, k);
          nearly(level(e, u), level(q, j));
          nearly(bend(e, u), bend(q, j));
          const f = handoff(e, { x: p.x + Math.sin(yaw), z: p.z - Math.cos(yaw), yaw }).p;
          nearly(f.x - r.x, Math.sin(r.yaw));
          nearly(f.z - r.z, -Math.cos(r.yaw));
          const back = handoff(q, r).p;
          nearly(back.x, p.x);
          nearly(back.z, p.z);
          nearly(Math.cos(yaw - back.yaw), 1);
        }
      }
    }
    assert.equal(keys.size, byTown.get(a.id).length);
    for (const b of stops) {
      const path = connections(a.id, b.id);
      assert.ok(path);
      if (a === b) assert.equal(path.length, 0);
      else assert.equal(path.at(-1).to, b.id);
      assert.ok(path.length < stops.length);
    }
  }
});
const makeWorld = () =>
  Object.assign(Object.create(Painting.prototype), {
    scene: new THREE.Scene(),
    ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
    shade: new THREE.ShaderMaterial(),
    lamps: []
  });
test('town made on a background thread can be walked, animated and released', () => {
  for (const id of [
    'hanyang',
    'gaeseong',
    'jeju',
    'suwon',
    'pyeongyang',
    'haeju',
    'jeonju',
    'yangju',
    'gyeongju',
    'andong',
    'cheongju'
  ]) {
    const world = makeWorld();
    const { body, buffers } = survey(id);
    const copy = structuredClone(body, { transfer: buffers });
    assert.ok(buffers.every((b) => b.byteLength === 0));
    const fresh = unpack(world, copy, { x: 65, z: 37 });
    const { town } = fresh;
    assert.equal(town.stop, byId.get(id));
    assert.ok(town.actors.includes(town.stall));
    assert.ok(town.actors.includes(town.worker));
    assert.equal(pick(town, town.workplace.arrival, 0, 390, 820), town.worker, id);
    assert.ok((town.lowFixtures ?? []).every((b) => town.blocks.includes(b)));
    assert.ok(town.figures.some((f) => f.actor === town.guide));
    assert.ok(town.exits.every((e) => itinerary(town, town.start, e.to)));
    for (const p of town.places) {
      assert.ok(Number.isFinite(town.elevation(p.arrival)));
      assert.ok(town.area(p.arrival));
    }
    if (id === 'hanyang') assert.ok(town.elevation({ x: 0, z: -138 }) > 1.5);
    if (id === 'gaeseong') assert.ok(town.elevation({ x: 0, z: -12 }) > 0);
    if (id === 'jeju') assert.equal(town.boats.length, 2);
    for (const actor of town.wayfarers) {
      const f = town.figures.find((f) => f.actor === actor);
      assert.equal(f.end, actor.beat);
      assert.equal(f.mesh.userData.road, actor.road);
      assert.ok(wayStory(actor).every((s) => s && !s.includes('undefined')));
    }
    if (town.gallery) assert.equal(town.elevation(town.gallery.arrival), town.galleryPlan.h);
    if (id === 'suwon') assert.ok(town.elevation({ x: town.extension.x, z: -6.3 }) > 1.46);
    world.release(fresh.scene);
    assert.equal(fresh.scene.children.length, 0);
  }
});

test('outward and inward journeys at the walking speed work on both ends of all roads', () => {
  courses();
  let exhibits = 0;
  const failures = [];
  const world = makeWorld();
  let journeys = 0,
    connectionsTested = 0,
    walkers = 0;
  for (const stop of stops) {
    const town = createStop(world, stop);
    const check = (ok, e, s) => {
      if (!ok) failures.push(stop.id + ' / ' + e.to + ' ' + s);
    };
    exhibits += checkVisits(town, failures);
    const friends = town.figures.filter((f) => f.actor.kind === 'wayfarer');
    assert.equal(friends.length, town.exits.filter((e) => !e.water).length);
    assert.equal(new Set(friends.map((f) => f.actor.name)).size, friends.length);
    for (const { actor, end } of friends) {
      walkers++;
      assert.equal(end, actor.beat);
      assert.ok(wayStory(actor).every((s) => s && !s.includes('undefined')));
      if (actor === town.wayfarers[0]) {
        for (const w of [320, 938]) assert.equal(pick(town, town.pass.arrival, 0, w, 778), actor, stop.id);
      }
    }
    for (const marker of town.actors.filter((a) => a.kind === 'mile')) {
      const { edge: e, face } = marker;
      check(clearAt(town, face.x, face.z, 0.299), e, 'sign viewpoint blocked');
      for (const [w, h] of [
        [320, 568],
        [1100, 700]
      ])
        check(pick(town, face, 1, w, h) === marker, e, 'sign cannot be read');
    }
    for (const e of town.exits) {
      if (!e.water) {
        const stop = town['way-' + e.to];
        assert.ok(stop?.arrival && stop.name === e.title);
        check(clearAt(town, stop.x, stop.z, 0.297), e, 'vista blocked');
        check(
          branch(town, stop.arrival) === e && advance(e, stop.arrival) < middle,
          e,
          'vista on wrong road'
        );
        for (const source of [town.road.arrival, onPath(e, 56), onPath(e, 71.62)]) {
          const player = { ...source, yaw: 1, pitch: 0 };
          const route = scenicRoute(town, player, stop);
          assert.ok(route, stop.name);
          const control = stroll(
            player,
            () => {},
            () => {},
            { querySelector: () => ({}) }
          );
          control.go(stop, route);
          for (let j = 0; control.active && j < 760; j++) {
            const d = control.read(j % 4 ? 0.124 : 0.223, { dx: 0, dz: 0, turn: 0 });
            walk(player, d.dx, d.dz, town.blocks);
          }
          check(
            !control.active && Math.hypot(player.x - stop.x, player.z - stop.z) < 0.051,
            e,
            'missed view from ' + source.x
          );
        }
        check(town.area({ ...stop.arrival, yaw: stop.arrival.yaw }).includes(stop.name), e, 'area');
      }
      // Leave the incoming trail by a different fork, or return at once.
      for (const next of town.exits) {
        const start = { ...onPath(e, e.water ? 10.66 : 71.79), yaw: 0.8, pitch: 0.04 };
        const trip = itinerary(town, start, next.to);
        assert.ok(trip);
        const control = stroll(
          start,
          () => {},
          () => {},
          { querySelector: () => ({}) }
        );
        control.go(trip.place, trip.route);
        for (let i = 0; control.active && i < 940; i++) {
          const { dx, dz } = control.read(i % 3 ? 0.106 : 0.223, { dx: 0, dz: 0, turn: 0 });
          walk(start, dx, dz, town.blocks);
        }
        check(
          branch(town, start) === next && advance(next, start) > (next.water ? 11.36 : middle),
          e,
          'turn to ' + next.to
        );
        connectionsTested++;
      }
      if (!e.water)
        for (let d = 5; d < 73; d += 0.187) {
          const p = onPath(e, d);
          if (!clearAt(town, p.x, p.z, 0.295)) {
            check(false, e, 'road obstructed at ' + d.toFixed(1));
            break;
          }
        }
      for (const inbound of [false, true]) {
        const player = inbound
          ? { ...onPath(e, e.water ? 10.66 : 71.98), yaw: 0, pitch: 0 }
          : { ...town.start };
        const trip = itinerary(town, player, inbound ? stop.id : e.to);
        check(trip, e, 'no path ' + inbound);
        if (!trip) continue;
        const control = stroll(
          player,
          () => {},
          () => {},
          { querySelector: () => ({}) }
        );
        control.go(trip.place, trip.route);
        for (let j = 0; control.active && j < 1800; j++) {
          const dt = j % 5 === 0 ? 0.225 : 0.075;
          const { dx, dz } = control.read(dt, { dx: 0, dz: 0, turn: 0 });
          walk(player, dx, dz, town.blocks);
        }
        if (inbound) {
          check(Math.hypot(player.x - town.start.x, player.z - town.start.z) < 0.05, e, 'return blocked');
        } else {
          check(
            branch(town, player) === e && advance(e, player) > (e.water ? 11.37 : middle),
            e,
            'outbound blocked'
          );
          if (e.water) {
            for (const w of [360, 1110])
              check(pick(town, player, 0, w, 800)?.edge === e, e, 'cannot board at pier ' + w);
            const state = {},
              boat = ferry(town, player, state, () => {});
            boat.board(e, e.to);
            for (let i = 0; advance(e, player) <= middle && i < 300; i++) boat.sail(0.105, 0);
            check(advance(e, player) > middle, e, 'boat did not cross');
            boat.dock();
            check(state.sailing == null, e, 'disembarking');
          }
        }
        journeys++;
      }
    }
    world.clear();
  }
  console.log(exhibits + ' stops on scenic walks');
  assert.equal(journeys, 216);
  assert.equal(connectionsTested, 300);
  assert.equal(walkers, 100);
  console.log(walkers + ' wayfarers, ' + connectionsTested + ' turn combinations');
  console.log(journeys + ' walking routes on both sides of the passes and docks');
  assert.deepEqual(failures, []);
});
