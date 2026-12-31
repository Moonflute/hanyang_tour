// A pair of reusable brush buffers is created on the first active view.
// All locations on an inter-town road are in its canonical coordinates,
// so birds, spray and cooking smoke keep moving through the handoff.
import { ink, frac } from '../history/ink.js';
import { sin, cos, TAU } from '../geometry.js';
import { world, branch, local, level, bend, middle, length } from '../world/connections.js';
import { forked, bankSide, forkWidth, extraHeight } from '../world/slopes.js';
import { weatherInk } from './weather-ink.js';
import { river } from '../places.js';

function hills(fx, e, u, t, state) {
  const a = Math.min(u, length - u);
  const high = forked(e),
    d = bankSide(e);
  const snow = e.kind === 'snow',
    wet = e.kind === 'falls';
  if (a > 21 && e.kind !== 'coast') {
    for (const dir of [1, -1]) {
      const x = dir === 1 ? (high ? 48.9 : 49) : high ? 95.1 : 95;
      if (Math.abs(u - x) > 31) continue;
      const v = high ? d * 10.18 : bend(e, x) - d * dir * 10.49;
      const p = world(e, x, v + sin((high ? e.index : 0) * 3));
      const y = level(e, x) + (high ? 1.04 : 3.26);
      for (let j = 0; j < 3; j++) {
        const k = frac(0.129 * t + 0.333 * j + e.index * 0.17);
        fx.mist(
          p.x + 0.16 * sin(k * 7) + 0.68 * k,
          y + k * 3.38,
          p.z + 0.18 * cos(k * 8),
          0.32 + 0.88 * k,
          0.82 + k,
          0xeae3cd,
          0.42 * (1 - k)
        );
      }
    }
  }
  if (e.kind === 'coast' && a > 18 && a < 64) {
    // Thin changing foam at the foot of the headland.
    const dir = u > middle ? -1 : 1;
    for (let i = 0; i < 26; i++) {
      const f = frac(t * 0.183 + i * 0.621);
      const x = 33.82 + sin(i * 2.6) * 13.71 + sin(i * 0.97 + t * 0.42) * 1.3;
      const v = d * (19.14 + cos(i * 0.48) * 1.63 - 3.4 * f);
      const w = (0.34 + 0.83 * frac(i * 0.618)) * sin(Math.PI * f);
      const p = world(e, dir === 1 ? x : length - x, v);
      const q = world(e, dir === 1 ? x + w : length - x - w, v + cos(i + f) * 0.26);
      fx.stroke(p.x, river.level + 0.086, p.z, q.x, river.level + 0.091, q.z, 0.04, 0xeae7d9, 0.009);
    }
  }
  if (wet && a > 42) {
    const side = -d;
    for (let i = 0; i < 18; i++) {
      const j = frac(t * (0.54 + 0.015 * (i % 5)) + i * 0.281);
      const x = middle + cos(i * 3.7) * (1.04 + j * j) + 0.41 * sin(j * 6.3);
      const p = world(e, x, side * (12.4 - j * 5.74 - 0.92 * sin(j * Math.PI)));
      const q = world(e, x - 0.12, side * (12.59 - j * 5.74 - 0.92 * sin(j * Math.PI)));
      const y = river.level + 9.56 * (1 - j);
      fx.stroke(p.x, y, p.z, q.x, y + 0.23 + 0.62 * frac(i * 0.33), q.z, 0.038, 0xfffcf0, 0.016);
      if (i < 9) {
        const m = world(e, x, side * (6.26 - 0.78 * j));
        fx.mist(m.x, 0.18 + j * 1.43, m.z, 0.6 + j, 0.57 + j * 0.6, 0xeeeeda, 0.83 * (1 - j));
      }
    }
  }
  if (high && a > 14 && a < 51) {
    const n = u > middle ? -1 : 1;
    const x0 = n === 1 ? 34.3 : 109.7;
    // The ribbon and flower petals blow across the high path.
    if (snow || e.kind === 'crag') {
      const v = bend(e, x0) + d * (forkWidth(e, x0) + 1.364);
      const y = level(e, x0) + extraHeight(e, x0) + 1.054;
      let p = world(e, x0, v),
        h = y;
      for (let j = 1; j < 8; j++) {
        const q = world(e, x0 + 0.152 * j, v + d * 0.072 * sin(4.3 * t - j));
        const z = y - 0.021 * j + 0.058 * sin(4 * t - 0.98 * j);
        fx.stroke(p.x, h, p.z, q.x, z, q.z, 0.048, snow ? 0xb03c26 : 0xfbf0cd, 0.041);
        p = q;
        h = z;
      }
    }
    if (snow || e.kind === 'blossom') {
      for (let i = 0; i < 33; i++) {
        const x = x0 + 10.7 * sin(8 * i) + 0.77 * cos(0.79 * t + 0.63 * i);
        const f = frac(t * (0.119 + (i % 3) * 0.033) + 0.168 * i);
        const p = world(e, x, bend(e, x) + d * (forkWidth(e, x) + 2.14 * sin(i * 1.45 + f * 4)));
        const y = level(e, x) + extraHeight(e, x) + 6.8 * (1 - f);
        fx.stroke(
          p.x,
          y,
          p.z,
          p.x + 0.054 * cos(i + 3.2 * t),
          y + 0.018,
          p.z + 0.045 * sin(i + 4 * t),
          0.036,
          snow ? 0xfefcf5 : i % 3 ? 0xffc6bf : 0xf7e0d3,
          0.022
        );
      }
    }
  }
  if (a < 22 || state.night > 0.52 || state.rain > 0.47) return;
  // A small flock wheels above the next village.
  for (let j = 0; j < 4; j++) {
    const alpha = t * 0.21 + j * 0.118 + e.index;
    const x = middle + 14 * cos(alpha) + j * 0.49;
    const v = sin(alpha) * 9.8 + j * 0.97;
    const p = world(e, x, v);
    const y = level(e, middle) + 6.2 + j * 0.58 + 0.53 * sin(t + j);
    const flap = 0.22 * cos(TAU * t * 1.73 + j);
    for (const side of [-1, 1]) {
      const q = world(e, x + 0.25 * side * cos(alpha), v + 0.25 * side * sin(alpha));
      const tip = world(
        e,
        x + 0.47 * side * cos(alpha) + 0.11 * sin(alpha),
        v + 0.47 * side * sin(alpha) - 0.11 * cos(alpha)
      );
      fx.stroke(p.x, y, p.z, q.x, y + 0.113 + flap * 0.43, q.z, 0.054, 0x39342c, 0.036);
      fx.stroke(q.x, y + 0.113 + flap * 0.43, q.z, tip.x, y + flap, tip.z, 0.036, 0x463c32, 0.006);
    }
  }
}
export function scenery(scene, town, player, state) {
  const road = player.z > 25 && branch(town, player);
  const active = road && !road.water;
  const effects =
    active ||
    state.tracks ||
    state.dawn > 0.04 ||
    state.rain > 0.14 ||
    state.fog > 0.041 ||
    state.dusk > 0.48;
  if (!effects && !town.washActive) return;
  const fx = (town.wash ??= ink(scene, 284, 'landscape'));
  fx.begin(player);
  if (active) hills(fx, road, local(road, player)[0], state.time ?? 0, state);
  const moving = weatherInk(fx, town, player, state, road);
  town.washActive = !!effects;
  return fx.end(moving || active);
}
