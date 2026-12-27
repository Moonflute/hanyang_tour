import { InkBatch, cos, sin, TAU } from '../geometry.js';
import { clearSegment } from '../routes.js';
import { clearAt } from '../world/workshop.js';

// All portable scenery uses the same ink, depth and disposal path as the street.
export function prop(scene, b, draw, shadow = false) {
  const m = scene.add(b, shadow);
  m.geometry.computeBoundingBox();
  if (draw) m.userData.living = draw;
  return m;
}

export function oval(b, x, y, z, w, h, d, ink, n = 7) {
  const ring = (i, j) => {
    const a = (TAU * i) / n,
      t = (j - 2) * 0.785398;
    return [x + w * sin(a) * cos(t), y + h * sin(t), z + d * cos(a) * cos(t)];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const a = ring(i, j),
        c = ring(i + 1, j + 1);
      if (j > 0) b.tri(a, ring(i + 1, j), c, ink);
      if (j < 3) b.tri(a, c, ring(i, j + 1), ink);
    }
}
const dark = '382d27',
  bone = 'fce9c3',
  sides = [-1, 1];
function animal(kind) {
  const b = new InkBatch(),
    parts = [];
  const cow = kind === 'ox',
    bird = kind === 'hen' || kind === 'sparrow',
    cat = kind === 'cat';
  const coat = { dog: 'dbb986', cat: '544842', ox: 'a25630', hen: '903d20', sparrow: 'a07655' }[kind];
  const size = cow ? 1.96 : bird ? (kind === 'hen' ? 0.69 : 0.34) : cat ? 0.73 : 1;
  function part(h, z, rate, make) {
    const first = b.count;
    make();
    parts.push([first * 3, b.count * 3, h, z, rate]);
  }
  const E = (...a) => oval(b, ...a);
  const stick = (a, c, r, k, end = r) => b.stick(a, c, r, k, end, 5);
  if (bird) {
    E(0, 0.29, 0, 0.145, 0.154, 0.197, coat);
    for (const q of sides) {
      E(q * 0.108, 0.294, -0.014, 0.053, 0.1, 0.148, '6e4632', 5);
      for (let i = 0; i < 3; i++)
        stick(
          [q * 0.046, 0.327, -0.08],
          [q * 0.07, 0.45 + i * 0.061, -0.29],
          0.051,
          i % 2 ? dark : '394746',
          0.006
        );
      part(0.22, 0, q, () => {
        stick([q * 0.048, 0.22, 0], [q * 0.051, 0.025, 0.01], 0.014, 'a26e34');
        stick([q * 0.051, 0.025, 0.01], [q * 0.058, 0.018, 0.092], 0.011, 'ae7838', 0.003);
      });
    }
    part(0.287, 0.12, 0, () => {
      stick([0, 0.283, 0.11], [0, 0.48, 0.184], 0.094, coat, 0.063);
      E(0, 0.481, 0.192, 0.077, 0.085, 0.084, coat);
      stick([0, 0.467, 0.24], [0, 0.46, 0.342], 0.037, 'd38d31', 0.005);
      if (kind === 'hen')
        for (let i = 0; i < 3; i++) E(0, 0.553, 0.156 + i * 0.037, 0.021, 0.045, 0.032, 'c23316', 4);
      for (const q of sides) E(q * 0.073, 0.493, 0.219, 0.013, 0.015, 0.013, dark, 4);
    });
  } else {
    const h = cow ? 0.495 : 0.337,
      r = cow ? 0.205 : 0.126,
      len = cow ? 0.421 : 0.307;
    E(0, h, 0, r, r * 1.1, len, coat, 9);
    if (cat) for (let j = 0; j < 3; j++) E(0, h + 0.047, j * 0.096 - 0.14, r * 0.97, 0.105, 0.033, dark);
    for (const q of sides)
      for (const d of sides) {
        const x = r * 0.62 * q,
          z = d * len * 0.62;
        part(h, z, q * d, () => {
          stick([x, h, z], [x, h * 0.41, z - d * 0.038], r * 0.41, coat, r * 0.207);
          stick([x, h * 0.44, z - d * 0.038], [x, 0.036, z], r * 0.222, coat, r * 0.148);
          E(x, 0.032, z + 0.017, r * 0.211, 0.032, r * 0.315, cow ? dark : bone, 5);
        });
      }
    part(h, len * 0.55, 0, () => {
      stick([0, h, len * 0.55], [0, h + 0.141, len], r * 0.85, coat, r * 0.655);
      const y = h + 0.161,
        z = len + 0.048;
      E(0, y, z, 0.134, 0.143, 0.136, coat);
      E(0, y - 0.05, z + 0.097, 0.097, 0.072, cat ? 0.055 : 0.113, cow ? '593935' : bone);
      E(0, y - 0.025, z + (cat ? 0.152 : 0.196), 0.041, 0.03, 0.031, dark, 5);
      for (const q of sides) {
        stick(
          [q * 0.072, y + 0.051, z],
          [q * (cow ? 0.208 : 0.11), y + (cow ? 0.047 : 0.202), z - 0.024],
          0.069,
          coat,
          0.005
        );
        E(q * 0.072, y + 0.031, z + 0.106, 0.017, 0.021, 0.014, '291e19', 5);
        if (cow) {
          stick([q * 0.081, y + 0.103, z - 0.024], [q * 0.157, y + 0.198, z - 0.065], 0.039, bone, 0.011);
          stick([q * 0.157, y + 0.198, z - 0.065], [q * 0.14, y + 0.226, z - 0.082], 0.012, bone, 0.002);
        }
        if (cat)
          for (let i = 0; i < 3; i++)
            stick(
              [q * 0.03, y - 0.042, z + 0.135],
              [q * 0.185, y - 0.085 + 0.04 * i, z + 0.15],
              0.003,
              bone,
              0.001
            );
      }
      if (cow || kind === 'dog') {
        stick([0, h + 0.067, len * 0.78], [0, h + 0.102, len * 0.927], r * 0.83, cow ? '623c28' : 'a73926');
        E(0, h - 0.028, len + 0.014, 0.03, 0.051, 0.032, 'c39843');
      }
    });
    part(h, -len * 0.8, 3, () => {
      const up = cow ? -0.36 : cat ? 0.32 : 0.14;
      stick([0, h, -len * 0.79], [0, h + up, -len - 0.128], cow ? 0.018 : 0.041, coat, 0.025);
      stick(
        [0, h + up, -len - 0.128],
        [0, h + up + (cow ? -0.094 : 0.06), -len + (cow ? -0.139 : cat ? -0.23 : 0.023)],
        0.034,
        cow ? dark : bone,
        0.012
      );
    });
  }
  return { b, parts, size };
}
function lane(town, seed, length, angle, width) {
  for (let j = 0; j < 16; j++) {
    const a = angle + j * 2.4,
      r = j === 0 ? 0 : 0.6 + j * 0.22;
    const x = seed.x + r * cos(a),
      z = seed.z + r * sin(a);
    const v = angle + (j % 4) * 0.79;
    const to = { x: x + length * sin(v), z: z + length * cos(v) };
    if (
      clearAt(town, x, z, width) &&
      clearSegment({ x, z }, to, town.blocks, width) &&
      Math.abs(town.elevation({ x, z }) - town.elevation(to)) < 0.28 &&
      !town.figures.some((f) => Math.hypot(x - f.actor.x, z - f.actor.z) < 0.58)
    )
      return { x, z, yaw: v, length };
  }
}
function pet(scene, town, kind, path, phase) {
  const { b, parts, size } = animal(kind);
  const { x, z, yaw, length } = path;
  const period = kind === 'ox' ? 7 : kind === 'sparrow' ? 2.87 : 4.8;
  let last = -1,
    base,
    heading = yaw,
    progress = 0,
    clock = phase;
  const m = prop(scene, b, (o, eye, state) => {
    if (
      (eye.x - x) ** 2 + (eye.z - z) ** 2 > 26 ** 2 ||
      (state.night > 0.72 && kind !== 'cat' && kind !== 'dog')
    ) {
      o.visible = false;
      return;
    }
    o.visible = true;
    const t = state.peopleTime,
      delta = t - last;
    if (last >= 0 && delta < ((eye.x - x) ** 2 + (eye.z - z) ** 2 < 64 ? 0.046 : 0.133)) return;
    clock += last < 0 ? 0 : Math.min(0.31, delta);
    last = t;
    const u = (clock % (period * 2)) / period,
      back = u >= 1,
      v = u % 1;
    const k = Math.max(0, Math.min(1, (v - 0.67) / 0.22));
    heading = yaw + (+back + k * k * (3 - 2 * k)) * Math.PI;
    const at = Math.min(1, v / 0.65);
    progress = (back ? 1 - at : at) * length;
    o.position.x = x + sin(yaw) * progress;
    o.position.z = z + cos(yaw) * progress;
    o.position.y = town.elevation(o.position) + 0.008;
    o.rotation.y = heading;
    const attr = o.geometry.attributes.position,
      arr = attr.array;
    for (const [start, end, h, d, rate] of parts) {
      const angle =
        rate === 3
          ? 0.37 * sin(5 * clock)
          : rate === 0
            ? 0.116 * sin(3 * clock) + 0.67 * k ** 2
            : rate * (at < 1 ? 0.35 * sin((progress * 12) / size) : 0);
      const s = sin(angle),
        c = cos(angle);
      for (let i = start; i < end; i += 3) {
        const a = base[i + 1] - h,
          b = base[i + 2] - d;
        arr[i + 1] = h + a * c - b * s;
        arr[i + 2] = d + a * s + b * c;
      }
    }
    attr.needsUpdate = true;
  });
  base = m.geometry.attributes.position.array.slice();
  m.userData.species = kind;
  m.scale.setScalar(size);
  const shadow = new InkBatch();
  shadow.flat(0, 0, 0, 0.61 * size, 0.92 * size, '523c2a', 'shade', 0.56);
  prop(
    scene,
    shadow,
    (o) => {
      o.visible = m.visible;
      o.position.copy(m.position);
      o.position.y += 0.013;
      o.rotation.y = heading;
    },
    true
  );
}
export function neighbours(scene, town) {
  if (town.fauna) return;
  const { start, stop } = town;
  const kinds = stop.year < 0 ? ['dog', 'hen', 'sparrow'] : ['cat', 'dog', 'ox', 'hen', 'sparrow'];
  const paths = [];
  for (const [i, kind] of kinds.entries()) {
    const d = [4.2, 9.8, 16, 7, 3.5][i],
      side = [-2.86, 3.27, -4.98, 5.61, 2.19][i];
    const seed = {
      x: start.x + d * sin(start.yaw) + side * cos(start.yaw),
      z: start.z - d * cos(start.yaw) + side * sin(start.yaw)
    };
    const path = lane(
      town,
      seed,
      kind === 'ox' ? 3.24 : kind === 'sparrow' ? 0.76 : 1.81,
      start.yaw + 0.81 * i,
      kind === 'ox' ? 0.78 : 0.267
    );
    if (path) {
      pet(scene, town, kind, path, i * 0.81);
      paths.push({ kind, ...path });
    }
  }
  town.fauna = paths;
}
