import { clearSegment, routeFinder } from '../routes.js';
import { clearAt, lookout } from './workshop.js';

// Each visit starts at the doorstep. Returning by the same lane lets a person
// change plans if the visitor turns day into night halfway through a trip.
const { abs, cos, sin, PI, hypot, min, max } = Math;
const separation = (a, b) => hypot(a.x - b.x, a.z - b.z);
const turn = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const clamp = (x, v) => max(-v, min(x, v));
const diff = (a) => Math.atan2(sin(a), cos(a));
const market = ['stall', 'tea', 'light'];
const round = ['gate', 'stall', 'light'];
const notice = ['tea', 'front', 'gate'];
const sketch = ['front', 'light', 'tea'];
const guest = ['worker', 'tea', 'light'];

function addresses(town, a, rank) {
  const side = Math.sign(town.stall.x);
  if (town.stop.id === 'hanyang') {
    if (a.z < -41)
      return {
        // The well, the fan of lanterns, and the northern bridgeheads.
        well: [17.05, -52.72],
        light: [a.x < 0 ? -9.7 : 9.7, -45.5],
        bridge: [a.x < 0 ? -17 : a.x > 12 ? 17 : 0, -42.27],
        arcade: [a.x < 0 ? -3.2 : 3.2, -47.1]
      };
    if (a.z < -21)
      return {
        stall: [-14.23, -27.87],
        tea: [12.87, -29.84],
        bridge: [a.x < -4 ? -16.9 : 1.7, -30.05],
        light: [a.x < -5 ? -6.6 : a.x < 3 ? -1.7 : 11.5, -30.6],
        gate: [-1.14, -22.38]
      };
    return {
      stall: [town.stall.x, town.stall.z],
      light: [a.z < -6 ? Math.sign(a.x) * 4.93 : a.x < 0 ? -4.17 : 4.21, a.z < -6 ? -16.53 : 8],
      oil: [-3.42, 9.29],
      gate: [0, -17.72],
      worker: [town.worker.x, town.worker.z],
      front: [0, 14.61],
      tea: [-3.42, 9.29]
    };
  }
  return {
    stall: [town.stall.x, town.stall.z],
    tea: [town.seat.x, town.seat.z],
    gate: [side * (rank === 1 ? 2.3 : -2.3), 17.17],
    light: [4.37 * [1, 1, -1, -1, 1][rank] * side, 14.89],
    worker: [town.worker.x, town.worker.z],
    front: [side * (rank === 3 ? -1 : 1) * 1.86, -4.673]
  };
}

// Search around an object, not at its centre. Avoid covering a plaque, a
// meeting point or a neighbour's hands. A clear sight-line matters as much
// as a clear floor when two people pass something across a counter.
function choose(town, a, spots, [u, v], kind, rank, plan) {
  const aim = { x: u, z: v };
  const face = Math.atan2(-u, kind === 'gate' || kind === 'light' ? -4 : kind === 'front' ? 4 : 0);
  const edge = kind === 'stall' || kind === 'tea' || kind === 'worker' ? 1.286 : 1.133;
  for (const r of [edge, 1.674, 2.12, 2.67, 3.045, 3.39]) {
    for (let k = 0; k < 18; k++) {
      const ang = face + (0.27 * (rank - 2) + (Math.ceil(k / 2) * (k % 2 ? 1 : -1) * PI) / 9);
      const p = { x: u + r * sin(ang), z: v + r * cos(ang) };
      if (separation(p, a) < 1.8 || !clearAt(town, p.x, p.z, 0.46)) continue;
      if (town.actors.some((b) => separation(p, b) < (b.art != null ? 1.031 : 0.68))) continue;
      if (spots.some((b) => b.kind === kind && separation(p, b) < 1.014)) continue;
      if (town.places.some((b) => separation(p, b.arrival) < 0.76)) continue;
      if (!clearSegment(p, { x: 0.45 * p.x + 0.55 * u, z: 0.45 * p.z + 0.55 * v }, town.blocks, 0.022))
        continue;
      const path = plan(p);
      if (!path || path.length > 24.93) continue;
      if (path.waypoints.some((v, i, all) => i && !clearSegment(all[i - 1], v, town.blocks, 0.299))) continue;
      const goal = { ...p, kind, heading: turn(p, aim), points: path.waypoints };
      spots.push(goal);
      return goal;
    }
  }
}

function visitor(town, a, rank, spots, rounds) {
  const landmarks = addresses(town, a, rank);
  let search;
  const first = { x: a.x, z: a.z };
  // Bound the search to the block containing the errand. Never flood-fill
  // the 300 m city for someone carrying a basket across a 6 m street.
  function plan(p) {
    if (clearSegment(first, p, town.blocks, 0.362))
      return { length: separation(first, p), waypoints: [first, p] };
    search ??= routeFinder({ blocks: town.blocks, mapBounds: [a.x - 25, a.z - 25, a.x + 25, a.z + 25] }, a);
    return search(p);
  }
  const days = rounds.map((kind) => choose(town, a, spots, landmarks[kind], kind, rank, plan));
  if (!days.every(Boolean)) return false;
  a.visits = days;
  return true;
}

export function dailyLife(town) {
  const people = town.actors.filter(
    (a) => a.kind === 'neighbour' && !a.beat && !a.platform && !a.court && !a.venue && !a.job
  );
  const spots = [];
  // The craftsman carries goods from the bench to a second work surface.
  // Reserve that strip for them. Visitors can still watch from either end.
  let lanes = town;
  const a0 = town.worker,
    b = a0.beat;
  if (b) {
    town.shopLane = [
      min(a0.x, b.x) - 0.43,
      min(a0.z, b.z) - 0.43,
      max(a0.x, b.x) + 0.43,
      max(a0.z, b.z) + 0.43
    ];
    lanes = { ...town, blocks: [...town.blocks, town.shopLane] };
  }
  if (town.stop.id === 'hanyang') {
    const rounds = [
      [25, ['stall', 'oil', 'light']],
      [23, ['front', 'oil', 'light']],
      [9, ['worker', 'front', 'light']],
      [0, ['gate', 'light', 'gate']],
      [15, ['light', 'gate', 'light']],
      [29, ['stall', 'bridge', 'light']],
      [2, ['stall', 'gate', 'light']],
      [7, ['tea', 'bridge', 'light']],
      [30, ['gate', 'tea', 'bridge']],
      [4, ['arcade', 'bridge', 'light']],
      [5, ['well', 'bridge', 'light']],
      [31, ['arcade', 'bridge', 'light']],
      [32, ['well', 'arcade', 'light']],
      [33, ['bridge', 'well', 'light']]
    ];
    for (const [i, [n, day]] of rounds.entries()) visitor(lanes, people[n], i % 5, spots, day);
  } else {
    const visitorRound = town.worker.platform
      ? ['front', 'tea', 'light']
      : town.stop.id === 'boseong'
        ? ['worker', 'gate', 'light']
        : guest;
    for (const [i, day] of [market, round, notice, sketch, visitorRound].entries())
      visitor(lanes, people[i], i, spots, day);
  }
  const a = (town.runner = people.find((a) => a.parcel));
  const from = turn(a, a.visits[0].points[1]);
  let arrival;
  for (const r of [3.22, 2.65, 2.149, 1.84, 1.41]) {
    for (const d of [0, 0.36, -0.36, 0.74, -0.74, 1.09, -1.09, 1.51, -1.51, 1.97, -1.97, PI]) {
      const x = a.x + sin(from + d) * r,
        z = a.z + cos(from + d) * r;
      if (
        !clearSegment(a, { x, z }, town.blocks, 0.312) ||
        town.actors.some((b) => b !== a && separation({ x, z }, b) < 0.931)
      )
        continue;
      arrival = lookout(x, z, a.x, a.z, -0.196);
      break;
    }
    if (arrival) break;
  }
  town.goods = { name: town.stop.item + ' 장꾼', x: a.x, z: a.z, arrival: arrival ?? town.start };
}

export function planOfDay(state) {
  return state.night >= 0.48 ? 2 : state.dusk >= 0.48 ? 1 : 0;
}

// The walking part of a resident's trip uses the same collision boxes as the
// visitor. Most legs reuse a compact path prepared with the village. Only a
// blocked lane needs a new search, in a rectangle around that one errand.
export function setVisit(f, index) {
  const a = f.actor;
  f.end = a.visits[index];
  f.visit = index;
  a.visiting = f.end.kind;
  f.stuck = 0;
  a.reached = a.returning = false;
  leave(f, false);
}

function leave(f, returning) {
  f.target = +returning;
  f.index = 1;
  f.path = returning ? f.end.points.slice().reverse() : f.end.points;
  f.trail = [f.path[0]];
  f.hindered = 0;
}

function stopHere(f) {
  if (!f.target) f.trail.push(f.path[f.index]);
  if (++f.index < f.path.length) return;
  const a = f.actor;
  leave(f, !f.target);
  f.wait = f.target
    ? (a.visiting === 'gate' ? 4.44 : a.visiting === 'tea' ? 10.28 : 7.83) + 0.53 * f.phase
    : 3.71 + f.phase * 0.68;
  if (f.visit === 2) f.wait *= 1.67;
  a.reached = !!f.target;
  a.returning = false;
  f.callDuration = f.wait;
}

function obstacle(a, x, z, other, radius) {
  const u = x - other.x,
    v = z - other.z;
  return u * u + v * v < radius * radius && u * (x - a.x) + v * (z - a.z) < 0;
}

function giveWay(town, f, player, night) {
  const a = f.actor;
  const goal = f.path.at(-1);
  const blocks = town.blocks.slice();
  if (town.shopLane) blocks.push(town.shopLane);
  // Looser clearance when squeezing past someone at a doorstep. A hard
  // minimum still keeps shoulders clear, even on very short grid segments.
  const relaxed = f.hindered >= 2;
  const padding = relaxed ? 6.5 : 4.5;
  const left = min(a.x, goal.x) - padding,
    top = min(a.z, goal.z) - padding;
  const right = max(a.x, goal.x) + padding,
    bottom = max(a.z, goal.z) + padding;
  const reserve = ({ x, z }, radius) => {
    if (x < left || z < top || x > right || z > bottom) return;
    const half = radius - 0.308;
    if (max(abs(x - a.x), abs(z - a.z)) > radius + 0.02) {
      blocks.push([x - half, z - half, x + half, z + half]);
      return;
    }
    // A rounded reserve lets two people back out of a shared corner.
    // Shrinking a box to the starting cell leads them straight back into it.
    for (let j = 0; j < 12; j++) {
      const u = x + half * cos((j * PI) / 6),
        v = z + half * sin((j * PI) / 6);
      if (max(abs(u - a.x), abs(v - a.z)) > 0.314) blocks.push([u - 0.004, v - 0.004, u + 0.004, v + 0.004]);
    }
  };
  reserve(player, 1.056);
  for (const other of town.figures) {
    if (other === f || (other.actor.night && night < 0.3)) continue;
    reserve(other.actor, relaxed ? 0.615 : 0.792);
  }
  if (!clearAt({ blocks }, goal.x, goal.z, 0.31)) return false;
  const route = routeFinder({ blocks, mapBounds: [left, top, right, bottom] }, a)(goal);
  if (!route || route.length > separation(a, goal) + 13 || route.waypoints.length < 2) return false;
  if (route.waypoints.some((v, i, all) => i && !clearSegment(all[i - 1], v, town.blocks, 0.299)))
    return false;
  if (!f.target && separation(a, f.trail.at(-1)) > 0.002) f.trail.push({ x: a.x, z: a.z });
  f.path = route.waypoints;
  f.index = 1;
  return true;
}

export function dailyStep(town, f, state, dt, player) {
  const a = f.actor;
  const hour = planOfDay(state);
  if (f.greeting > 0) f.greeting -= dt;
  let stride = 0;
  f.wait = max(0, f.wait - dt);
  // Finish carrying the parcel before leaving for a different address.
  // At the door we can choose a fresh route without jumping across town.
  if (hour !== f.visit) {
    if (!f.target && separation(a, f.home) < 0.003) {
      setVisit(f, hour);
      f.wait = min(f.wait, 0.54 + f.phase * 0.134);
    } else f.wait = min(f.wait, 1.62 + f.phase * 0.121);
  }
  const next = f.path[f.index];
  const dx = next.x - a.x,
    dz = next.z - a.z;
  const remaining = hypot(dx, dz);
  const heading = f.greeting > 0 ? f.greetYaw : f.wait > 0 && a.reached ? f.end.heading : Math.atan2(dx, dz);
  const angle = diff(heading - f.yaw);
  if (f.wait <= 0 || a.reached || f.greeting > 0) f.yaw += clamp(angle, dt * (f.greeting > 0 ? 1.75 : 2.46));
  if (!(f.greeting > 0) && f.wait === 0) {
    if (remaining < 0.002) stopHere(f);
    else if (abs(angle) < 0.58) {
      const d = min(dt * f.pace * (f.visit === 2 ? 0.816 : 1), remaining);
      const x = a.x + (d * dx) / remaining,
        z = a.z + (d * dz) / remaining;
      let blocked = obstacle(a, x, z, player, 0.869);
      if (!blocked)
        for (const other of town.figures) {
          if (other === f || (other.actor.night && state.night < 0.3)) continue;
          if (obstacle(a, x, z, other.actor, f.hindered >= 2 ? 0.494 : 0.638)) {
            blocked = true;
            break;
          }
        }
      if (!blocked) {
        a.x = x;
        a.z = z;
        f.gait += d * (f.stride ?? 6.41);
        stride = d;
        f.stuck = 0;
        f.hindered = max(0, (f.hindered ?? 0) - d * 0.833);
        a.reached = false;
        a.returning = !!f.target;
      } else if ((f.stuck += dt) > 0.379 + f.phase * 0.083) {
        f.hindered = (f.hindered ?? 0) + 1;
        if ((!f.target && f.trail.length > 28) || !giveWay(town, f, player, state.night)) {
          // Retrace the actual turns, including sidesteps, if a visitor
          // occupies the goal for a long time.
          if (!f.target && (f.hindered >= 3 || f.trail.length > 28)) {
            f.path = [{ x: a.x, z: a.z }, ...f.trail.slice().reverse()];
            f.index = 1;
            f.target = 1;
          }
          f.wait = 0.25 + f.phase * 0.119;
        }
        f.stuck = 0;
      }
    }
  }
  f.walk += ((stride ? 1 : 0) - f.walk) * (1 - Math.exp(-9 * dt));
  if (f.walk < 0.009) f.walk = 0;
  return stride;
}
