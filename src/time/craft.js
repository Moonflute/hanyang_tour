import { PI, TAU, sin, cos, tint } from '../geometry.js';
import { roof, crock, lantern } from '../architecture.js';
import { oilLamp } from '../world/structures.js';

export const wood = '805238',
  pale = 'd5c4a4',
  soot = '423831',
  red = 'a04430',
  jade = '457469';
export const sides = [-1, 1];

export function banner(b, x, y, z, color, length = 2.35) {
  b.stick([x, 0, z], [x, y + 0.25, z], 0.055, wood, 0.038, 7, 'timber');
  b.turn(
    x,
    y + 0.22,
    z,
    [
      [0.11, 0],
      [0.02, 0.26]
    ],
    'b8904d',
    'paper',
    6
  );
  for (let i = 0; i < 7; i++) {
    const pin = (k, t) => [
      x + (k * length) / 7,
      y - t - 0.06 * k + 0.152 * sin(k * 1.16 + t),
      z + 0.29 * sin(k * 0.86) * (0.52 + t)
    ];
    b.quad(
      pin(i, 0),
      pin(i + 1, 0),
      pin(i + 1, 0.82),
      pin(i, 0.82),
      tint(color, 0.83 + 0.22 * cos(i)),
      'awning'
    );
    b.stick(pin(i, 0.12), pin(i + 1, 0.12), 0.016, 'e4c692');
  }
}
export function crates(b, x, z, n = 3, base = 0) {
  for (let i = 0; i < n; i++) {
    const u = x + (i % 3) * 1.06,
      v = base + Math.floor(i / 3) * 0.745;
    b.box(u, v + 0.37, z, 1, 0.728, 0.83, i % 2 ? '98744d' : 'ae895c', 'boards');
    for (const d of sides) {
      b.box(u + d * 0.326, v + 0.37, z, 0.048, 0.759, 0.862, '594938');
      b.box(u, v + 0.37, z + d * 0.337, 1.028, 0.758, 0.029, '68513f');
    }
    b.panel(u, v + 0.39, z + 0.418, 0.273, 0.38, 'ded1ab');
    for (let j = 0; j < 3; j++)
      b.box(u - 0.064 + j * 0.071, v + 0.39, z + 0.424, 0.015, 0.12 + 0.045 * j, 0.005, soot);
  }
}
export function timber(b, x, z, count = 3) {
  for (let j = 0; j < count; j++)
    for (let i = 0; i < count - j; i++)
      b.stick(
        [x + sin(i + j) * 0.28, 0.17 + 0.283 * j, z + i * 0.35 + 0.17 * j],
        [x + 3.42, 0.17 + 0.283 * j, z + i * 0.35 + 0.17 * j],
        0.174,
        i % 2 ? wood : '99734d',
        0.163,
        8,
        'timber'
      );
}
export function flagColor({ year: actual, modelYear: y = actual, key: k }) {
  if (k === 'han') return y === 476 ? '873932' : y >= 553 ? 'b08739' : '346775';
  if (k === 'chungju' || k === 'gyeongju') return 'ae813a';
  if (k === 'gaeseong' || k === 'sanggyeong') return jade;
  if (k === 'sabi' || k === 'gongju' || k === 'jeonju') return '446388';
  return red;
}
export function hut(s, x, z, yaw = 0, early = false) {
  const b = s.frame(x, z, yaw),
    h = early ? 0.38 : 0.96;
  b.box(0, h / 2, 0, 5.1, h, 4, '947352', 'earth');
  b.turn(
    0,
    h,
    0,
    [
      [3.53, 0],
      [3.65, 0.19],
      [3.46, 0.38],
      [1.12, 2.25],
      [0.51, 2.52],
      [0.44, 2.86]
    ],
    'ba9969',
    'weave',
    12
  );
  for (let k = 0; k < 39; k++) {
    const a = (k * TAU) / 39,
      r = 3.57 + s.rand() * 0.18;
    b.stick(
      [r * sin(a), h + s.rand() * 0.22, r * cos(a)],
      [0.555 * sin(a), h + 2.52, 0.555 * cos(a)],
      0.039,
      k % 2 ? '855b36' : 'dfba83',
      0.015,
      4
    );
  }
  for (const [r, t] of [
    [3.29, 0.53],
    [2.39, 1.25],
    [1.38, 2.07],
    [0.52, 2.74]
  ])
    b.turn(
      0,
      h + t,
      0,
      [
        [r, 0],
        [r, 0.075]
      ],
      '785438',
      'timber',
      15
    );
  b.box(0, 0.76, 2.53, 1.54, 1.52, 1.94, '6b4832', 'boards');
  b.panel(0, 0.708, 3.514, 1.14, 1.37, '352c22', 'boards');
  for (const d of sides) {
    b.stick([d * 0.86, 0, 3.6], [d * 0.71, 1.63, 3.6], 0.097, wood);
    b.quad([d * 1.1, 1.34, 3.88], [0, 1.98, 3.89], [0, 2.51, 1.16], [d * 1.1, 1.91, 1.17], 'b48b56', 'weave');
  }
  s.block(0, 0, 5.53, 5.62);
  s.block(0, 3.19, 1.69, 0.9);
  s.shadow(0, 0, 9.4, 9.5, 0.79);
}
export function stockade(s, x, z, w, h, stone = false, yaw = 0) {
  const b = s.frame(x, z, yaw);
  b.box(0, h * 0.42, 0, w, h * 0.84, 1.06, stone ? 'a9a397' : 'ad8d61', stone ? 'stone' : 'earth');
  if (stone) {
    for (let row = 0; row < h / 0.4; row++)
      for (let k = 0; k < w - 0.4; k++) {
        b.box(
          k - w / 2 + 0.28 + (row % 2) * 0.37,
          row * 0.37 + 0.18,
          0.47,
          0.964,
          0.357,
          0.22 + s.rand() * 0.15,
          tint('b4afa5', 0.79 + s.rand() * 0.28),
          'stone',
          false
        );
      }
  } else
    for (let i = 0; i <= w / 0.42; i++) {
      const u = i * 0.42 - w * 0.5,
        t = h + 0.48 + s.rand() * 0.46;
      b.stick([u, 0, 0.46], [u, t, 0.46], 0.129, wood, 0.104, 5, 'timber');
      b.stick([u, t, 0.46], [u, t + 0.23, 0.46], 0.104, 'b78f61', 0.004, 5);
    }
  if (!stone) for (let j = 1; j < 4; j++) b.box(0, j * h * 0.29, 0.59, w + 0.16, 0.142, 0.13, wood, 'timber');
  s.block(0, 0, w, 1.24);
  s.shadow(0, 0, w * 1.3, 3);
}
export function ramp(s, x, z, w, h) {
  const b = s.frame(x, z);
  for (const d of sides) {
    b.quad(
      [-w / 2, 0, d * 3.8],
      [w / 2, 0, d * 3.8],
      [w / 2, h, d * 1.18],
      [-w / 2, h, d * 1.18],
      'af885f',
      'earth'
    );
    b.quad(
      [(d * w) / 2, 0, 3.8],
      [(d * w) / 2, h, 1.18],
      [(d * w) / 2, h, -1.18],
      [(d * w) / 2, 0, -3.8],
      'a18052',
      'earth'
    );
  }
  b.flat(0, h, 0, w, 2.38, 'c6aa83', 'earth');
  for (let j = 0; j < 9; j++)
    b.box(0, (h * j) / 9, 3.79 - (j * 2.62) / 9, w, 0.03, 0.07, j % 2 ? '835a3f' : 'c39f75');
  for (let i = 0; i < w; i++) b.stick([i - w / 2, h, 0], [i - w / 2, h + 1.06, 0], 0.092, wood);
  b.box(0, h + 0.8, 0, w, 0.13, 0.12, wood, 'timber');
  s.block(0, 0, w, 7.52);
}
// Elevated plank storehouses precede the later tiled shop fronts.
export function shed(s, x, z, yaw = 0, closed = false, tiles = false) {
  const b = s.frame(x, z, yaw);
  b.box(0, 1.95, 0, 5.82, 2.43, 3.84, 'af8c61', 'boards');
  for (const u of [-2.91, -0.965, 0.965, 2.91])
    for (const v of [-2, 2]) {
      b.stick([u, 0, v], [u, 3.26, v], 0.122, wood, 0.1, 7, 'timber');
      b.box(u, 0.14, v, 0.443, 0.27, 0.411, '998f81', 'stone');
    }
  b.box(0, 0.78, 0, 6.28, 0.21, 4.45, wood, 'timber');
  b.panel(0, 1.88, 1.947, 1.79, 1.98, closed ? '745038' : '372c21', 'boards');
  if (closed)
    for (const d of sides)
      b.stick([-0.94, 1.9 - d * 0.95, 2.13], [0.94, 1.9 + d * 0.95, 2.13], 0.082, 'ae8553');
  else
    for (let i = 0; i < 3; i++) b.box(0, 0.155 + i * 0.26, 2.91 - i * 0.32, 1.86, 0.27, 0.39, wood, 'timber');
  if (tiles) roof(b, 7.55, 5.35, 3.29, 1.83, false, true);
  else {
    for (const d of sides) {
      b.quad(
        [-3.63, 3.07, d * 2.81],
        [3.63, 3.07, d * 2.81],
        [3.63, 4.85, 0],
        [-3.63, 4.85, 0],
        'ae8450',
        'weave'
      );
      b.tri([3 * d, 3.11, 2.74], [3 * d, 3.11, -2.74], [3 * d, 4.84, 0], wood);
      for (let j = -5; j <= 5; j++) b.stick([j * 0.7, 3.1, d * 2.85], [j * 0.7, 4.93, 0], 0.037, '65492f');
    }
    b.box(0, 4.89, 0, 7.72, 0.19, 0.21, wood, 'timber');
  }
  s.block(0, 0, 6.27, 4.38);
  s.block(0, 2.54, 1.9, 1.18);
  s.shadow(0, 0, 9, 7);
}
export function watch(s, x, z, h, tiled = false) {
  const b = s.frame(x, z);
  for (const u of sides)
    for (const v of sides) {
      b.stick([u * 1.8, 0, v * 1.7], [u * 1.66, h + 1.84, v * 1.53], 0.16, wood, 0.142, 7, 'timber');
      b.stick([u * 1.79, 0.5, v * 1.74], [-u * 1.79, h, v * 1.74], 0.063, wood);
      b.box(u * 1.94, h + 0.69, 0, 0.092, 0.094, 3.96, wood);
      b.box(0, h + 0.69, v * 1.93, 3.94, 0.103, 0.098, wood);
    }
  b.box(0, h, 0, 4.32, 0.21, 4.22, wood, 'boards');
  for (let i = -5; i <= 5; i++)
    for (const v of sides) b.box(i * 0.38, h + 0.37, v * 1.92, 0.06, 0.72, 0.067, wood);
  if (tiled) roof(b, 5.55, 5.37, h + 1.98, 1.41, false, true);
  else
    for (const u of sides)
      b.quad(
        [-2.65, h + 1.82, u * 2.48],
        [2.65, h + 1.82, u * 2.48],
        [2.65, h + 3.48, 0],
        [-2.65, h + 3.48, 0],
        'ad8a5c',
        'weave'
      );
  s.block(0, 0, 3.86, 3.76);
  s.shadow(0, 0, 7, 6);
}
export function kiln(s, x, z, jadeWare = false) {
  const b = s.frame(x, z);
  for (let j = 0; j < 5; j++) {
    const h = 1.78 + j * 0.29,
      t = -1.63 * j;
    b.turn(
      0,
      0,
      t,
      [
        [1.71, 0],
        [1.64, h * 0.71],
        [1.31, h * 0.97],
        [0.53, h + 0.26],
        [0.12, h + 0.28]
      ],
      'ac6446',
      'earth',
      13
    );
    for (let k = 0; k < 5; k++)
      b.turn(
        0,
        h * k * 0.155,
        t,
        [
          [1.69 - 0.011 * k, 0],
          [1.69 - 0.011 * k, 0.055]
        ],
        '674337',
        'earth',
        13
      );
  }
  b.turn(
    0,
    2.6,
    -6.4,
    [
      [0.61, 0],
      [0.54, 2.14],
      [0.43, 2.24]
    ],
    '844831',
    'stone',
    10
  );
  b.panel(0, 0.579, 1.618, 1.27, 1.15, '291f1c', 'boards');
  for (let i = 0; i < 7; i++)
    b.turn(
      0.144 * i - 0.43,
      0,
      1.64,
      [
        [0.13, 0],
        [0.11, 0.16],
        [0.025, 0.35 + s.rand() * 0.66]
      ],
      'ed7731',
      'lantern',
      5
    );
  (b.lamps ??= []).push([x, 0.62, z + 1.86, 0.461]);
  s.block(0, -3, 3.3, 9.47);
  timber(b, -4.44, 2.3);
  for (let j = 0; j < 5; j++)
    crock(b, 2.3 + j * 0.62, 0, 2, 0.55 + j * 0.037, 0.29, jadeWare ? '709e91' : '69574b');
}
export function platform(s, x, z, w, d, h, levels = 4) {
  const b = s.frame(x, z);
  for (let i = 0; i < levels; i++)
    b.box(0, (h * (i + 0.5)) / levels, 0, w - 0.25 * i, h / levels - 0.018, d - 0.25 * i, 'c2b59f', 'stone');
  s.block(0, 0, w, d);
  s.shadow(0, 0, w * 1.4, d * 1.6);
}
export function hall(s, x, z, w = 11, h = 4, hue = red, base = 0, tiers = 1) {
  const b = s.frame(x, z),
    d = w * 0.51;
  for (let j = 0; j < tiers; j++) {
    const y = base + j * (h + 0.61),
      W = w * (1 - j * 0.138),
      D = d * (1 - j * 0.138),
      H = j === tiers - 1 ? h : h + 0.31;
    b.box(0, y + H * 0.48, 0, W, H * 0.94, D, 'dbc298', 'paper');
    for (const sign of sides) {
      for (let i = 0; i <= 6; i++) {
        const u = (i / 6 - 0.5) * W;
        b.box(u, y + H * 0.5, sign * D * 0.515, 0.201, H, 0.225, hue, 'timber');
        if (i === 6) continue;
        b.panel(u + W / 12, y + H * 0.49, sign * D * 0.51, W / 6 - 0.16, H * 0.66, '75533a', 'screen');
        b.box(u + W / 12, y + H * 0.19, sign * D * 0.537, W / 6, 0.17, 0.16, hue);
      }
      for (let k = 0; k < 3; k++)
        b.box(0, y + H - 0.15 * k, sign * D * 0.516, W + 0.78, 0.22, 0.54, [jade, hue, soot][k], 'timber');
    }
    roof(b, W + 2.5, D + 2.63, y + H + 0.05, j === tiers - 1 ? 2.24 : 1.25, false, true);
  }
  s.block(0, 0, w + 0.25, d + 0.33);
  s.shadow(0, 0, w * 1.5, d * 1.65);
}
export function station(s, x, z, kind, y) {
  const b = s.frame(x, z);
  for (const d of sides)
    for (const u of sides) b.box(u * 0.927, 0.382, d * 0.443, 0.103, 0.776, 0.12, wood, 'timber');
  b.box(0, 0.772, 0, 2.13, 0.116, 1.089, wood, 'boards');
  if (['stone', 'mask', 'inkstone'].includes(kind)) {
    for (let i = 0; i < 5; i++)
      b.box(
        i * 0.18 - 0.78,
        0.854 + i * 0.036,
        0,
        0.14,
        0.102,
        0.53,
        kind === 'mask' ? 'af784e' : '6c6458',
        'stone'
      );
    b.turn(
      0.48,
      0.836,
      0,
      [
        [0.31, 0],
        [0.29, 0.141],
        [0.18, 0.192]
      ],
      '989287',
      'stone',
      8
    );
  } else if (kind === 'raft' || kind === 'wood') {
    for (let k = 0; k < 7; k++)
      b.turn(
        0,
        0.84 + k * 0.048,
        0,
        [
          [0.408, 0],
          [0.42, 0.043]
        ],
        k % 2 ? '95623c' : 'b99569',
        'weave',
        11,
        false
      );
    for (let k = 0; k < 4; k++) b.box(-0.84 + k * 0.12, 0.92, 0, 0.079, 0.21, 0.76, wood, 'timber');
  } else if (kind === 'ledger' || kind === 'print' || kind === 'type' || kind === 'paper') {
    for (let k = 0; k < 4; k++) {
      b.box(-0.2, 0.85 + k * 0.04, 0, 1.05, 0.04, 0.693, k === 3 ? 'efe1be' : 'b38f66', 'paper');
      for (let j = 0; j < 7; j++) b.box(-0.6 + j * 0.115, 1.001, 0, 0.023, 0.011, 0.431 - 0.03 * j, soot);
    }
  } else if (kind)
    for (let k = 0; k < 3; k++)
      crock(b, k * 0.54 - 0.55, 0.831, 0, 0.377 + 0.06 * k, 0.215, k % 2 ? '658c7c' : '865237');
  if (y > 900) oilLamp(b, 0.87, 0.84, 0.285);
  s.block(0, 0, 2.12, 1.08);
  s.shadow(0, 0, 3.57, 2.46);
  (s.town.lowFixtures ??= []).push(s.town.blocks.at(-1));
}
