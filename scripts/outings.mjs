import assert from 'node:assert/strict';
import { outings, account, site, segments, outingById } from '../src/outings.js';
import { byId } from '../src/world/gazetteer.js';
import { byTown, advance, branch, connections, middle } from '../src/world/connections.js';
import { itinerary, onPath } from '../src/world/traveller.js';
import { stroll } from '../src/routes.js';
import { walk } from '../src/town.js';

export function courses() {
  const stops = new Set();
  assert.equal(outings.length, outingById.size);
  for (const course of outings) {
    assert.ok(/^[a-z]+$/.test(course.id));
    const path = segments(course);
    for (let j = 0; j < path.length; j++) {
      const p = path[j];
      if (j) assert.ok(byTown.get(path[j - 1].id).some((e) => e.to === p.id && e.water === p.water));
      if (p.visit != null) assert.equal(course.visits[p.visit].id, p.id);
    }
    for (const v of course.visits) {
      assert.ok(account(v)?.length > 18, v.id + '/' + v.label);
      assert.ok(v.look.length > 22, v.label);
      stops.add(v.id);
    }
  }
  assert.deepEqual([...stops].sort(), [...byId.keys()].sort());
}

function travel(town, start, goal, visit) {
  const player = { ...start, yaw: start.yaw ?? 0, pitch: start.pitch ?? 0.04 };
  const trip = itinerary(town, player, goal, visit);
  assert.ok(trip, goal + ' route');
  let reached = false;
  const path = stroll(
    player,
    () => {},
    () => {},
    { querySelector: () => ({}) }
  );
  path.go(trip.place, trip.route, () => (reached = true));
  for (let k = 0; path.active && k < 2310; k++) {
    const { dx, dz } = path.read(k % 5 ? 0.117 : 0.035, { dx: 0, dz: 0, turn: 0 });
    walk(player, dx, dz, town.blocks);
  }
  if (visit) return reached && Math.hypot(player.x - visit.arrival.x, player.z - visit.arrival.z) < 0.051;
  const e = trip.place.leg;
  return branch(town, player) === e && advance(e, player) > (e.water ? 11.37 : middle);
}

export function checkVisits(town, failures) {
  const id = town.stop.id;
  let count = 0;
  for (const { id: course, visits } of outings) {
    for (const [j, v] of visits.entries()) {
      if (v.id !== id) continue;
      const place = site(town, v);
      assert.ok(place?.arrival, id + ' ' + v.label);
      const prev = visits[j - 1],
        next = visits[j + 1];
      let entry = town.start;
      if (prev?.id === id) entry = site(town, prev).arrival;
      else if (prev) {
        const out = connections(prev.id, id).at(-1);
        const incoming = town.exits.find((e) => e.index === out.index);
        entry = onPath(incoming, incoming.water ? 10.66 : 71.77);
      }
      if (!travel(town, entry, id, place)) failures.push(course + ' ' + id + ' to ' + v.label);
      if (next && next.id !== id && !travel(town, place.arrival, next.id))
        failures.push(course + ' ' + id + ' exit ' + v.label);
      count++;
    }
  }
  return count;
}
