import assert from 'node:assert/strict';
import test from 'node:test';
import { gazette, lookup } from '../src/finder.js';
import { readings } from '../src/reading.js';
import { prints, marks } from '../src/plates.js';
import { coverage } from '../src/world/coverage.js';
import { byId } from '../src/world/gazetteer.js';

function hasTile(id, x, y) {
  const [w, h] = prints[id];
  assert.ok(x >= 0 && x < w && y >= 0 && y < h, id + ' ' + [x, y]);
  const rows = coverage[id].at(-1);
  assert.ok(rows[Math.floor(y / 768)] & (1 << Math.floor(x / 768)), id + ' missing tile ' + [x, y]);
}

test('the historical index resolves every name on the highest resolution sheet', () => {
  assert.ok(gazette.length >= 334);
  assert.equal(new Set(gazette.map((p) => p.hanja)).size, gazette.length);
  assert.equal(new Set(gazette.map((p) => [p.x, p.y].join())).size, gazette.length);
  assert.equal(new Set(gazette.map((p) => p.province)).size, 8);
  assert.equal(gazette.filter((p) => p.stop).length, 40);
  for (const p of gazette) {
    hasTile('daedong', p.x, p.y);
    assert.ok(lookup(p.name).includes(p), p.name);
    assert.ok(lookup(p.hanja).includes(p), p.hanja);
    assert.ok(lookup(p.area + ' ' + p.name).includes(p), p.area + p.name);
    assert.ok(lookup(p.name.normalize('NFD')).includes(p), p.name);
    if (!p.stop) continue;
    const s = byId.get(p.stop);
    const [x, y] = marks[s.number];
    const ring = p.stop === 'hapcheon' ? lookup('해인사')[0] : p;
    assert.equal(p.province, s.province);
    assert.ok(Math.hypot(x - ring.x, y - ring.y) < 20, s.name);
  }
});
test('search disambiguates historical homonyms, consonants, aliases and provinces', () => {
  for (const word of ['광주', '이천', '고성', '영천', '순천']) {
    const both = lookup(word);
    assert.equal(both.length, 2, word);
    assert.notEqual(both[0].hanja, both[1].hanja);
  }
  assert.equal(lookup('서울')[0].stop, 'hanyang');
  assert.equal(lookup('제주도')[0].stop, 'jeju');
  assert.equal(lookup('천지')[0].name, '백두산');
  assert.ok(lookup('ㄱㅈ').find((p) => p.hanja === '光州'));
  assert.equal(lookup('경기도광주')[0].hanja, '廣州');
  assert.equal(lookup('전라 광주')[0].hanja, '光州');
  assert.equal(lookup('경상도 榮川')[0].name, '영천');
  assert.equal(lookup('영주')[0].hanja, '榮川');
  assert.equal(lookup('울릉도')[0].area, '강원도');
  assert.equal(lookup('한라산')[0].area, '전라도');
  assert.equal(lookup('없는 곳').length, 0);
});
test('reading guides frame a visible feature, with optional direct travel only to known places', () => {
  for (const id of Object.keys(prints)) {
    const keys = new Set();
    for (const [slug, name, x, y, w, h, text, stop, place] of readings[id].details) {
      assert.ok(!keys.has(slug));
      keys.add(slug);
      hasTile(id, x, y);
      assert.ok(w > 200 && h > 200 && name.length && text.length > 23, name);
      if (stop) assert.ok(byId.has(stop), name);
      if (place) assert.ok(stop === 'hanyang' && place === 'palace');
    }
  }
});
