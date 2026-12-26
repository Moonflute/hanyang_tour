// The waterway, three walkable bridges and streets on the northern bank.
import { tint, cos, sin, PI, TAU } from './geometry.js';
import { lantern, crock, roof, wall, house } from './architecture.js';
import { deck, river, bridges } from './places.js';
import { tree, grass, person } from './nature.js';

const granite = 'c6bcaa';
const slate = '655e55';
const teak = '856049';
const black = '3a352c';
const { abs, max, sqrt } = Math;

function post(batch, x, y, z, wood = false) {
  const col = wood ? '804835' : 'd0c7b7';
  const radius = wood ? 0.092 : 0.122;
  batch.box(x, y + 0.435, z, 2 * radius, 0.87, 2 * radius, col, wood ? 'timber' : 'paper');
  batch.box(x, y + 0.12, z, radius * 2.54, 0.225, radius * 2.54, tint(col, 0.82), 'paper');
  batch.box(x, y + 0.79, z, radius * 2.34, 0.087, radius * 2.34, tint(col, 0.84), 'paper');
  batch.turn(
    x,
    y + 0.84,
    z,
    [
      [radius * 1.27, 0],
      [radius * 1.31, 0.07],
      [radius * 1.02, 0.164],
      [radius * 0.62, 0.207],
      [radius * 0.23, 0.31]
    ],
    col,
    'paper',
    8
  );
}

function lampPost(scene, x, z, height = 2.81, side = 1, radius = 0.241, collision = true) {
  const { b: batch } = scene;
  batch.box(x, 0.229, z, 0.38, 0.46, 0.38, 'c6baa9', 'stone');
  batch.box(x, height / 2, z, 0.127, height, 0.127, teak, 'timber');
  batch.box(x + 0.248 * side, height - 0.15, z, 0.916, 0.092, 0.1, black, 'timber');
  batch.stick([x, height - 0.612, z], [x + 0.381 * side, height - 0.144, z], 0.05, black);
  lantern(batch, x + 0.56 * side, height - 0.814, z, radius);
  if (collision) {
    scene.block(x, z, 0.32, 0.32);
  }
  scene.shadow(x, z, 0.96, 0.87, 0.49);
}

function bridge(scene, span) {
  const { b: batch, block } = scene;
  const { half, span: length, kind } = span;
  const wood = kind === 'timber';
  const arch = kind === 'arch';
  const slabs = kind === 'slab';
  const segments = wood ? 36 : slabs ? 14 : 24;
  const height = (g) => deck(span, g);
  const lower = (g) => (arch ? -1.24 + 1.79 * sqrt(max(0, 1 - (g / 4.63) ** 2)) : height(g) - 0.24);
  const col = wood ? teak : granite;
  for (let g = 0; g < segments; g++) {
    const _ = ((2 * g) / segments - 1) * length;
    const m = ((2 * (g + 1)) / segments - 1) * length;
    const f = (y, v, b = 0) => [y, height(v) + b, v];
    const E = arch ? 4 : 1;
    for (let y = 0; y < E; y++) {
      const v = -half + (2 * half * y) / E;
      const b = v + (2 * half) / E;
      batch.quad(
        f(v, _),
        f(b, _),
        f(b, m),
        f(v, m),
        tint(col, 0.93 + 0.08 * cos(y * 6.2 + g * 1.7)),
        wood ? 'timber' : 'paper'
      );
      batch.stick(f(v, _, 0.002), f(b, _, 0.002), 0.012, slate, 0.009, 3);
      if (arch) {
        batch.stick(f(v, _, 0.002), f(v, m, 0.002), 0.009, '958a76', 0.012, 3);
      }
    }
    for (const y of [-1, 1]) {
      const v = half * y;
      batch.quad(
        f(v, _),
        f(v, m),
        [v, lower(m), m],
        [v, lower(_), _],
        tint(col, 0.77 + 0.06 * sin(g)),
        wood ? 'timber' : 'stone'
      );
      batch.stick(f(v, _, -0.05), f(v, m, -0.05), 0.121, wood ? black : granite, 0.121, 6);
      if (!slabs)
        for (const b of [0.32, 0.75]) {
          const A = wood ? 0.049 : 0.067;
          batch.stick(f(v * 0.944, _, b), f(v * 0.944, m, b), A, wood ? '814a33' : granite, A, 6);
        }
    }
    batch.quad(
      [-half, lower(_), _],
      [half, lower(_), _],
      [half, lower(m), m],
      [-half, lower(m), m],
      wood ? black : slate,
      'stone'
    );
  }
  for (const g of [-1, 1]) {
    if (arch) {
      const _ = (m, f) => [
        g * (half + 0.032),
        -1.24 + (1.79 + f) * sin((PI * m) / 26),
        (4.63 + f) * cos((PI * m) / 26)
      ];
      for (let m = 0; m < 26; m++) {
        batch.quad(
          _(m, 0.015),
          _(m + 0.984, 0.015),
          _(m + 0.984, 0.32),
          _(m, 0.32),
          tint(granite, 0.84 + 0.15 * cos(m * 4)),
          'paper'
        );
        batch.stick(_(m, 0.32), _(m + 1, 0.32), 0.017, slate, 0.018, 3);
      }
    }
    if (!slabs) {
      const _ = wood ? 6 : 8;
      for (let m = 0; m <= _; m++) {
        const f = length * ((m * 2) / _ - 1);
        post(batch, g * half * 0.944, height(f), f, wood);
      }
      block(g * half * 0.955, 0, 0.23, 2 * length + 0.18);
    }
    if (!arch)
      for (let _ = -1; _ <= 1; _++) {
        const m = g * half * 0.68;
        const f = _ * 3.66;
        batch.box(m, -0.825, f, wood ? 0.2 : 0.48, 1.9, wood ? 0.22 : 0.66, col, wood ? 'timber' : 'stone');
      }
    if (!slabs)
      for (let _ of [-1, 1])
        lampPost(scene, g * (half + 0.18), _ * (length + 0.16), arch ? 3.26 : 2.87, -g, 0.247);
  }
}

function willow(scene, x, z, height, side) {
  const { b: batch, rand, pick } = scene;
  const trunk = '463f33';
  const bend = [x - 0.41, height * 0.36, z + side * 0.18];
  const crown = [x + 0.16, height * 0.69, z + side * 0.59];
  batch.stick([x, 0, z], bend, 0.27, trunk, 0.194, 7, 'timber');
  batch.stick(bend, crown, 0.211, trunk, 0.12, 6, 'timber');
  const boughs=z < -62?8:12;
  const strands=z < -62?6:9;
  for (let d = 0; d < boughs; d++) {
    const u = (d * TAU) / boughs;
    const p = height * (0.25 + rand() * 0.285);
    const g = [x + p * 0.58 * sin(u), height * (0.59 + rand() * 0.33), z + p * 0.58 * cos(u) + side * 0.73];
    const _ = [x + p * sin(u), g[1] + height * 0.099, z + p * cos(u) + side * 0.841];
    batch.stick(d % 4 ? crown : bend, g, 0.103, trunk, 0.054, 5);
    batch.stick(g, _, 0.054, trunk, 0.02, 4);
    for (let m = 0; m < strands; m++) {
      const f = height * (0.15 + rand() * 0.45);
      const E = rand() * TAU;
      const y = _[0] + rand() * 1.26 - 0.63;
      const v = _[2] + rand() * 1.26 - 0.63;
      const b = pick(['646645', '808158', '3e4935', '777b4d', '4e573d']);
      let A = _;
      for (let R = 1; R <= 10; R++) {
        const D = R / 10;
        const S = y + 0.128 * sin(D * 4 + E) + D * 0.123;
        const M = _[1] - D * f;
        const P = v + D * 0.27;
        batch.quad(
          [A[0] - 0.009, A[1], A[2]],
          [A[0] + 0.009, A[1], A[2]],
          [S + 0.007, M, P],
          [S - 0.007, M, P],
          b
        );
        for (let I of [-1, 1]) {
          const O = I * (0.043 + rand() * 0.111);
          const X = 0.116 + rand() * 0.229;
          batch.tri(
            [S, M, P],
            [S + O * 0.52, M - 0.065, P + 0.037],
            [S + O, M - X, P + 0.06],
            tint(b, rand() * 0.43 + 0.85)
          );
        }
        A = [S, M, P];
      }
    }
  }
  scene.shadow(x, z, 6, 4, 0.32);
  scene.shadow(x, z, 1.46, 1.02, 0.62);
  scene.block(x, z, 0.49, 0.49);
}

function skiff(batch) {
  const point = (t, n, r) => [
    t * 2.54,
    river.level - 0.13 + 0.48 * r + 0.269 * t * t,
    n * (0.44 + 0.208 * r) * (1 - 0.67 * t * t)
  ];
  for (let t = 0; t < 12; t++) {
    const n = t / 6 - 1;
    const r = (t + 1) / 6 - 1;
    for (const s of [-1, 1]) {
      batch.quad(point(n, s, 1), point(r, s, 1), point(r, s, 0), point(n, s, 0), teak, 'boards');
      batch.stick(point(n, s, 1), point(r, s, 1), 0.047, black);
    }
    batch.quad(point(n, -1, 0.45), point(r, -1, 0.45), point(r, 1, 0.45), point(n, 1, 0.45), slate, 'boards');
  }
  for (let t of [-1, 1]) {
    batch.quad(point(t, -1, 1), point(t, 1, 1), point(t, 1, 0), point(t, -1, 0), teak, 'boards');
    batch.box(t * 1.5, river.level + 0.37, 0, 0.36, 0.067, 0.935, '9f8669', 'boards');
  }
  batch.stick([1.75, river.level + 0.61, 0.38], [-2.7, river.level + 0.04, -0.93], 0.047, '493e30');
  crock(batch, -0.72, river.level + 0.119, 0.163, 0.433, 0.223, '725441');
  crock(batch, -0.16, river.level + 0.1, 0.114, 0.58, 0.258, '4e4235');
  batch.stick([1.52, river.level + 0.36, -0.18], [1.52, river.level + 1.617, -0.18], 0.033, black);
  batch.stick([1.52, river.level + 1.57, -0.18], [1.95, river.level + 1.57, -0.18], 0.042, black);
  lantern(batch, 1.89, river.level + 0.89, -0.18, 0.187);
}

function bamboo(scene, x, z, height) {
  const { b: batch, rand, pick } = scene;
  for (let o = 0; o < 6; o++) {
    const l = x + rand() - 0.5;
    const c = z + rand() - 0.5;
    const h = rand() * 0.86 - 0.43;
    const d = rand() * 1.5 - 0.75;
    const u = pick(['6f7145', '424f38', '86834e', '475136']);
    const p = height * (0.56 + rand() * 0.59);
    const g = (_) => [l + _ * h, _ * p, c + _ * d];
    batch.stick(g(0), g(1), 0.058, u, 0.024, 5, 'timber');
    for (let _ = 1; _ < 10; _++) {
      const m = g(_ / 10);
      batch.stick(m, g(_ / 10 + 0.006), 0.061 - _ * 0.0029, '393c24', 0.055 - _ * 0.003, 3);
      if (_ < 3 || rand() < 0.33) continue;
      const f = rand() < 0.5 ? -1 : 1;
      const E = [m[0] + f * (0.38 + rand() * 0.58), m[1] + rand() * 0.58, m[2] + rand() - 0.5];
      batch.stick(m, E, 0.021, u, 0.006, 3);
      for (let y = -4; y <= 4; y++) {
        const v = y * 0.16;
        const b = E[0] + v * 0.51;
        const A = E[2] + rand() * 0.43 - 0.19;
        batch.tri(
          E,
          [b, E[1] + 0.16 - abs(v) * 0.21, A],
          [b + v * 0.57, E[1] + rand() * 0.32 - 0.48, A],
          tint(u, 0.6 + rand() * 0.5)
        );
      }
    }
  }
  scene.shadow(x, z, 2.96, 2, 0.41);
  scene.block(x, z, 0.88, 0.88);
}

function well(scene) {
  const { b: batch } = scene;
  batch.turn(
    0,
    0,
    0,
    [
      [1.54, 0],
      [1.54, 0.166],
      [1.27, 0.166],
      [1.27, 0.77],
      [1.39, 0.785],
      [1.39, 0.968]
    ],
    granite,
    'stone',
    16
  );
  batch.turn(
    0,
    0.968,
    0,
    [
      [1.048, 0],
      [1.048, 0.009]
    ],
    '212a2b',
    'paper',
    18
  );
  for (const t of [-1, 1]) {
    batch.box(t * 1.15, 1.64, 0, 0.168, 3.24, 0.177, teak, 'timber');
    batch.stick([t * 1.15, 2.42, 0], [t * 0.61, 2.95, 0], 0.071, teak);
  }
  batch.box(0, 2.97, 0, 3.29, 0.18, 0.23, teak, 'timber');
  roof(batch, 4.1, 2.56, 3.2, 0.824, false, true);
  batch.stick([0.11, 2.92, 0], [0.11, 1.22, 0], 0.019, slate);
  batch.turn(
    0.11,
    1.08,
    0,
    [
      [0.196, 0],
      [0.242, 0.397],
      [0.243, 0.43]
    ],
    '94724e',
    'boards',
    12
  );
  lantern(batch, -1.57, 2.28, 0, 0.209);
  scene.shadow(0, 0, 5.73, 5.62, 0.48);
  scene.block(0, 0, 2.97, 2.97);
}

function tower(scene) {
  const { b: batch } = scene;
  batch.box(0, 0.39, 0, 7.1, 0.78, 4.24, granite, 'stone');
  for (let t = 0; t < 2; t++) {
    const n = t ? 4.63 : 6.28;
    const r = t ? 2.9 : 3.66;
    const s = t ? 3.96 : 0.76;
    for (let a of [-1, 1]) {
      for (let o = 0; o < 4; o++) {
        const l = n * (o / 3 - 0.5);
        batch.box(l, s + 1.25, a * r * 0.5, 0.23, 2.51, 0.23, '97503a', 'timber');
        batch.box(l, s + 2.33, a * r * 0.5, 0.54, 0.26, 0.44, '738278', 'timber');
        if (o < 3) {
          batch.panel(l + n / 6, s + 1.31, a * r * 0.48, n / 3 - 0.17, 1.91, 'dcd5bb', 'screen');
        }
        if (a === 1) {
          lantern(batch, l, s + 1.88, r * 0.5 + 0.397, 0.201);
        }
      }
      batch.box(0, s + 2.57, a * r * 0.5, n + 0.36, 0.26, 0.43, '574033', 'timber');
      batch.box(n * 0.5 * a, s + 1.29, 0, 0.2, 2.517, r, '6d5a49', 'boards');
      batch.box(0, s + 0.47, a * (r * 0.5 + 0.34), n + 0.71, 0.088, 0.099, '9f513c');
      for (let o = 0; o < 17; o++)
        batch.box((n + 0.65) * (o / 16 - 0.5), s + 0.17, a * (r * 0.5 + 0.34), 0.07, 0.68, 0.07, teak);
    }
    batch.box(0, s, 0, n + 0.86, 0.215, r + 0.88, teak, 'timber');
    roof(batch, n + 2.66, r + 2.39, s + 2.81, t ? 1.93 : 1.2, true);
  }
  batch.panel(0, 6.21, 1.746, 1.31, 0.59, 'ffffff', '鐘樓');
  scene.block(0, 0, 7.1, 4.24);
  scene.shadow(0, 0, 11, 8, 0.6);
}

function garland(batch, z, height) {
  const point = (s) => [
    7.82 * (s / 10 - 0.5),
    height - 0.662 * sin((PI * s) / 10),
    z + 0.145 * sin((PI * s) / 10)
  ];
  for (let s = 0; s < 10; s++) {
    batch.stick(point(s), point(s + 1), 0.017, '3c362d', 0.017, 3);
    if (s % 2) {
      const [a, o, l] = point(s);
      lantern(batch, a, o - 0.674, l, 0.165);
    }
  }
}

export function riverside(scene, region, frame, trees) {
  const { rand, pick } = scene;
  const { z, half, level } = river;
  const border = 25;
  const plant = (u, p, g, _ = false, m = 0.1) => {
    tree(scene, u, p, g, _, m);
    trees.push([u, p, g, _, m]);
  };
  region();
  scene.b.flat(0, level, z, 160, half * 2 + 0.07, 'ff00ff', 'white', 0);
  let left = -border;
  for (const u of bridges) {
    const p = u.x - u.half;
    scene.block((left + p) * 0.5, z, p - left, 2 * half);
    left = u.x + u.half;
  }
  scene.block((left + border) * 0.5, z, border - left, 2 * half);
  for (const u of bridges) {
    region();
    frame(u.x, z);
    bridge(scene, u);
  }
  for (const u of [-1, 1]) {
    region();
    const p = z + u * half;
    for (let g = -17; g <= 17; g++) {
      const _ = g * 4;
      scene.b.box(_, -0.86, p + u * 0.238, 4.003, 1.72, 0.48, 'aba697', 'stone', false);
      if (!bridges.some((m) => abs(_ - m.x) < 2 + m.half)) {
        scene.b.box(_, 0.017, p + u * 0.134, 4, 0.137, 0.33, 'aaa292', 'paper');
      }
    }
    for (let g = 0; g < 103; g++) {
      const _ = rand() * 63 - 31.5;
      if (bridges.some((E) => abs(_ - E.x) < E.half + 0.51)) continue;
      const m = rand() * 0.355 + 0.072;
      const f = p - u * rand() * 0.714;
      scene.b.turn(
        _,
        level - 0.145,
        f,
        [
          [m, 0],
          [m * 0.87, m * 0.67],
          [m * 0.44, m * 0.88]
        ],
        pick(['807967', '4e574f', 'a09884', '766b5d']),
        'paper',
        6
      );
      if (g % 2 === 0) {
        grass(scene, _, p + 0.194 * u, 0.154 + rand() * 0.342);
      }
    }
    for (let g = -2; g <= 2; g++) {
      if (g !== 0) {
        if (u > 0 && g === -1) {
          lampPost(scene, -7.19, p + 0.36, 2.71, 1, 0.22);
        } else {
          lampPost(scene, g * 8.6 + 3.42 * u, p + 0.36 * u, 2.71, -u, 0.22);
        }
      }
    }
  }
  region();
  frame(9.6, -39.89);
  skiff(scene.b);
  frame(-11.25, -32.04, PI);
  skiff(scene.b);
  for (const [u, p, g, _] of [
    [-10.32, -30.47, 5.14, -1],
    [8.77, -30.37, 5.55, -1],
    [-5.12, -41.6, 5.94, 1],
    [13.86, -41.46, 6.24, 1],
    [-21, -41.6, 5.84, 1]
  ]) {
    region();
    willow(scene, u, p, g, _);
    trees.push([u, p, g, false]);
  }
  for (const u of [-1, 1]) {
    region();
    frame(u * 25, -41.25, PI / 2);
    for (const [p, g] of [
      [-25.48, 11.1],
      [-51.5, 21]
    ]) {
      frame(u * 25, p, PI / 2);
      wall(scene, g, 1.73);
    }
    frame(u * 23.41, -19.92);
    wall(scene, 3.34, 3.08, true);
    region();
    frame(u * 16.32, -25.62, PI);
    house(scene, 6.95, u < 0 ? '布' : '魚', 2.83, 3.58, {
      simple: true,
      cloth: u < 0,
      side: u
    });
    region();
    frame(u * 4.11, -50.32, (-u * PI) / 2);
    house(scene, 8.08, u < 0 ? '紙' : '墨', 3.41, 4.4, {
      side: -u,
      cloth: u < 0,
      double: true,
      pots: u > 0
    });
    region();
    frame(u * 11.56, -46.49);
    house(scene, 5.54, u < 0 ? '筆' : '香', 2.94, 6.12, {
      simple: true,
      side: u,
      table: false
    });
    frame(u * 12.34, -54.43);
    wall(scene, 6.12, 1.81);
    frame(u * 10.96, -58.27);
    house(scene, 7.27, u < 0 ? '書' : '茶', 3.28, 3.24, {
      double: true,
      side: -u,
      simple: true
    });
    region();
    plant(u * 21.63, -28.27, 6.91, u > 0);
    plant(u * 18.97, -42.33, 6.2, u < 0);
    plant(u * 9.74, -45.94, 6.65, u > 0, -u * 0.18);
    plant(u * 5.71, -56.27, 7.12, u < 0, u * 0.18);
    plant(u * 22.39, -59, 7.61, false);
    for (let p = 0; p < 5; p++)
      plant(u * (27 + rand() * 3.7), -23 - p * 9 + rand() * 2, 6.31 + rand() * 4, p % 3 === 1, -u * 0.184);
  }
  region();
  for(const d of [-1,1]){
    frame(d*15.47,-62.16);
    wall(scene,19.06,2.18);
  }
  frame(-12.92, -66.89);
  tower(scene);
  region();
  frame(17.83, -52.28);
  well(scene);
  frame(23.81, -48.36, -PI * 0.5);
  house(scene, 6.27, '酒', 3.15, 3.81, {
    side: -1,
    pots: true,
    simple: true
  });
  frame(23.83, -55.72, -PI * 0.5);
  house(scene, 6.36, null, 3.12, 3.81, {
    simple: true
  });
  region();
  for (let u = 0; u < 14; u++) bamboo(scene, -20.37 + rand() * 1.21, -46.2 - u * 0.862, 4.8 + rand() * 2);
  for (let u = 0; u < 7; u++) bamboo(scene, -14.9 + rand() * 0.6, -47.25 - u * 0.99, 5 + rand() * 1.72);
  for (let u = 0; u < 15; u++) {
    const p = -17.12 + sin(u * 0.54) * 0.34;
    const g = -45.42 - u * 0.859;
    scene.b.flat(p, 0.018, g, 1.79 + rand() * 0.21, 0.724, 'bcb5a5', 'paper');
    if (u % 3 === 0) {
      lampPost(scene, -18.84, g, 1.86, 1, 0.166);
    }
  }
  region();
  for (let u = 0; u < 4; u++) garland(scene.b, -46.9 - u * 2.23, 3.94 + 0.115 * sin(u));
  for (let u = -1; u <= 1; u++)
    for (let p = 0; p < 10; p++) {
      const g = u * 1.19;
      scene.b.flat(g, 0.015, -45.42 - p * 1.137, 1.16, 1.07, 'd7cfc0', 'paper');
    }
  region();
  for (let u of [0,1,3,5,6,7,8]) plant(-23.17 + u * 6, -64.6 + rand(), 6 + rand() * 4, u % 4 === 0);
  region();
  for (const u of [
    [-3.51, -28.88, 1, -1],
    [5.21, -28.62, 2],
    [-9.77, -43.96, 5],
    [6.82, -43.91, 0],
    [8.23, -44.18, 1],
    [1.26, -49.17, 4],
    [-1.45, -51.77, 3],
    [-13.75, -56.77, 0],
    [19.28, -50.35, 1],
    [16.01, -53.57, 4],
    [13.1, -28.18, 5],
    [-16.01, -28.15, 2]
  ])
    person(scene, ...u);
  region();
}

export { bridge,skiff,lampPost,willow,bamboo,well,garland,tower };
