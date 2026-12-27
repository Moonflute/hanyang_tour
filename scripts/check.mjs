import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createTown, walk } from '../src/town.js';
import { start, places, bridges, river, elevation } from '../src/places.js';
import { weather } from '../src/weather.js';
import { Painting } from '../src/renderer.js';
import { InkTime } from '../src/ink-time.js';
import { InkBatch } from '../src/geometry.js';

// Use the same meshes as the game, with no browser or GPU required.
const scene = Object.assign(Object.create(Painting.prototype), {
  scene: new THREE.Scene(),
  ink: new THREE.ShaderMaterial({ uniforms: { lights: { value: null } } }),
  shade: new THREE.ShaderMaterial(),
  lamps: []
});
const town = createTown(scene);
scene.prepare();
const { blocks } = town;

test('mesh attributes survive scratch reuse and index overflow',()=>{
  const stamp=new InkBatch();
  stamp.frame(2,3,Math.PI/2,4);
  stamp.panel(1,2,3,1,1,'d4b99f');
  stamp.panelCoords(2.125,.375,2.325,.46);
  const saved=stamp.geometry();
  const position=Array.from(saved.attributes.position.array);
  assert.deepEqual(position.slice(0,3),[5,6.5,2.5]);
  assert.equal(saved.attributes.uv.getX(0),2.125);
  assert.deepEqual([...saved.attributes.tint.array.slice(0,4)],[212,185,159,255]);
  assert.ok(saved.index.array instanceof Uint16Array);
  const large=new InkBatch();
  for(let i=0;i<16385;i++)large.panel(0,0,i,1,1,'ffffff');
  const mesh=large.geometry();
  assert.equal(mesh.attributes.position.count,65540);
  assert.equal(mesh.index.array.at(-1),65539);
  assert.ok(mesh.index.array instanceof Uint32Array);
  assert.deepEqual([...saved.attributes.position.array],position);
  const copy=structuredClone(mesh.attributes.position.array,{transfer:[mesh.attributes.position.array.buffer]});
  assert.equal(copy.at(-1),16384);
  assert.equal(saved.attributes.position.array.length,12);
  saved.dispose();
  mesh.dispose();
});
test('landmarks are reachable and lamp and mesh coordinates are finite', () => {
  assert.equal(places.length, 11);
  for (const mesh of scene.scene.children) {
    const b = mesh.geometry.boundingBox;
    assert.ok([...b.min.toArray(), ...b.max.toArray()].every(Number.isFinite));
  }
  assert.ok(scene.lamps.length > 60);
  assert.ok(scene.lamps.flat().every(Number.isFinite));
  for (const { name, arrival: p } of places) {
    for (const [l, b, r, f] of blocks) {
      const dx = Math.max(l - p.x, p.x - r, 0),
        dz = Math.max(b - p.z, p.z - f, 0);
      assert.ok(Math.hypot(dx, dz) >= 0.294, name);
    }
  }
});

test('walk between all 11 places without teleporting', () => {
  const todo = [[Math.round(start.x * 2), Math.round(start.z * 2)]],
    seen = new Set();
  const reached = new Set();
  for (let i = 0; i < todo.length; i++) {
    const [u, v] = todo[i],
      key = u + ',' + v;
    if (seen.has(key)) continue;
    seen.add(key);
    const x = 0.5 * u,
      z = 0.5 * v;
    assert.ok(Math.abs(x) < 25 && z > -63 && z < 22);
    for (const { name, arrival: p } of places) if (Math.hypot(x - p.x, z - p.z) < 0.55) reached.add(name);
    if (reached.size === places.length) return;
    for (const [du, dv] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      if (seen.has(u + du + ',' + (v + dv))) continue;
      const p = { x, z };
      walk(p, 0.5 * du, 0.5 * dv, blocks);
      if (Math.hypot(p.x - x - 0.5 * du, p.z - z - 0.5 * dv) < 1e-6) todo.push([u + du, v + dv]);
    }
  }
  assert.deepEqual(
    places.map((p) => p.name).filter((n) => !reached.has(n)),
    []
  );
});

test('each crossing is smooth in both directions, with water blocking other routes', () => {
  for (const dir of [1, -1]) {
    for (const bridge of bridges) {
      const p = { x: bridge.x, z: river.z - 6.5 * dir };
      for (let i = 0; i < 130; i++) {
        const before = elevation(p);
        walk(p, 0, dir * 0.1, blocks);
        assert.ok(Math.abs(elevation(p) - before) < 0.075);
      }
      assert.ok(Math.abs(p.z - river.z - 6.5 * dir) < 0.001);
    }
    for (const x of [-8, 7]) {
      const p = { x, z: river.z - 6 * dir };
      walk(p, 0, 14 * dir, blocks);
      assert.ok((river.z - p.z) * dir > river.half);
    }
  }
});

test('turning reveals new ink and leaves it to dry', () => {
  const ink = new InkTime(),
    camera = new THREE.PerspectiveCamera(57, 1.6);
  ink.update(camera, { yaw: 0, pitch: 0 }, 0);
  assert.equal(ink.data[256], 255);
  assert.equal(ink.data[384], 0);
  const right = { yaw: Math.PI / 2, pitch: 0 };
  ink.update(camera, right, 0.1);
  assert.ok(ink.data[384] > 0 && ink.data[384] < 100 && ink.drying);
  for (let i = 0; i < 23; i++) ink.update(camera, right, 0.1);
  assert.equal(ink.data[384], 255);
  assert.equal(ink.drying, false);
});

test('all sixty season, sky and light combinations, persistence and the 269 second cycle', () => {
  const choices = (key, values) =>
    values.map((v) => ({
      dataset: { [key]: v },
      setAttribute(k, v) {
        this[k] = v;
      }
    }));
  const seasons = choices('season', ['local','spring','summer','autumn','winter']);
  const hours = choices('hour', ['day', 'dusk', 'night', 'dawn']),
    skies = choices('sky', ['clear', 'rain', 'fog']);
  const buttons = [...hours, ...skies, ...seasons],
    toggle = {},
    control = {
      setAttribute() {},
      querySelector() {
        return this;
      }
    };
  let saved;
  globalThis.document = {
    body: { dataset: {} },
    querySelectorAll: () => buttons,
    querySelector: (s) => (s === '#autoTime' ? toggle : control)
  };
  globalThis.localStorage = {
    setItem(key, v) {
      saved = v;
    },
    getItem() {
      return saved;
    }
  };
  try {
    const state = {},
      sky = weather(state, () => {}, false);
    const tick = (t) => {
      for (let i = 0; i < 4 * t; i++) sky.update(0.25);
    };
    for (const season of seasons) {
     season.onclick();
     for (const h of hours)
      for (const s of skies) {
        h.onclick();
        s.onclick();
        tick(2);
        const dawn = h.dataset.hour === 'dawn';
        assert.equal(state.season,season.dataset.season);
        assert.equal(state.dawn,+dawn);
        assert.equal(state.night,+(h.dataset.hour==='night'));
        assert.equal(state.rain,+(s.dataset.sky==='rain'));
        assert.equal(state.dusk,dawn ? .31 : +(h.dataset.hour==='dusk'));
        assert.equal(state.fog,s.dataset.sky==='fog'?1:dawn?.46:0);
        assert.equal(buttons.filter((b) => b['aria-pressed']).length, 3);
      }
    }
    const persisted = saved,
      snapshot = { ...state };
    hours[0].onclick();
    toggle.checked = true;
    toggle.onchange();
    tick(60);
    skies[1].onclick();
    tick(28);
    assert.equal(document.body.dataset.hour, 'day');
    tick(1);
    assert.equal(document.body.dataset.hour, 'dusk');
    tick(58);
    assert.equal(document.body.dataset.hour, 'night');
    tick(93);
    assert.equal(document.body.dataset.hour, 'dawn');
    tick(12);
    assert.equal(state.dawn,1);
    tick(17);
    assert.equal(document.body.dataset.hour, 'day');
    tick(12);
    assert.equal(state.rain, 1);
    assert.equal(state.night, 0);
    assert.equal(state.dusk, 0);
    hours[1].onclick();
    assert.equal(toggle.checked, false);
    saved = persisted;
    const restored = {};
    weather(restored, () => {}, false);
    assert.deepEqual(restored, snapshot);
  } finally {
    delete globalThis.document;
    delete globalThis.localStorage;
  }
});

test('walking forward from the opening view clears the first lantern', () => {
  const p = { ...start };
  for (let i = 0; i < 80; i++) walk(p, 0.1 * Math.sin(p.yaw), -0.1 * Math.cos(p.yaw), blocks);
  assert.ok(p.x > -3.55 && p.z > river.z + river.half);
});
