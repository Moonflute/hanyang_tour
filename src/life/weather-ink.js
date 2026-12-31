import { sin, cos } from '../geometry.js';
import { river, shelter } from '../places.js';
import { world, bend, level, middle, branch, advance, handoff } from '../world/connections.js';
import { frac } from '../history/ink.js';
import { gust } from './country.js';

const winter = (town, state, way) =>
  state.season === 'winter' || (state.season === 'local' && (way?.kind === 'snow' || (town.snow && !way)));

// The last dozen paces belong to the traveller, not to the loaded scene.
// A teleport or a change of season starts a fresh trail. Keep footprints
// through a real pass by applying the same rotation as the player.
export function stepMarks(town, p, state) {
  const way = p.z > 25 && branch(town, p);
  if (!winter(town, state, way) || state.rain > 0.28 || shelter(p, town.roofShade) > 0.48) {
    state.tracks = null;
    return;
  }
  const id = town.stop.id;
  let trace = state.tracks;
  if (!trace || trace.id !== id || Math.hypot(trace.x - p.x, trace.z - p.z) > 1.63) {
    state.tracks = { id, x: p.x, z: p.z, left: 1, points: [] };
    return;
  }
  const x = p.x - trace.x,
    z = p.z - trace.z,
    dist = Math.hypot(x, z);
  if (dist < 0.527) return;
  const yaw = Math.atan2(x, -z),
    l = 0.108 * trace.left;
  const mark = { x: trace.x + l * cos(yaw), z: trace.z + l * sin(yaw), yaw: yaw + 0.12 * trace.left };
  const h = town.elevation(mark);
  if (h > -0.07 && (!town.water || mark.z <= town.water[0] || mark.z >= town.water[1])) {
    if (trace.points.length >= 14) trace.points.shift();
    trace.points.push(mark);
  }
  trace.x = p.x;
  trace.z = p.z;
  trace.left = -trace.left;
}
export function crossMarks(state, edge, opposite, town) {
  const trace = state.tracks;
  if (!trace) return;
  if (edge.water || opposite.to !== trace.id || advance(edge, trace) < 69) {
    state.tracks = null;
    return;
  }
  const center = handoff(edge, { x: trace.x, z: trace.z, yaw: 0 }).p;
  trace.x = center.x;
  trace.z = center.z;
  trace.id = town.stop.id;
  trace.points = trace.points.map((p) => handoff(edge, p).p);
}

function prints(fx, town, trace) {
  for (const [i, foot] of trace.points.entries()) {
    const a = foot.yaw,
      x = foot.x,
      z = foot.z,
      dx = sin(a),
      dz = -cos(a);
    const y = town.elevation(foot) + 0.047;
    const y0 = town.elevation({ x: x - dx * 0.15, z: z - dz * 0.15 }) + 0.047;
    const y1 = town.elevation({ x: x + dx * 0.17, z: z + dz * 0.17 }) + 0.047;
    const k = 0.38 + 0.53 * (1 - (trace.points.length - i) / 15);
    // Narrow at the instep and taper the toe. A thin pale stroke along
    // just one edge catches the light on displaced snow.
    const h0 = (y0 - y) / 0.15,
      h1 = (y1 - y) / 0.17;
    fx.ground(
      x - dx * 0.169,
      y + 0.169 * h0,
      z - dz * 0.169,
      x - dx * 0.012,
      y + 0.012 * h0,
      z - dz * 0.012,
      0.068,
      0.067,
      0x494846,
      k
    );
    fx.ground(
      x - dx * 0.096,
      y + 0.096 * h0,
      z - dz * 0.096,
      x + dx * 0.165,
      y1,
      z + dz * 0.165,
      0.068,
      0.101,
      0x4a4843,
      k
    );
    fx.ground(
      x - dx * 0.019,
      y,
      z - dz * 0.019,
      x + dx * 0.16,
      y1,
      z + dz * 0.16,
      0.081,
      0.053,
      0x45474c,
      k * 0.73
    );
    fx.ground(
      x + dx * 0.012 + dz * 0.044,
      y + 0.012 * h1,
      z + dz * 0.012 - dx * 0.044,
      x + dx * 0.106 + dz * 0.036,
      y + 0.106 * h1,
      z + dz * 0.106 - dx * 0.036,
      0.024,
      0.018,
      0xfffaeb,
      k
    );
  }
}

function riverFog(fx, town, p, state, t, amount) {
  let painted = false;
  const bank = (x, z, w, d, seed, stream = false) => {
    if (Math.abs(z - p.z) > d + 24 || (!stream && Math.abs(x - p.x) > w + 24)) return;
    const pale = state.night > 0.4 ? 0x8899a3 : state.dawn > 0.4 ? 0xf9ecd6 : 0xe5e6db;
    // Anchor the mist to the riverbank so a new column only enters
    // beyond the feathered edge, including when walking backwards.
    const j0 = stream ? Math.round(p.x / 2.72) : 0;
    const begin = stream ? j0 - 10 : -6,
      end = stream ? j0 + 10 : 6;
    for (let j = begin; j <= end; j++) {
      const n = j * 2.4 + seed,
        f = sin(n + t * 0.069);
      const u = x + j * (w / 7) + 1.47 * f,
        v = z + d * 0.84 * cos(n * 1.42 + t * 0.054);
      const distance = Math.hypot(u - p.x, v - p.z);
      if (distance >= 24 || (stream && u > (town.shoreX ?? 120))) continue;
      const h = river.level + 0.651 + 0.47 * sin(t * 0.204 + n);
      const blend = Math.min(1, (24 - distance) * 0.17);
      fx.mist(
        u,
        h,
        v,
        3.52 + 0.72 * cos(n),
        0.656 + 0.27 * cos(t * 0.33 + n),
        pale,
        amount * (0.62 + 0.145 * f) * blend
      );
      painted = true;
    }
  };
  if (town.water && p.x < (town.shoreX ?? 120) + 5) {
    const z = (town.water[0] + town.water[1]) * 0.5;
    bank(0, z, 19.04, Math.min(14, town.water[1] - z), 4, true);
  }
  for (const b of town.pools ?? []) {
    if (!fx.near((b[0] + b[2]) * 0.5, (b[1] + b[3]) * 0.5, 34)) continue;
    bank((b[0] + b[2]) * 0.5, (b[1] + b[3]) * 0.5, (b[2] - b[0]) * 0.47, (b[3] - b[1]) * 0.47, 1);
  }
  return painted;
}

function rainAtEaves(fx, town, p, t, power) {
  let shown = 0;
  for (let i = 0; i < (town.eaves?.length ?? 0); i++) {
    const [x, y, z] = town.eaves[i];
    if ((x - p.x) ** 2 + (z - p.z) ** 2 > 206) continue;
    if ((x - p.x) * sin(p.yaw) - (z - p.z) * cos(p.yaw) < -1) continue;
    const ground = town.elevation({ x, z }) + 0.048,
      h = y - ground - 0.11;
    if (h < 0.71) continue;
    if (++shown > 9) break;
    const direction = sin(i * 123.55),
      cross = cos(i * 123.55);
    for (let j = 0; j < 5; j++) {
      const k = frac(t * (1.47 + 0.06 * sin(i)) + 0.073 * j + 0.227 * i);
      const u = x + (j - 2) * 0.084 * direction + 0.179 * k,
        v = z + (j - 2) * 0.084 * cross;
      const height = y - 0.103 - k * k * h;
      const w = power * (0.021 - 0.0024 * j);
      fx.stroke(
        u,
        height,
        v,
        u - 0.029 * k,
        height + 0.031 + 0.27 * k,
        v,
        w,
        j < 2 ? 0xf3eddb : 0xc8d1d3,
        0.004
      );
      if (k < 0.181) {
        const x0 = u + 0.166;
        for (const side of [-1, 1]) {
          const tip = ground + k * (2.54 - 13.4 * k);
          fx.stroke(
            x0 + side * k * 0.69,
            tip,
            v,
            x0 + side * k * 0.82,
            tip + 0.035,
            v + 0.012,
            0.019 * power,
            0xd4dfda
          );
        }
      }
    }
  }
  return shown > 0;
}
function current(fx, e, t, state) {
  if (state.season === 'winter') return;
  const ripened = !(state.season === 'spring' || state.season === 'summer');
  for (const d of [-1, 1]) {
    for (let j = 0; j < 29; j++) {
      const u = middle - 13.51 + j * 0.967;
      const v = bend(e, u) + d * (5.16 + 1.08 * frac(j * 0.618));
      const y = level(e, u) + 0.194;
      const wind = (1 + 0.5 * state.rain) * gust(u, v, t) * 0.24;
      const a = world(e, u, v),
        b = world(e, u + wind, v + 0.48 * wind);
      const h = y + (ripened ? 1.076 : 0.873) + 0.117 * cos(j);
      fx.stroke(a.x, y, a.z, b.x, h, b.z, 0.035, 0x736832, 0.019);
      const tip = world(e, u + wind + 0.24 * d, v + 0.48 * wind);
      fx.stroke(b.x, h, b.z, tip.x, h - 0.22, tip.z, 0.099, ripened ? 0xecc674 : 0x7b9636, 0.041);
    }
  }
}

// The colour of the scene changes with time. Flattened ink shadows follow
// the azimuth of the painted sun. Stop them at the water's edge.
function evening(fx, town, p, amount) {
  let left = 24;
  const cast = (x, z, h, r) => {
    if (!fx.near(x, z, 14) || !left) return;
    left--;
    const dx = -0.689 * h,
      dz = 0.725 * h;
    const low = town.elevation({ x, z }) + 0.029;
    const high = town.elevation({ x: x + dx, z: z + dz }) + 0.035;
    if (Math.abs(high - low) > 0.39) return;
    if (town.water && Math.min(z, z + dz) < town.water[1] && Math.max(z, z + dz) > town.water[0]) return;
    const c = 0x533939;
    fx.ground(x - dx * 0.13, low, z - dz * 0.13, x + dx, high, z + dz, r * 1.04, r * 1.37, c, amount * 0.52);
    fx.ground(
      x - dx * 0.04,
      low,
      z - dz * 0.04,
      x + dx * 0.64,
      high,
      z + dz * 0.64,
      r * 0.45,
      r * 0.82,
      c,
      amount * 0.47
    );
  };
  for (const f of town.figures ?? []) {
    if (f.actor.night || !f.mesh.visible) continue;
    const { x, z } = f.mesh.position;
    cast(x, z, 3.87 * f.mesh.scale.y, 0.484);
  }
  for (const [x, z, h] of town.trees ?? []) cast(x, z, Math.min(7.2, h * 1.65), 1.13);
}
export function weatherInk(fx, town, p, state, road) {
  const t = state.time ?? 0;
  const wet = state.rain ?? 0;
  const fog = Math.min(1, (state.dawn ?? 0) * 0.73 + (state.fog ?? 0) * 0.68);
  const dusk = (state.dusk ?? 0) * (1 - wet) * (1 - (state.night ?? 0));
  let moving = false;
  if (winter(town, state, road) && wet < 0.28 && state.tracks?.id === town.stop.id)
    prints(fx, town, state.tracks);
  else if (state.tracks) state.tracks = null;
  if (road?.kind === 'grain' && advance(road, p) > 38) current(fx, road, t, state);
  if (fog > 0.041) {
    moving = riverFog(fx, town, p, state, t, fog);
  }
  if (wet > 0.14 && !road) moving = rainAtEaves(fx, town, p, t, wet) || moving;
  if (dusk > 0.48 && !road) evening(fx, town, p, dusk);
  return moving;
}
