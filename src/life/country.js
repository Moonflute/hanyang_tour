import { random } from '../art.js';
import { InkBatch, cos, sin, TAU } from '../geometry.js';
import { leaves } from '../world/lettering.js';
import { prop, oval } from '../leisure/living.js';
import { lookout, clearAt } from '../world/workshop.js';

export const gust = (x, z, t) =>
  sin(1.71 * t - 0.57 * x + 0.36 * z) +
  0.43 * sin(3.31 * t - 0.49 * z + 0.19 * x) +
  0.19 * cos(4.08 * t - 0.2 * x);

// Anchor each swaying clump at its own root. The same local gust travels across
// adjacent meshes, with one transformation for many blades and seed heads.
function rooted(scene, b, x, y, z, kind, amount, range) {
  const m = prop(scene, b, (o, eye, state) => {
    o.visible = (eye.x - x) ** 2 + (eye.z - z) ** 2 < range * range;
    if (!o.visible) return;
    const time = state.time ?? 0;
    const wave = amount * gust(x, z, time) * (1 + state.rain * 0.54);
    o.rotation.z = wave;
    o.rotation.x = wave * 0.28;
    if (kind === 'rice') {
      const h = { spring: 0.34, summer: 0.83, winter: 0.21 }[state.season] ?? 1;
      o.scale.y = h;
      if (state.season !== o.userData.season) {
        o.userData.season = state.season;
        const attr = o.geometry.attributes.tint;
        const dye = { spring: [155, 175, 81], summer: [94, 146, 59], winter: [224, 219, 203] }[
          state.season
        ] ?? [221, 163, 54];
        for (let j = 0; j < attr.count; j++) {
          const light = 0.91 + 0.082 * sin(j * 0.75) + 0.12 * o.geometry.attributes.position.getY(j);
          attr.setXYZ(
            j,
            Math.min(1, (dye[0] * light) / 255),
            Math.min(1, (dye[1] * light) / 255),
            Math.min(1, (dye[2] * light) / 255)
          );
        }
        attr.needsUpdate = true;
      }
    }
  });
  m.userData.flora = kind;
  m.position.set(x, y, z);
  return m;
}
function frond(b, id, x, y, z, w, h, yaw, col) {
  const u = cos(yaw) * w * 0.5,
    v = sin(yaw) * w * 0.5;
  leaves(b, id, [x - u, y + h, z - v], [x + u, y + h, z + v], [x + u, y, z + v], [x - u, y, z - v], col);
}
function bamboo(scene, x, z, h, rng, base) {
  const b = new InkBatch();
  for (let i = 0; i < 4; i++) {
    const angle = i * 2.399;
    const dx = 0.49 * sin(angle),
      dz = 0.51 * cos(angle),
      y = h * (0.66 + 0.42 * rng());
    const pt = (t) => [dx * (1 + t), y * t, dz * (1 + t)];
    b.stick(pt(0), pt(1), 0.066, i % 2 ? '5c6849' : '83915a', 0.026, 6, 'timber');
    for (let j = 1; j <= 9; j++) {
      b.stick(pt(j * 0.1), pt(j * 0.1 + 0.007), 0.076 - 0.004 * j, '3f4f30', 0.077 - 0.004 * j, 5);
      if (j < 4) continue;
      const a = j * 2.53 + i * 1.35,
        r = 0.66 + rng() * 0.74;
      const tip = pt(j * 0.1);
      const u = tip[0] + r * cos(a),
        v = tip[2] + r * sin(a);
      b.stick(tip, [u, tip[1] + 0.56, v], 0.023, '47552f', 0.007, 3);
      frond(b, 0, u, tip[1] - 0.43, v, 2.48, 1.5, a, i % 2 ? '53613e' : '7b914d');
      frond(b, 5, u, tip[1] - 0.16, v, 1.74, 1.22, a + 1.51, j % 2 ? '6c7c3d' : '3e5743');
    }
  }
  rooted(scene, b, x, base, z, 'bamboo', 0.026, 27);
}
export function rice(scene, x, z, w, d, rng) {
  const bed = new InkBatch();
  bed.flat(0, 0.037, 0, w - 0.03, d - 0.04, '9daca0', 'paper');
  for (let i = 0; i < 60; i++)
    bed.flat((rng() - 0.5) * w, 0.041, (rng() - 0.5) * d, rng() * 0.63, 0.048, 'b2baac');
  for (const q of [-1, 1]) {
    bed.box(q * w * 0.5, 0.07, 0, 0.17, 0.13, d, '86764e', 'earth');
    bed.box(0, 0.07, q * d * 0.5, w, 0.13, 0.2, '776b46', 'earth');
  }
  const bank = prop(scene, bed, (o, eye) => {
    o.visible = Math.hypot(eye.x - x, eye.z - z) < 33;
  });
  bank.position.set(x, 0, z);
  const rows = Math.min(6, Math.ceil(d / 2.5));
  for (let i = 0; i < rows; i++) {
    const b = new InkBatch();
    for (let j = 0; j < Math.ceil(w / 0.83); j++)
      for (let l = 0; l < 3; l++) {
        const u = -w / 2 + 0.48 + 0.82 * j + 0.161 * rng(),
          v = ((l - 1) * d) / (rows * 3);
        for (let k = 0; k < 2; k++)
          frond(b, 3, u, -0.07, v, 1.46, 0.88 + 0.34 * rng(), k * 1.37 + 0.26 * rng(), 'c89637');
        const a = u - 0.24;
        b.tri([a, 0, v], [a + 0.16, 0.95, v + 0.1], [a + 0.062, 0, v + 0.046], 'c18f38');
      }
    rooted(scene, b, x, 0.042, z + d * ((i + 0.5) / rows - 0.5), 'rice', 0.078, 32);
  }
  const scare = new InkBatch();
  scare.stick([0, 0, 0], [0, 1.73, 0], 0.048, '513f2f');
  scare.stick([-0.71, 1.21, 0], [0.71, 1.27, 0], 0.038, '513f2f');
  scare.box(0, 1.03, 0, 0.47, 0.525, 0.132, '99846a', 'weave');
  for (const q of [-1, 1]) {
    scare.box(0.418 * q, 1.17, 0, 0.47, 0.243, 0.09, 'b3a68c', 'weave');
    scare.stick([0.36 * q, 1.39, 0], [0.59 * q, 0.82, 0.16], 0.04, 'b35b3b', 0.01);
  }
  oval(scare, 0, 1.483, 0, 0.17, 0.164, 0.153, 'a5773e');
  scare.turn(
    0,
    1.55,
    0,
    [
      [0.41, 0],
      [0.38, 0.047],
      [0.045, 0.252],
      [0, 0.255]
    ],
    'b69153',
    'weave',
    9
  );
  rooted(scene, scare, x - Math.sign(x) * w * 0.22, 0, z + 0.15 * d, 'straw', 0.017, 38);
}
function beds(scene, town, z, rng) {
  let first;
  for (const x of [-12, -9.7, -7.1, 5.76, 8.12, 10.55, 13.12]) {
    if (town.crossings?.some(([a, c, b, d]) => x > a - 1.7 && x < b + 1.7 && z >= c - 1 && z <= d + 1))
      continue;
    const b = new InkBatch();
    for (let i = 0; i < 12; i++) {
      const dx = (rng() - 0.5) * 2.11,
        dz = (rng() - 0.5) * 1.3,
        h = 1.6 + rng() * 0.94;
      for (let j = 0; j < 2; j++)
        frond(b, 1, dx, 0, dz, 1.38, h, j * 1.63 + rng() * 0.3, i % 2 ? 'fff0d3' : 'ccb582');
      b.stick([dx, 0, dz], [dx + 0.11, h * 0.83, dz], 0.017, '956d35', 0.008, 3);
      b.stick([dx + 0.11, h * 0.83, dz], [dx + 0.26, h, dz], 0.038, 'e7ce97', 0.012, 3);
    }
    rooted(scene, b, x, -1.11, z - 0.782, 'reeds', 0.096, 25);
    const point = lookout(x + 1.24, z + 3.28, x, z - 0.81, -0.255);
    if (!first && clearAt(town, point.x, point.z, 0.52)) first = point;
  }
  return first;
}
function cascade(scene, x, y, z, rng) {
  const trail = new InkBatch();
  for (let j = 0; j < 125; j++) {
    const s = rng() * TAU,
      h = 0.184 + rng() * 0.326;
    const l = sin(s) * 1.2,
      r = 0.62 * cos(s);
    trail.tri([l, 0, r], [l + h, 0.2, r], [l + 0.071, 1 + rng(), r + 0.141], 'edf4e8');
  }
  const drops = prop(scene, trail, (o, eye, state) => {
    o.visible = Math.hypot(eye.x - x, eye.z - z) < 39;
    if (!o.visible) return;
    const a = o.geometry.attributes.position,
      t = state.time;
    if (Math.floor(t * 26) === o.userData.tick) return;
    o.userData.tick = Math.floor(t * 26);
    for (let j = 0; j < a.count / 3; j++) {
      const angle = j * 2.41,
        k = (t * (j % 2 ? 0.76 : 0.92) + j * 0.738) % 1;
      const u = sin(angle) * (1 + 2.3 * k),
        w = cos(angle) * (0.56 + 1.89 * k);
      const h = (3 + (j % 8) * 0.46) * k * (1 - k) - 0.27;
      a.setXYZ(j * 3, u, h, w);
      a.setXYZ(j * 3 + 1, u + 0.039, h + 0.02, w + 0.027);
      a.setXYZ(j * 3 + 2, u - 0.038, h + 0.117 * (1 - k), w + 0.023);
    }
    a.needsUpdate = true;
  });
  drops.userData.flora = 'spray';
  drops.position.set(x, -0.565, z + 3.01);
  drops.frustumCulled = false;
  for (let i = 0; i < 4; i++) {
    const b = new InkBatch();
    for (let j = 0; j < 34; j++) {
      const a = (rng() - 0.5) * 1.56,
        v = rng(),
        h = rng() * 1.46;
      b.tri(
        [a, v, 0],
        [a + 0.014 + rng() * 0.093, v, 0.041],
        [a - 0.04, v - h, 0.16],
        j % 3 ? 'faf6e9' : 'abcecd'
      );
    }
    const m = prop(scene, b, (o, eye, state) => {
      const t = ((state.time ?? 0) * 0.63 + i * 0.25) % 1,
        depth = t * t;
      o.visible = Math.hypot(eye.x - x, eye.z - z) < 39;
      o.position.set(x, y - 12.7 * depth - 0.46, z + 0.45 + 2.961 * depth + 0.62 * sin(3.14 * depth));
      o.scale.set(1 + 0.36 * t, 0.314 + t * 0.796, 1);
    });
    m.userData.flora = 'falls';
  }
}
function twigs(scene, town, rng) {
  const list = town.trees.filter((t) => t[2] > 3 && t[5] !== 'bamboo' && t[5] !== 'willow');
  for (const [x, z, h, crown, lean] of list
    .sort((a, b) => a[0] ** 2 + a[1] ** 2 - (b[0] ** 2 + b[1] ** 2))
    .slice(0, 6)) {
    const b = new InkBatch();
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4 + z,
        u = cos(a) * h * 0.174,
        v = sin(a) * h * 0.151,
        m = h * (0.13 + rng() * 0.112);
      b.stick([0, 0, 0], [u, m, v], 0.044, '4b4935', 0.012, 4);
      for (let k = 0; k < 3; k++)
        frond(
          b,
          crown ? 4 : 2,
          u * (1 + k * 0.17),
          m - 0.41 + k * 0.047,
          v * (1 + k * 0.115),
          1.42,
          0.986,
          a + 0.64 * k,
          crown ? 'ba8544' : '54654f'
        );
    }
    const branch = rooted(
      scene,
      b,
      x + (lean || 0) * h * 0.49,
      town.elevation({ x, z }) + 0.342 * h,
      z,
      'twig',
      0.057,
      19
    );
    const sway = branch.userData.living;
    branch.userData.living = (o, eye, state) => {
      sway(o, eye, state);
      if (!crown || !o.visible || o.userData.season === state.season) return;
      const a = o.geometry.attributes.tint;
      const c = { spring: [0.96, 0.72, 0.68], summer: [0.28, 0.47, 0.21], winter: [0.75, 0.74, 0.68] }[
        state.season
      ] ?? [0.81, 0.48, 0.21];
      for (let i = 0; i < a.count; i++) if (o.geometry.attributes.uv.getX(i) > 1.9) a.setXYZ(i, ...c);
      a.needsUpdate = true;
      o.userData.season = state.season;
    };
  }
}
export function countryside(scene, town) {
  if (town.scenic) return;
  const rng = random(8042 + town.stop.number);
  const places = (town.scenic = []);
  const id = town.stop.id;
  twigs(scene, town, rng);
  if(id==='hanyang'){
    places.push(
      ['물 위에 피는 등불', '달밤 · 다리 아래 일렁이는 불빛', lookout(4.2,-29,2,-39,-.303),'night'],
      ['물안개 속의 다리', '새벽 · 갈대밭에서 보는 개천', lookout(4.2,-29,-.48,-39,-.216),'dawn']
    );
  }
  if (id === 'damyang') {
    for (const d of [-1, 1])
      for (let i = 0; i < 6; i++)
        bamboo(scene, -37.11 + d * (2.31 + rng() * 0.76), 3.01 + 2.08 * i, 5.83 + rng() * 2.92, rng, 0);
    places.push(['대숲 사이로', '바람이 지나는 길', lookout(-37.05, 14.82, -36.9, 4, 0.158)]);
  }
  if (town.cascade) {
    cascade(scene, ...town.cascade, rng);
    places.push(['구룡폭포', '바위에 부서지는 물보라', town.trail.arrival]);
  }
  if (town.water && !town.coast && town.water[1] > -45) {
    const point = beds(scene, town, town.water[1], rng);
    if (point) places.push(['갈대 물결', '물가에서 잠시 쉬기', point]);
  }
  if (id === 'hwangju') {
    for (const q of [-1, 1]) rice(scene, q * 8.2, -6.96, 12.3, 17.96, rng);
    places.push(['들녘의 사계', '모가 자라 이삭이 패기까지', lookout(0, 1.85, 6, -7, -0.029)]);
  }
}
