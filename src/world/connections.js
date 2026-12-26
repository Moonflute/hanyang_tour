import { passage, isSpan } from './waybook.js';
import { byId } from './gazetteer.js';
import { PI, sin, cos } from '../geometry.js';

// One circuit visits the 38 mainland chapters. These are scenic links,
// not a claim about the orientation or scale of the historical highways.
const circuit = [
  'hanyang',
  'suwon',
  'cheongju',
  'gongju',
  'hansan',
  'jeonju',
  'damyang',
  'boseong',
  'namwon',
  'hapcheon',
  'tongyeong',
  'dongnae',
  'gyeongju',
  'andong',
  'danyang',
  'chungju',
  'chuncheon',
  'pyeongchang',
  'samcheok',
  'gangneung',
  'geumgang',
  'wonsan',
  'hamheung',
  'kyongsong',
  'hoeryeong',
  'gapsan',
  'myohyang',
  'uiju',
  'yeongbyeon',
  'anju',
  'pyeongyang',
  'hwangju',
  'bongsan',
  'sincheon',
  'jangyeon',
  'haeju',
  'gaeseong',
  'yangju'
];
const cross = [
  ['hanyang', 'chuncheon'],
  ['suwon', 'chungju'],
  ['cheongju', 'danyang'],
  ['jeonju', 'namwon'],
  ['andong', 'hapcheon'],
  ['pyeongchang', 'gangneung'],
  ['yangju', 'geumgang'],
  ['wonsan', 'pyeongyang'],
  ['anju', 'uiju'],
  ['myohyang', 'hamheung'],
  ['bongsan', 'haeju'],
  ['gaeseong', 'hwangju']
];
const ferries = [
  ['boseong', 'jeju'],
  ['tongyeong', 'jeju'],
  ['hansan', 'ganghwa'],
  ['jangyeon', 'ganghwa']
];
export const length = 144;
export const middle = length / 2;
export const junction = 37;
export const byTown = new Map([...byId.keys()].map((id) => [id, []]));
export const roads = [];
function link(a, b, d, e, water = false) {
  const seed = 9463 + roads.length * 467;
  const scene = passage(a, b);
  const make = (to, dir, other, reverse) => {
    return { to, dir, other, reverse, water, seed, index: roads.length, kind: scene.kind, title: scene.name };
  };
  const ends = [make(b, d, e, false), make(a, e, d, true)];
  byTown.get(a).push(ends[0]);
  byTown.get(b).push(ends[1]);
  roads.push({ a, b, ends, seed, water, ...scene });
}
circuit.forEach((a, i) => link(a, circuit[(i + 1) % circuit.length], 1, -1));
for (const [a, b] of cross) link(a, b, 0, 0);
for (const [j, [a, b]] of ferries.entries()) link(a, b, 0, j % 2 ? 1 : -1, true);

// Each shared path is parameterised in a single coordinate system. The
// second town sees the very same road in reverse, including its curvature.
export function direction(dir) {
  return dir === 1 ? 0 : dir === -1 ? PI : -PI * 0.5;
}
export function frameFor(edge) {
  const angle = direction(edge.dir) + (edge.reverse ? PI : 0);
  const offset = edge.reverse ? -length : 0;
  return [Math.round(offset * cos(angle)), junction - Math.round(offset * sin(angle)), angle];
}
export function local(edge, { x, z }) {
  const u = edge.dir ? edge.dir * x : z - junction;
  const v = edge.dir ? edge.dir * (z - junction) : -x;
  return edge.reverse ? [length - u, -v] : [u, v];
}
export function world(edge, u, v = 0) {
  if (edge.reverse) {
    u = length - u;
    v = -v;
  }
  return edge.dir ? { x: edge.dir * u, z: junction + edge.dir * v } : { x: -v, z: junction + u };
}
export function advance(edge, position) {
  return edge.dir ? position.x * edge.dir : position.z - junction;
}
export function branch(town, p) {
  return (
    town.exits?.find(
      (e) => advance(e, p) > 9 && (e.dir ? Math.abs(p.z - junction) < 10.1 : Math.abs(p.x) < 10.1)
    ) ?? null
  );
}
export const ease = (x) => {
  const r = Math.min(1, Math.max(0, x));
  return r * r * (3 - 2 * r);
};
// Five cells of the existing 31 m terrain patch on either side of the
// ridge. Both banks belong to the same path, even through a U-turn.
export const halfSpan = (31 * 5) / 16;
export function centreWeight(edge, x) {
  const across = isSpan(edge.kind) || edge.kind === 'coast';
  return (
    1 -
    ease((Math.abs(x - middle) - (across ? halfSpan : edge.kind === 'gate' ? 6.6 : 4.1)) / (across ? 16 : 13))
  );
}
export function bend(edge, x) {
  if (edge.water) return 0;
  const n = edge.seed % 5;
  const a = sin(x * 0.0734 + n * 2.6) * 3.38 + sin(x * 0.127 + n) * 1.18;
  const straight =
    isSpan(edge.kind) ||
    edge.kind === 'gate' ||
    edge.kind === 'coast' ||
    edge.kind === 'cloth' ||
    edge.kind === 'dry';
  return ease((Math.min(x, length - x) - 12) / 22) * a * (straight ? 1 - centreWeight(edge, x) : 1);
}
export function level(edge, x) {
  if (edge.water) return 0;
  const n = edge.seed % 7;
  const t = ease((Math.min(x, length - x) - 16) / 29);
  const hill = t * (0.77 + (n % 3) * 0.47 + 0.51 * sin(x * 0.129 + n) + 0.194 * cos(x * 0.263 + n * 2));
  const crest = centreWeight(edge, x);
  const flat = isSpan(edge.kind)
    ? edge.kind === 'pontoon'
      ? 0.083
      : 0.628
    : edge.kind === 'gate'
      ? 1.61
      : edge.kind === 'coast'
        ? 0.395
        : null;
  if (flat !== null) return hill + (flat - hill) * crest;
  const crag = edge.kind === 'crag' || edge.kind === 'snow';
  return hill + ease((Math.min(x, length - x) - 28) / 43) * (crag ? 3.51 : edge.kind === 'tea' ? 1.69 : 0);
}
export function handoff(edge, player) {
  const [u, v] = local(edge, player);
  const opposite = roads[edge.index].ends[+!edge.reverse];
  const p = world(opposite, u, v);
  const rotation = direction(opposite.dir) + PI - direction(edge.dir);
  p.yaw = player.yaw - Math.atan2(sin(rotation), cos(rotation));
  return { opposite, p };
}

// Use a breadth first path for the traveller who wants to put the map
// away. A manual step always releases the offered directions.
export function connections(here, goal) {
  const previous = new Map([[here, []]]),
    pending = [here];
  for (const name of pending) {
    const seen = previous.get(name);
    if (name === goal) return seen;
    for (const e of byTown.get(name)) {
      if (previous.has(e.to)) continue;
      previous.set(e.to, [...seen, e]);
      pending.push(e.to);
    }
  }
  return null;
}
