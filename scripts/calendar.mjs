import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceYear,
  tooth,
  validYear,
  hanOwner,
  recordYears,
  marksFor,
  periodAt
} from '../src/time/calendar.js';
import { realm } from '../src/time/borders.js';
import { stopsIn, at, events, chapters, roadsFrom, fromAnchor } from '../src/time/years.js';
import { itineraryLog } from '../src/leisure/album.js';
import { flagColor } from '../src/time/craft.js';
import { site } from '../src/time/sites.js';

test('turning through every civil year gives a reversible year, a scene and a shareable link', () => {
  const years = new Set();
  for (let y = -300; y <= 1944; y = advanceYear(y, 1)) {
    assert.ok(validYear(y));
    assert.equal(tooth(y), years.size - 300);
    if (y < 1944) assert.equal(advanceYear(advanceYear(y, 1), -1), y);
    years.add(y);
    const places = stopsIn(y);
    assert.ok(places.length && places[0].first);
    assert.equal(at(y), places[0]);
    for (const place of places) {
      assert.equal(place.year, y);
      assert.equal(place.epoch.year, y);
      assert.equal(fromAnchor('#' + place.id), place);
      assert.ok(at(periodAt(y)[1], place.key) && site(place).role);
      for (const { to } of roadsFrom(place)) {
        assert.equal(to.year, y);
        assert.ok(roadsFrom(to).some((path) => path.to === place));
      }
    }
    assert.ok(realm(y).names.length);
    if (y === 1944) break;
  }
  assert.equal(years.size, 2244);
  assert.equal(advanceYear(-1, 1), 1);
  assert.equal(advanceYear(-1, 20000), 1944);
  assert.equal(advanceYear(1, -20000), -300);
  for (const bad of [0, 1945, -301, '12/other', '5000', '', 1.5])
    assert.equal(fromAnchor('#time/' + bad), undefined);
  for (const p of chapters) assert.equal(at(p.year, p.key), p);
  for (const e of events)
    for (const y of marksFor(e.id)) if (validYear(y)) assert.equal(recordYears.get(y), e.id);
});

test('the Han changes hands in the year of each event, including the shore flags', () => {
  for (const [y, owner, col] of [
    [474, '백제', 1],
    [475, '고구려', 2],
    [550, '고구려', 2],
    [551, '백제', 1],
    [552, '백제', 1],
    [553, '신라', 3]
  ]) {
    assert.equal(hanOwner(y), owner);
    const shore = realm(y).wash.find(([x, z]) => x === 127.02 && z === 37.54);
    assert.equal(shore[4], col);
    assert.equal(flagColor(at(y, 'han')), ['', '346775', '873932', 'b08739'][col]);
  }
  for (const y of [475, 551, 553, 562, 660, 668, 936])
    assert.notDeepEqual(realm(y).fronts, realm(y - 1).fronts);
  for (const [y, key] of [
    [562, '가야'],
    [660, '백제'],
    [668, '고구려'],
    [926, '발해'],
    [935, '신라'],
    [936, '후백제'],
    [1392, '고려'],
    [1910, '대한제국']
  ]) {
    const names = (y) => realm(y).names.map((p) => p[0]);
    assert.ok(names(y - 1).includes(key) && !names(y).includes(key), key);
  }
});

test('reopening the diary keeps the chosen year even after the folio cache is evicted', () => {
  const storage = {
    getItem() {
      return this.data;
    },
    setItem(k, v) {
      this.data = v;
    }
  };
  const old = itineraryLog(storage);
  old.add(at(553, 'han'));
  for (let i = 1501; i < 1620; i++) stopsIn(i);
  assert.equal(itineraryLog(storage).rows[0].stop.year, 553);
});
