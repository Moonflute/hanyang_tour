import assert from 'node:assert/strict';
import test from 'node:test';
import { InkBatch } from '../src/geometry.js';
import { stops } from '../src/world/gazetteer.js';
import { greeting, shopNotes, shopSign, shopkeeper } from '../src/world/shops.js';
import { carrier } from '../src/world/bundles.js';
import { counter, opposite } from '../src/world/storefronts.js';

test('Each market has a named keeper and a distinct reading describing its goods', () => {
  const signs = new Set(),
    keepers = new Set(),
    chants = new Set(),
    texts = new Set();
  for (const stop of stops) {
    const seller = shopkeeper(stop);
    assert.ok(seller.art < 16 && seller.art >= 0);
    assert.notEqual(seller.name, carrier(stop).name);
    if (seller.parcel) assert.equal(seller.parcel, carrier(stop).parcel);
    assert.ok(seller.name.startsWith(shopSign(stop.id) + ' '));
    const [title, words] = shopNotes['wares-' + stop.id];
    assert.ok(title.includes(stop.item) && title.includes(stop.name));
    assert.ok(words.length > 60 && greeting(stop.id).length > 19);
    keepers.add(seller.name);
    signs.add(shopSign(stop.id));
    chants.add(greeting(stop.id));
    texts.add(words);
  }
  for (const set of [signs, keepers, chants, texts]) assert.equal(set.size, stops.length);
});

test('Shop goods stay behind the edge of the stall, with no extra materials', () => {
  let max = 0;
  for (const stop of stops) {
    const b = new InkBatch();
    const side = stop.number % 2 ? -1 : 1;
    const width = 6.84 + (stop.number % 3) * 0.45;
    const stall = counter(stop, side, width, 3.27, true);
    stall.display(b);
    const mesh = b.geometry();
    max = Math.max(max, mesh.index.count / 3);
    const { position, uv, tint } = mesh.attributes;
    assert.equal(position.count, uv.count);
    assert.equal(position.count, tint.count);
    let sign = 0;
    for (let j = 0; j < position.count; j++) {
      const x = position.getX(j),
        y = position.getY(j),
        z = position.getZ(j);
      assert.ok(Number.isFinite(x + y + z), stop.id);
      assert.ok(y > 0.3 && y < 3.62, stop.id + ' shelf ' + y);
      if (y < 1.93) assert.ok(z < 1.615, stop.id + ' path ' + z);
      const u = uv.getX(j),
        v = uv.getY(j);
      if (u > 1.9) {
        sign++;
        assert.ok(u >= 2 && u <= 3 && v >= 0 && v < 1);
      }
    }
    assert.equal(sign, 4, stop.id);
    mesh.dispose();
    for (const building of ['tea', 'cottage', 'pavilion']) {
      const batch = new InkBatch();
      opposite(batch, stop, building);
      const scene = batch.geometry();
      assert.ok(scene.attributes.position.array.every(Number.isFinite), stop.id);
      assert.ok(scene.index.count > 0, stop.id + ' ' + building);
      scene.dispose();
    }
  }
  assert.ok(max < 4900, 'heaviest counter ' + max);
});
