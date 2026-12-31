import { readFileSync } from 'node:fs';
import { PaperQuality } from '../src/paper-quality.js';
import { WashQueue } from '../src/paper-queue.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { openDisplay } from '../src/display.js';
import { Painting } from '../src/renderer.js';
import { InkBatch } from '../src/geometry.js';
import { createStop } from '../src/world/visits.js';
import { byId } from '../src/world/gazetteer.js';
import { residents } from '../src/world/actors.js';

// Only emulate the browser's pixel transfer. All projection, depth, shading,
// camera, geometry, pose and scene transitions use the production code.
function canvas() {
  const surface = {
    dataset: {},
    style: {},
    setAttribute() {},
    before(el) {
      this.backing = el;
    }
  };
  const pixels = (width, height) => ({ data: new Uint8ClampedArray(width * height * 4) });
  const context = {
    canvas: surface,
    drawImage() {},
    createImageData: pixels,
    getImageData(x, y, w, h) {
      const data = pixels(w, h);
      data.data.fill(255);
      return data;
    },
    putImageData(image) {
      surface.output = image.data.slice();
    }
  };
  surface.getContext = (type) => (type === '2d' ? context : null);
  return surface;
}
const texture = { image: { width: 8, height: 8 } };
const art = {
  atlas: texture,
  letters: texture,
  panorama: texture,
  paper: { image: { data: new Uint8Array(1024 * 1024 * 4).fill(128) } }
};
const day = {
  time: 1,
  peopleTime: 1,
  motion: 0,
  turn: 0,
  journey: 0,
  intro: 0,
  strength: 1,
  dusk: 0,
  night: 0,
  rain: 0,
  fog: 0,
  lamp: false
};
const screen = {
  innerWidth: 224,
  innerHeight: 126,
  devicePixelRatio: 1,
  document: { createElement: canvas }
};
test.beforeEach(() => Object.assign(globalThis, screen));
test.afterEach(() => {
  for (const key of Object.keys(screen)) delete globalThis[key];
});

test('WebGL can be unavailable, restricted, or explicitly bypassed', async (t) => {
  const el = canvas();
  assert.equal((await openDisplay(el)).gpu, null);
  el.getContext = () => ({ isContextLost: () => true });
  assert.equal((await openDisplay(el)).gpu, null);
  el.getContext = () => ({ isContextLost: () => false, getParameter: () => 1024 });
  assert.equal((await openDisplay(el)).gpu, null);
  const warning = t.mock.method(console, 'warn', () => {});
  let attempts = 0;
  el.getContext = () => {
    attempts++;
    throw Error('blocked');
  };
  assert.equal((await openDisplay(el, true)).gpu, null);
  assert.equal(attempts, 0);
  assert.equal((await openDisplay(el)).gpu, null);
  assert.equal(warning.mock.callCount(), 1);
});

test('paper clips a street crossing the eye and keeps the nearest colour in either draw order', async () => {
  const world = new Painting(await openDisplay(canvas()), art);
  const p = world.paper;
  p.model.copy(world.camera.projectionMatrix);
  const wall = (z, color) => {
    const batch = new InkBatch();
    batch.panel(0, 0, z, 2, 2, color, 'white');
    return batch.geometry();
  };
  const close = wall(-2, 'ff0000'),
    far = wall(-4, '00ff00');
  const mid = (p.h >> 1) * p.w + (p.w >> 1);
  for (const walls of [
    [close, far],
    [far, close]
  ]) {
    p.depth.fill(0);
    for (const mesh of walls) p.drawMesh(mesh, false, false);
    assert.equal(p.pigment[mid], 0xff0000);
    assert.equal(p.depth[mid], 0.5);
  }
  const street = new InkBatch();
  street.quad([-2, -1, 1], [2, -1, 1], [2, -1, -6], [-2, -1, -6], '0000ff');
  p.depth.fill(0);
  p.drawMesh(street.geometry(), false, false);
  assert.ok(p.depth[mid + p.w * 48] > 0);
  assert.equal(p.depth[mid - p.w * 48], 0);
  assert.ok(p.depth.every(Number.isFinite));
});

test('without a GPU the tour draws a town, residents, night lighting and a new view after travel', async () => {
  const el = canvas();
  const world = new Painting(await openDisplay(el), art);
  assert.equal(el.dataset.renderer, 'paper');
  for (const id of ['hanyang', 'bongsan', 'jeju']) {
    world.clear();
    const town = createStop(world, byId.get(id));
    world.prepare(town);
    const player = town.trail?.arrival ?? town.start;
    world.camera.position.set(player.x, town.elevation(player) + 1.605, player.z);
    world.camera.rotation.set(player.pitch, -player.yaw, 0);
    residents(town, player, day, 0, true);
    world.render(day);
    const first = el.output;
    assert.ok(new Set(first).size > 32, id);
    assert.ok(
      world.paper.depth.some((d) => d > 0),
      id
    );
    world.render(day);
    assert.deepEqual(el.output, first, 'standing still in ' + id);
    world.render({ ...day, night: 1, lamp: true });
    assert.notDeepEqual(el.output, first, 'night in ' + id);
    world.camera.rotation.y += 1;
    world.render(day);
    assert.notDeepEqual(el.output, first, 'turning in ' + id);
  }
  world.clear();
});

test('WebGL reflections work and a driver reset preserves conversation framing and controls', async () => {
  const el = canvas();
  const display = await openDisplay(el);
  const targets = [];
  display.gpu = {
    setSize() {},
    setRenderTarget(target) {
      targets.push(target);
    },
    render() {},
    getContext: () => ({ isContextLost: () => false, getError: () => 0, NO_ERROR: 0 }),
    dispose() {}
  };
  let releases = 0;
  const world = new Painting(display, { ...art, releaseSources() { releases++; } });
  assert.equal(releases, 0);
  const town = createStop(world, byId.get('hanyang'));
  world.prepare(town);
  const player = town.start;
  world.camera.position.set(player.x, town.elevation(player) + 1.605, player.z);
  world.camera.rotation.set(player.pitch, -player.yaw, 0);
  world.render(day);
  assert.equal(el.dataset.renderer, 'webgl2');
  assert.deepEqual(targets, [world.mirror, world.target, null]);
  world.lensAt(1.7, 35, 15);
  display.failed = true;
  world.render(day);
  assert.equal(el.dataset.renderer, 'paper');
  assert.ok(el.backing.output.some((value) => value > 0));
  assert.equal(releases, 1);
  assert.equal(world.camera.zoom, 1.7);
  assert.equal(world.camera.view.offsetX, 35);
  assert.equal(world.camera.view.offsetY, 15);
  assert.equal(world.town, town);
  world.clear();
});

test('automatic detail follows delivered frames without dropping below the original pixel budget', () => {
  const q = new PaperQuality(true);
  const floor = q.area(true);
  let now = 0;
  const feed = (dt, count) => {
    for (let i = 0; i < count; i++) q.sample((now += dt));
  };
  feed(17, 64);
  const raised = q.area(true);
  assert.ok(raised > floor);
  feed(33, 48);
  assert.equal(q.area(true), raised);
  feed(70, 80);
  assert.equal(q.area(true), 105000);
  assert.ok(q.area(false) >= 334000);
  q.set('smooth');
  feed(16, 80);
  assert.equal(q.area(true), 105000);
  q.set('detail');
  feed(90, 80);
  assert.ok(q.area(true) > floor);
  assert.ok(q.area(false) > q.area(true));
});

test('resizing preserves the last frame and invalidates outstanding worker messages', async (t) => {
  const surface = canvas();
  const p = new Painting(await openDisplay(surface), art).paper;
  const sent = [];
  const worker = {
    postMessage(job, transfer) {
      if (job.grain) {
        assert.deepEqual(transfer, [job.grain.buffer, job.sky.buffer]);
        sent.push(structuredClone(job, { transfer }));
      } else sent.push(job);
    },
    terminate() {}
  };
  const queue = new WashQueue(worker, p, null);
  assert.ok(p.grain.byteLength && p.mountains.wash.byteLength);
  assert.deepEqual(sent[0].grain, p.grain);
  assert.deepEqual(sent[0].sky, p.mountains.wash);
  t.after(() => queue.stop());
  const reply = (data) => worker.onmessage({ data });
  reply({ ready: true });
  const mock = { uniforms: new Float64Array(64), inkTime: new Uint8Array(512) };
  p.present(p.image);
  const w = surface.width;
  queue.submit(p, mock);
  queue.submit(p, mock);
  mock.uniforms[1] = 4;
  queue.submit(p, mock);
  assert.equal(sent.length, 2);
  assert.equal(queue.pending.params[1], 4);
  p.fast = { queue, resize() {} };
  p.resize(540, 330, 0.7);
  assert.equal(surface.width, w);
  reply(sent[1]);
  assert.equal(sent.length, 2);
  assert.equal(surface.width, w);
  assert.equal(queue.pending, null);
  assert.equal(queue.busy, false);
  worker.onerror({ preventDefault() {} });
  assert.equal(queue.submit(p, mock), false);
});

test('accelerated lighting, people, ink and reflections match new frames after every change', async (t) => {
  const el = canvas();
  globalThis.__PAPER_WASM__ = readFileSync(new URL('../native/paper.wasm', import.meta.url)).toString(
    'base64'
  );
  t.after(() => delete globalThis.__PAPER_WASM__);
  const world = new Painting(await openDisplay(el), art);
  const p = world.paper;
  assert.ok(p.fast);
  const fast = p.fast;
  let clock = 1;
  for (const id of ['hanyang', 'bongsan']) {
    world.clear();
    const town = createStop(world, byId.get(id));
    world.prepare(town);
    const player = town.trail?.arrival ?? town.start;
    world.camera.position.set(player.x, town.elevation(player) + 1.605, player.z);
    world.camera.rotation.set(player.pitch, -player.yaw, 0);
    residents(town, player, day, 0, true);
    for (const lighting of [
      day,
      { dusk: 1, turn: 0.7 },
      { dusk: 1, turn: 0.34 },
      { dusk: 1 },
      { night: 1, rain: 0.56, lamp: true },
      { night: 1, rain: 0.56, lamp: true },
      { night: 1, fog: 1 }
    ]) {
      const state = { ...day, ...lighting };
      state.time = state.peopleTime = clock += 0.21;
      residents(town, player, state, 0.21);
      town.movingLamp = [player.x + Math.cos(state.time), 1.6, player.z - 2];
      world.render(state);
      const reused = el.output;
      p.base = null;
      world.render(state);
      assert.deepEqual(el.output, reused, 'reused pixels in ' + id);
      p.fast = null;
      p.base = null;
      world.render(state);
      const error = el.output.reduce((sum, v, i) => sum + Math.abs(v - reused[i]), 0) / el.output.length;
      assert.ok(error < 1, 'reference error ' + error + ' in ' + id);
      p.fast = fast;
      p.base = null;
      world.render(state);
    }
  }
  world.clear();
});

test('the depth check skips hidden batches without changing any painted pixel', async (t) => {
  globalThis.__PAPER_WASM__ = readFileSync(new URL('../native/paper.wasm', import.meta.url)).toString('base64');
  t.after(() => delete globalThis.__PAPER_WASM__);
  const el=canvas(),world=new Painting(await openDisplay(el),art);
  const p=world.paper,fast=p.fast,fn=fast.fn;
  const town=createStop(world,byId.get('hanyang'));
  world.prepare(town);
  let skipped=0;
  for(const point of [town.start,town.pond.arrival,town.throne.arrival,town.market.arrival]){
    for(const turn of [0,1.7,-1.37]){
      world.camera.position.set(point.x,1.605,point.z);
      world.camera.rotation.set(point.pitch,-point.yaw+turn,0);
      p.base=null;
      fast.fn={...fn,hidden(...args){
        const hidden=fn.hidden(...args);
        skipped+=hidden;
        return hidden;
      }};
      world.render(day);
      const painted=el.output;
      const depth=p.depth.slice();
      const pigment=p.pigment.slice();
      p.base=null;
      fast.fn={...fn,hidden:()=>0};
      world.render(day);
      assert.deepEqual(p.depth,depth);
      assert.deepEqual(p.pigment,pigment);
      assert.deepEqual(el.output,painted);
    }
  }
  assert.ok(skipped>50);
  world.clear();
});

test('overwriting part of the small geometry cache preserves the painted frame', async (t) => {
  globalThis.__PAPER_WASM__ = readFileSync(new URL('../native/paper.wasm', import.meta.url)).toString('base64');
  t.after(() => delete globalThis.__PAPER_WASM__);
  const el = canvas();
  const world = new Painting(await openDisplay(el), art);
  const p = world.paper, k = p.fast;
  const town = createStop(world, byId.get('hanyang'));
  world.prepare(town);
  const point = town.start;
  world.camera.position.set(point.x, 1.605, point.z);
  world.camera.rotation.set(point.pitch, -point.yaw, 0);
  world.render(day);
  const first = el.output;
  const size = k.cursor - k.meshStart;
  // Force several wraps without changing the camera or the street.
  k.end = k.meshStart + Math.ceil(size * 0.82);
  k.reset();
  for (let i = 0; i < 3; i++) {
    p.base = null;
    world.render(day);
    assert.deepEqual(el.output, first);
  }
  assert.ok(k.lap >= 2);
  world.clear();
});

test('worker reuses only its last matching camera, light field and weather', async (t) => {
  const bytes = readFileSync(new URL('../native/paper.wasm', import.meta.url));
  globalThis.__PAPER_WASM__ = bytes.toString('base64');
  let result;
  globalThis.self = { postMessage(value) { result = value; } };
  t.after(() => {
    delete globalThis.__PAPER_WASM__;
    delete globalThis.self;
  });
  await import('../src/paper-wash.worker.js');
  const el = canvas();
  const world = new Painting(await openDisplay(el), art);
  const p = world.paper, k = p.fast;
  const { wash: sky, w: sw, h: sh } = p.mountains;
  const send = data => self.onmessage({ data });
  send({ module: new WebAssembly.Module(bytes), grain: p.grain, sky, sw, sh });
  assert.ok(result.ready);
  const town = createStop(world, byId.get('hanyang'));
  world.prepare(town);
  const player = town.start;
  world.camera.position.set(player.x, 1.605, player.z);
  const angles = [0, 0, 0, 1.1, 1.1, 1.1, -1.5, -1.5];
  for (const [i, angle] of angles.entries()) {
    if (i === 6) p.resize(315, 173, 1);
    world.camera.rotation.set(player.pitch, -player.yaw + angle, 0);
    const state = { ...day, night: +(i >= 5), turn: +(i === 2), time: i, peopleTime: i };
    residents(town, player, state, 0.18, true);
    p.base = null;
    world.render(state);
    const { w, h } = p;
    const buffer = new ArrayBuffer(w * h * 8);
    new Float32Array(buffer, 0, w * h).set(p.depth);
    new Uint32Array(buffer, w * h * 4).set(p.pigment);
    // Simulate dropped jobs. The main view can be stable after a missed
    // camera change, while the worker still has the earlier viewpoint.
    send({ w, h, buffer, params: k.uniforms.slice(), age: k.inkTime.slice(), serial: +(i >= 6),
      lights: i === 0 ? p.field : null, stable: i > 0 });
    assert.deepEqual(new Uint8ClampedArray(result.buffer, 0, w * h * 4), el.output);
  }
  world.clear();
});

test('a moving pass skips street copies and caches the next stationary background', async (t) => {
  t.after(() => delete globalThis.__PAPER_WASM__);
  for (const accelerated of [false, true]) {
    if (accelerated)
      globalThis.__PAPER_WASM__ = readFileSync(new URL('../native/paper.wasm', import.meta.url)).toString('base64');
    const el = canvas();
    const world = new Painting(await openDisplay(el), art);
    const p = world.paper;
    world.resize(0.7);
    assert.equal(!!p.fast, accelerated);
    assert.equal(p.moving, true);
    const town = createStop(world, byId.get('jeonju'));
    world.prepare(town);
    const eye = town['ridge-damyang'].arrival;
    residents(town, eye, day, 0, true);
    p.backDepth.fill(-1);
    p.backPigment.fill(0xffaabbcc);
    for (const angle of [0.24, 0.1, 0]) {
      world.camera.position.set(eye.x, town.elevation(eye) + 1.605, eye.z);
      world.camera.rotation.set(eye.pitch, angle - eye.yaw, 0);
      world.render(day);
      assert.equal(p.base, null);
      assert.ok(p.backDepth.every((v) => v === -1));
      assert.ok(p.backPigment.every((v) => v === 0xffaabbcc));
    }
    const last = el.output;
    world.render(day);
    assert.equal(p.base, world.scene);
    assert.deepEqual(el.output, last);
    assert.ok(p.backDepth.some((v) => v > 0));
    world.render(day);
    assert.deepEqual(el.output, last);
    world.clear();
  }
});
