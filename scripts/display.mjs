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

test('WebGL can be unavailable, restricted, or explicitly bypassed', (t) => {
  const el = canvas();
  assert.equal(openDisplay(el).gpu, null);
  el.getContext = () => ({ isContextLost: () => true });
  assert.equal(openDisplay(el).gpu, null);
  el.getContext = () => ({ isContextLost: () => false, getParameter: () => 1024 });
  assert.equal(openDisplay(el).gpu, null);
  const warning = t.mock.method(console, 'warn', () => {});
  let attempts = 0;
  el.getContext = () => {
    attempts++;
    throw Error('blocked');
  };
  assert.equal(openDisplay(el, true).gpu, null);
  assert.equal(attempts, 0);
  assert.equal(openDisplay(el).gpu, null);
  assert.equal(warning.mock.callCount(), 1);
});

test('paper clips a street crossing the eye and keeps the nearest colour in either draw order', () => {
  const world = new Painting(openDisplay(canvas()), art);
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

test('without a GPU the tour draws a town, residents, night lighting and a new view after travel', () => {
  const el = canvas();
  const world = new Painting(openDisplay(el), art);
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

test('WebGL reflections work and a driver reset preserves conversation framing and controls', () => {
  const el = canvas();
  const display = openDisplay(el);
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
  const world = new Painting(display, art);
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
  assert.equal(world.camera.zoom, 1.7);
  assert.equal(world.camera.view.offsetX, 35);
  assert.equal(world.camera.view.offsetY, 15);
  assert.equal(world.town, town);
  world.clear();
});
