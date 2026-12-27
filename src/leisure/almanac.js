import { rects, random } from '../art.js';
import { InkBatch, sin, cos } from '../geometry.js';
import { prop } from './living.js';

export const seasons = { local: '고을빛', spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const colours = {
  spring: [
    [236, 161, 165],
    [88, 128, 68]
  ],
  summer: [
    [63, 122, 73],
    [47, 91, 66]
  ],
  autumn: [
    [194, 65, 27],
    [91, 94, 56]
  ],
  winter: [
    [218, 211, 194],
    [155, 165, 154]
  ]
};
const inside = (r, u, v) =>
  u >= r[0] - 0.00001 && v >= r[1] - 0.00001 && u <= r[0] + r[2] + 0.00001 && v <= r[1] + r[3] + 0.00001;
const memories = new WeakMap();
// Cache only the affected original colours, once per geometry. Atlas UV ranges
// are identical after transferring a village from the scenery worker.
function patches(g) {
  let info = memories.get(g);
  if (info) return info;
  const { uv, tint, position } = g.attributes;
  const colors = tint.array,
    coords = uv.array,
    points = position.array;
  const packed = [],
    indices = [];
  for (let j = 0; j < uv.count; j++) {
    const u = coords[j * 2],
      v = coords[j * 2 + 1];
    if (u > 1 || v > 0.51) continue;
    const h = points[j * 3 + 1];
    const tag = inside(rects.maple, u, v)
      ? 1
      : inside(rects.pine, u, v)
        ? 2
        : h > 1.9 && inside(rects.roof, u, v)
          ? 3
          : h < 0.26 && inside(rects.earth, u, v)
            ? 4
            : 0;
    if (!tag) continue;
    indices.push(j);
    packed.push(tag, colors[j * 4], colors[j * 4 + 1], colors[j * 4 + 2]);
  }
  info = { indices: new Uint32Array(indices), packed: new Uint8Array(packed) };
  memories.set(g, info);
  return info;
}
export function seasonInk(scene, season) {
  const world = scene.scene;
  if (!season || world.userData.season === season) return;
  const first = !world.userData.season;
  world.userData.season = season;
  if (first && season === 'local') return;
  const winter = season === 'winter';
  for (const m of world.children) {
    if (m.material !== scene.ink || m.userData.living || m.userData.actor != null) continue;
    const g = m.geometry,
      attr = g.attributes.tint;
    const { packed, indices } = patches(g);
    if (!indices.length) continue;
    const dest = attr.array;
    for (let i = 0; i < indices.length; i++) {
      const j = indices[i],
        tag = packed[i * 4];
      const col = tag <= 2 ? colours[season]?.[tag - 1] : winter ? [255, 255, 252] : null;
      const amount = tag === 1 ? 0.88 : tag === 2 ? 0.68 : tag === 3 ? 0.94 : 0.92;
      const shade = tag <= 2 ? 0.79 + (0.27 * (((j >> 2) * 17) % 53)) / 52 : 1;
      for (let k = 0; k < 3; k++) {
        const base = packed[4 * i + 1 + k];
        dest[j * 4 + k] = col ? Math.min(255, base * (1 - amount) + col[k] * amount * shade) : base;
      }
    }
    attr.needsUpdate = true;
  }
  if (scene.paper) {
    scene.paper.base = null;
    if (scene.paper.fast) {
      scene.paper.fast.valid = false;
      scene.paper.fast.queue?.cancel();
    }
  }
}
export function boughs(scene, town) {
  if (town.boughs || !town.trees.length) return;
  town.boughs = true;
  const rng = random(town.stop.number + 123);
  const trees = town.trees.filter((t) => t[3] || t[5] === 'willow' || t[5] === 'bamboo');
  for (const [x, z, h, leaf, lean, kind] of trees
    .sort(
      (a, b) =>
        Math.hypot(a[0] - town.start.x, a[1] - town.start.z) -
        Math.hypot(b[0] - town.start.x, b[1] - town.start.z)
    )
    .slice(0, 8)) {
    const flowers = kind !== 'willow' && kind !== 'bamboo';
    const b = new InkBatch();
    for (let i = 0; i < 13; i++) {
      const a = 2.4 * i,
        dx = sin(a) * h * (0.09 + rng() * 0.12),
        dz = cos(a) * h * 0.168;
      const y = h * (0.56 + rng() * 0.4);
      if (flowers) {
        for (let j = 0; j < 6; j++) {
          const u = dx + 0.2 * (rng() - 0.5),
            v = dz + 0.24 * (rng() - 0.5),
            alt = y + rng() * 0.25;
          const p = h * (0.012 + rng() * 0.011);
          b.quad(
            [u - p, alt, v],
            [u + p, alt - 0.024, v - p * 0.6],
            [u + p * 0.78, alt + p, v + p],
            [u - p * 0.86, alt + p * 1.55, v],
            i % 3 ? 'ffefdf' : 'bc4957',
            'disc'
          );
        }
      } else {
        const l = kind === 'bamboo' ? 0.28 * h : 0.4 * h;
        b.stick([0, 0.88 * h, 0], [dx, y, dz], 0.016, '54452c', 0.006, 3);
        b.stick([dx, y, dz], [dx * 1.2, y - l, dz], 0.012, '4d5c3a', 0.003, 3);
        for (let j = 0; j < 8; j++) {
          const u = dx * (1 + j * 0.025),
            alt = y - (l * j) / 8,
            d = j % 2 ? 1 : -1;
          b.tri(
            [u, alt, dz],
            [u + 0.062 * d, alt - 0.14, dz + 0.046],
            [u + 0.176 * d, alt - 0.31, dz - 0.01],
            j % 3 ? '546336' : '7c8344'
          );
        }
      }
    }
    const m = prop(scene, b, (o, eye, state) => {
      o.visible = (!flowers || state.season === 'spring') && (eye.x - x) ** 2 + (eye.z - z) ** 2 < 580;
      if (o.visible) o.rotation.z = 0.017 * sin(x + state.time * 1.64) + 0.012 * cos(z + state.time * 2.81);
    });
    m.position.set(x + (lean || 0) * h * 0.6, town.elevation({ x, z }), z);
  }
}

// Sample eaves and shutters from actual model coordinates for the ink overlay.
export function homesteads(town, scene) {
  if (town.eaves || town.indoor) return;
  const eaves = [],
    screens = [];
  town.eaves = eaves;
  town.screens = screens;
  for (const m of scene.scene.children) {
    if (m.material !== scene.ink || m.userData.actor != null || m.userData.living) continue;
    const { position: p, uv } = m.geometry.attributes;
    if (p.count < 100) continue;
    const tex = uv.array,
      xyz = p.array;
    for (let i = 0; i < p.count - 3; i++) {
      const j = i * 3,
        u = tex[2 * i],
        v = tex[2 * i + 1],
        y = xyz[j + 1];
      if (y < 0.7 || y > 8 || u > 0.385 || v > 0.51) continue;
      const x = xyz[j],
        z = xyz[j + 2];
      if (y > 2.32 && v < 0.26 && inside(rects.roof, u, v) && v > 0.243 && eaves.length < 140) {
        if (!eaves.some((a) => (x - a[0]) ** 2 + (z - a[2]) ** 2 < 11)) eaves.push([x, y, z]);
      } else if (
        inside(rects.screen, u, v) &&
        screens.length < 120 &&
        Math.abs(u - rects.screen[0]) < 0.001
      ) {
        const w = Math.hypot(xyz[j + 3] - x, xyz[j + 5] - z),
          h = Math.abs(y - xyz[j + 7]);
        if (
          h > 0.71 &&
          w > 0.44 &&
          w < 2.5 &&
          h < 3 &&
          inside(rects.screen, tex[2 * i + 4], tex[2 * i + 5])
        ) {
          screens.push([(x + xyz[j + 6]) * 0.5, (y + xyz[j + 7]) * 0.5, (z + xyz[j + 8]) * 0.5, w, h]);
          i += 3;
        }
      }
    }
  }
}
export function inkWeather(ctx, town, eye, project, state, t, scale) {
  if (town.indoor) {
    if (state.rain > 0.05 && town.indoor !== 'shrine' && town.indoor !== 'royal') {
      ctx.fillStyle = state.night > 0.52 ? '#c3d5db' : '#526577';
      for (let i = 0; i < 96; i++) {
        const u = (i * 0.7123 + t * (i % 4 ? 0.95 : 1.83)) % 1,
          x = 2.13 * sin(81.3 * i);
        const p = project(x, 2.89 - 3.21 * u * u, -4.18 - (i % 3) * 0.24);
        if (!p) continue;
        ctx.globalAlpha = state.rain * (0.35 + 0.2 * u);
        ctx.fillRect(0, 0, scale * 1.54, p * (0.066 + u * 0.162));
      }
    }
    if (town.indoor === 'inn' || town.indoor === 'porch') {
      for (let i = 0; i < 12; i++) {
        const v = (t * 0.59 + i / 12) % 1;
        const p = project(0.06 * sin(i + v * 6), 0.575 + v * 0.58, 0.21);
        if (!p) continue;
        ctx.globalAlpha = 0.134 * (1 - v);
        ctx.fillStyle = '#fff9ec';
        ctx.beginPath();
        ctx.ellipse(0, 0, p * (0.024 + v * 0.073), p * 0.082, 0, 0, 6.29);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    return;
  }
  const fog = state.fog * 0.56 + state.dawn * 0.56;
  if (fog > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const w = ctx.canvas.width,
      h = ctx.canvas.height;
    for (let j = 0; j < 4; j++) {
      const x = (0.5 + 0.43 * sin(t * 0.19 + j * 2)) * w,
        y = (0.46 + j * 0.045) * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.18);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.51);
      g.addColorStop(0, '#eae7dc');
      g.addColorStop(1, '#eae7dc00');
      ctx.fillStyle = g;
      ctx.globalAlpha = fog * 0.56;
      ctx.fillRect(-w, -w, w * 2, w * 2);
      ctx.restore();
    }
  }
  for (const [i, [x, y, z]] of (town.eaves ?? []).entries()) {
    if ((x - eye.x) ** 2 + (z - eye.z) ** 2 > 375) continue;
    if (i % 5 === 0 && state.rain < 0.56 && y < 4.5) {
      const p = project(x, y + 1.84, z);
      if (!p) continue;
      for (let j = 0; j < 6; j++) {
        const v = (t * 0.157 + j / 6 + i * 0.17) % 1;
        const r = p * (0.14 + v * 0.62);
        ctx.fillStyle = state.night > 0.4 ? '#bcbfbd' : '#736a5e';
        ctx.globalAlpha = 0.097 * sin(v * Math.PI);
        ctx.beginPath();
        ctx.ellipse(p * (0.69 * v + 0.23 * sin(v * 8 + t)), p * (-v * 2.79), r, r * 0.81, 0, 0, 6.29);
        ctx.fill();
      }
    }
    if (state.rain > 0.1) {
      for (let j = 0; j < 4; j++) {
        const v = (t * 1.64 + i * 0.14 + j * 0.31) % 1;
        const p = project(x + 0.04 * j, y - 0.17 - v * v * y, z);
        if (!p) continue;
        ctx.globalAlpha = 0.5 * state.rain;
        ctx.fillStyle = '#e3e4dd';
        ctx.fillRect(0, 0, scale, Math.max(2, p * v * 0.17));
      }
    }
  }
  if (state.night > 0.27)
    for (const [i, [x, y, z, w, h]] of (town.screens ?? []).entries()) {
      if (i % 4 !== 0 || (eye.x - x) ** 2 + (eye.z - z) ** 2 > 169) continue;
      const p = project(x, y, z);
      if (!p) continue;
      const r = p * Math.min(w * 0.23, h * 0.19) * 0.61;
      ctx.translate(r * sin(0.73 * t + i), r * 0.29 * cos(0.85 * t + i));
      ctx.fillStyle = '#201a1b';
      ctx.globalAlpha = 0.49 * state.night;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.54, r * 0.62, r * 0.81, 0, 0, 6.29);
      ctx.ellipse(0, r * 1.16, r * 1.26, r * 1.08, 0.06, 0, 6.29);
      ctx.fill();
    }
  ctx.globalAlpha = 1;
}
