import test from 'node:test';
import assert from 'node:assert/strict';
import { padBounds, restoreTouch, stickMotion, touchDefaults } from '../src/touch.js';

test('Standing still, walking and running respect ring size and a gentle centre', () => {
  for (const diameter of [80, 104, 112, 134, 143]) {
    assert.deepEqual(stickMotion(3, -3, diameter, true), { x: 0, z: 0, running: false });
    const slow = stickMotion(0, -diameter * 0.18, diameter);
    assert.ok(slow.z > 0 && slow.z < 0.5 && !slow.running);
    const fast = stickMotion(-diameter, diameter, diameter);
    assert.ok(fast.running && fast.z < 0 && fast.x === fast.z);
    assert.ok(Math.abs(1 - Math.hypot(fast.x, fast.z)) < 1e-6);
    assert.equal(stickMotion(diameter * 0.64, 0, diameter, false).running, false);
    assert.equal(stickMotion(diameter * 0.64, 0, diameter, true).running, true);
    assert.equal(stickMotion(diameter * 0.55, 0, diameter, true).running, false);
  }
});

test('Reading damaged or old local settings keeps two independent orientations', () => {
  assert.deepEqual(restoreTouch(null), touchDefaults());
  const settings = restoreTouch({
    right: 1,
    tall: { x: Infinity, y: -4, size: 903 },
    wide: { x: 1.1, y: '0', size: 2 }
  });
  assert.deepEqual(settings, { right: false, tall: { size: 125, y: 0 }, wide: { size: 85, x: 1 } });
  const right = restoreTouch({ right: true, tall: { size: 120, x: 0.6, y: 0.25 } });
  assert.deepEqual(restoreTouch(JSON.parse(JSON.stringify(right))), right);
  const phone = padBounds(390, 820, 17, 20, right);
  const wide = padBounds(820, 390, 22, 11, right);
  assert.equal(phone.diameter, 134);
  assert.equal(wide.diameter, 114);
  const original = padBounds(390, 820, 17, 20, touchDefaults());
  assert.deepEqual(
    [original.diameter, original.edge - original.r, original.lift - original.r],
    [112, 30, 65]
  );
});

test('The ring clears insets and never reaches the map or bag at either edge', () => {
  for (const [w, h, tools] of [
    [320, 480, 152],
    [360, 640, 171],
    [375, 667, 172],
    [390, 820, 203],
    [428, 915, 202],
    [520, 760, 200],
    [521, 740, 204],
    [590, 317, 208],
    [844, 390, 207],
    [1024, 768, 236]
  ]) {
    for (const right of [true, false])
      for (const x of [0, 0.5, 1])
        for (const y of [0, 1])
          for (const size of [85, 110, 125]) {
            const point = { x, y, size };
            const inset = w > 520 && w > h ? 47 : 0;
            const b = padBounds(w, h, 17, 32, { tall: point, wide: point, right }, inset, tools);
            assert.ok(b.edge - b.r >= inset + 5 && b.lift - b.r >= 32);
            assert.ok(b.lift + b.r <= h * 0.55);
            assert.ok(b.edge + b.r <= Math.min(w * 0.5 - 4, w - tools - 6));
            assert.ok(b.minX <= b.maxX && b.minY <= b.maxY);
          }
  }
});
