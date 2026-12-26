import { sin, cos, PI, tint } from '../geometry.js';
import { roof, lantern } from '../architecture.js';
import { skiff } from '../river.js';
import { rock } from './terrain.js';
import { sailboat } from './trades.js';
import { lookout } from './workshop.js';

const wood = '885d3c',
  tar = '412e25',
  hemp = 'bc9566',
  pearl = 'efe0c6',
  blue = '385461',
  red = '9d4435';
const both = [-1, 1];

// The vertices and lamps retain their coordinates in the town. The
// renderer pivots the mesh about this midpoint using the same water level.
function afloat(s, x, z, weight = 1) {
  s.flush();
  const mesh = s.painting.scene.children.at(-1);
  if (mesh) mesh.userData.mooring = [x, z, weight];
}

// All of these hulls sit in the reflection plane. Their lines, open
// gunwales, cargo and rigging remain visible from the riverside and above.
function hull(b, length, beam, height, flare, planks) {
  const y = -1.086;
  const line = (t, q, h) => [
    length * 0.5 * t * (0.891 + 0.109 * h),
    y + (0.16 + 0.84 * h) * height - 0.303 + flare * (t * t + 0.28 * t ** 4),
    q * beam * 0.5 * (1 - t ** 4 * 0.598) * (0.72 + h * 0.28)
  ];
  const n = 18;
  for (let k = 0; k < n; k++) {
    const l = (k * 2) / n - 1,
      r = l + 2 / n;
    for (const q of both) {
      for (let j = 0; j < planks; j++) {
        const a = j / planks,
          t = (j + 1) / planks,
          m = 0.89 + 0.16 * sin(j * 2.27) - 0.1 * (q < 0);
        b.quad(line(l, q, a), line(r, q, a), line(r, q, t), line(l, q, t), tint(wood, m), 'boards');
      }
      b.stick(line(l, q, 1), line(r, q, 1), 0.075, tar, 0.073, 5, 'timber');
      if (k % 2 === 1) b.stick(line(l, q, 0), line(l, q, 1), 0.064, '64462f', 0.061, 5);
    }
    b.quad(line(l, -1, 0.92), line(r, -1, 0.92), line(r, 1, 0.92), line(l, 1, 0.92), '977252', 'boards');
  }
  for (const q of both) b.quad(line(q, 1, 0), line(q, -1, 0), line(q, -1, 1), line(q, 1, 1), wood, 'boards');
}

function clothSail(b, x, base, h, w, color, slant, rigging = true) {
  b.stick([x, base - 0.5, 0], [x, base + h, 0], 0.122, wood, 0.061, 7, 'timber');
  b.stick([x - 0.36, base + h - 0.331, 0], [x + 0.34, base + h - 0.331, 0], 0.049, tar);
  if (rigging)
    for (const d of both) {
      b.stick(
        [x, base + h - 0.412, 0],
        [x + w * d * 0.765, base + 0.084, d * 0.217],
        0.027,
        '725438',
        0.017,
        4
      );
      b.stick([x, base + h - 0.624, 0], [x + d * 0.45, base + 0.267, d * 1.161], 0.019, '56412e', 0.014, 4);
    }
  const pt = (u, v) => {
    const f = (u - 0.53) * w * (1 - 0.253 * v) + slant * v;
    const t = 0.48 * sin(PI * u) * (0.76 + sin(v * 2.981) * 0.5) + 0.053 * sin(PI * v * 16);
    return [
      x + f * 0.856 + t * 0.381,
      base + h * (0.12 + 0.802 * v + u * 0.018) + 0.164 * u * u,
      f * 0.368 + t
    ];
  };
  for (let j = 0; j < 8; j++) {
    const a = j / 8,
      v = (j + 1) / 8;
    for (let k = 0; k < 5; k++) {
      const t = k / 5,
        r = (k + 1) / 5;
      b.quad(
        pt(t, v),
        pt(r, v),
        pt(r, a),
        pt(t, a),
        tint(color, 0.983 + 0.048 * cos(j * 1.114 + k * 0.851)),
        'weave'
      );
      b.stick(pt(t, a), pt(r, a), 0.019, '694222', 0.022, 4);
      if (j === 7) b.stick(pt(t, v), pt(r, v), 0.032, wood, 0.032, 4);
      if (k === 0 || k === 4) {
        const f = k === 4 ? 1 : 0;
        b.stick(pt(f, a), pt(f, v), 0.024, wood, 0.018, 4);
      }
    }
  }
}

function pennant(b, x, y, z, w, h, col, dir = 1) {
  const pt = (u, v) => [
    x + dir * u * w,
    y - h * v - u * 0.154 + 0.074 * sin(PI * u * 2 + 0.73),
    z + 0.124 * sin(u * 5 + 0.38 * v)
  ];
  for (let k = 0; k < 6; k++) {
    const u = k / 6,
      v = (k + 1) / 6;
    b.quad(pt(u, 0), pt(v, 0), pt(v, 1), pt(u, 1), tint(col, 1 + 0.126 * cos(u * 8)), 'awning');
  }
  b.tri(pt(1, 0), pt(1.31, 0.09), pt(1, 0.37), col);
  b.tri(pt(1, 0.64), pt(1.34, 0.867), pt(1, 1), col);
}

function panokseon(s) {
  // A two-decked Joseon warship at anchor. The lower oars and upper
  // passage sit outside the hull on cross beams. No combat is simulated.
  const b = s.frame(2.97, -21.547, 0.264);
  hull(b, 17.37, 4.74, 2.04, 0.494, 7);
  for (let k = -6; k <= 6; k++) {
    const x = k * 1.254;
    b.box(x, 0.735, 0, 0.224, 0.211, 5.737, tar, 'timber');
    b.box(x, 1.725, 0, 0.162, 0.17, 5.943, wood, 'timber');
    for (const q of both) {
      const z = q * 2.686;
      b.box(x, 1.45, z, 0.156, 1.542, 0.174, wood, 'timber');
      b.box(x, 2.248, z, 0.176, 0.914, 0.197, red, 'timber');
      if (k === 6) continue;
      b.box(x + 0.627, 2.159, z, 1.191, 0.762, 0.128, k % 2 ? '824333' : '9e4b35', 'boards');
      b.box(x + 0.627, 2.159, z + q * 0.074, 0.577, 0.367, 0.094, '5f3c29', 'paper');
      b.box(x + 0.627, 2.159, z + q * 0.133, 0.382, 0.206, 0.111, '272828');
      if (k % 3 === 1) b.box(x + 0.636, 2.559, z + q * 0.104, 0.629, 0.071, 0.078, hemp);
      if (k > -6 && k < 4) {
        const u = x + 0.49;
        b.stick([u - 0.249, 1.342, z - 0.379 * q], [u + 0.746, -0.995, q * 5.107], 0.071, tar, 0.067, 5);
        b.stick([u + 0.53, -0.439, q * 4.57], [u + 0.84, -1.212, q * 5.38], 0.119, wood, 0.147, 5);
      }
    }
  }
  b.box(0, 1.779, 0, 15.49, 0.19, 5.537, wood, 'boards');
  for (const q of both) {
    b.box(0, 2.624, 2.702 * q, 15.521, 0.113, 0.147, tar);
    b.box(0, 0.879, 2.656 * q, 15.518, 0.242, 0.145, wood);
    b.box(7.608 * q, 1.982, 0, 0.188, 1.216, 5.49, red, 'boards');
    b.box(7.603 * q, 2.604, 0, 0.219, 0.101, 5.64, tar);
    for (const j of [-1, 1]) {
      b.stick([q * 1.307, 1.863, j * 0.97], [q * 1.307, 3.836, j * 0.97], 0.095, red, 0.078, 7);
      lantern(b, q * 1.084, 3.04, j * 1.121, 0.148);
      b.stick([q * 7.273, 2.03, j * 2.538], [q * 7.273, 4.508, j * 2.538], 0.044, tar);
      pennant(b, q * 7.273, 4.476, j * 2.538, 0.889, 0.612, q === 1 ? red : blue, -1);
    }
    b.box(0, 3.794, q * 0.98, 2.954, 0.211, 0.231, '4c6a5b', 'timber');
    b.box(0, 2.411, q * 1.035, 2.68, 0.095, 0.134, red, 'timber');
  }
  roof(b, 3.797, 3.198, 3.971, 1.164, false, true);
  clothSail(b, -3.744, 1.812, 6.314, 4.274, 'e6cc9e', -0.381);
  clothSail(b, 3.868, 1.809, 7.841, 5.18, 'e8d5af', -0.461);
  for (const q of both)
    pennant(b, q === 1 ? 3.868 : -3.744, q === 1 ? 9.584 : 8.06, 0, 1.451, 0.411, q > 0 ? red : blue, -1);
  afloat(s, 2.97, -21.547, 0.61);
}

function bale(b, x, y, z, big = 0.634, col = 'c5ad79') {
  const w = big;
  b.turn(
    x,
    y,
    z,
    [
      [0.481 * w, 0],
      [0.596 * w, 0.261 * w],
      [0.524 * w, 0.817 * w],
      [0.316 * w, 0.926 * w],
      [0.117 * w, 1.049 * w]
    ],
    col,
    'weave',
    8
  );
  for (const k of [0.26, 0.58])
    b.turn(
      x,
      y + k * w,
      z,
      [
        [0.591 * w, 0],
        [0.596 * w, 0.041 * w]
      ],
      '7a5630',
      'paper',
      8
    );
  b.stick(
    [x - 0.384 * w, y + 0.773 * w, z + 0.396 * w],
    [x + 0.39 * w, y + 0.789 * w, z + 0.386 * w],
    0.024,
    tar
  );
}

function barge(s, x, z, a, type) {
  s.flush();
  const b = s.frame(x, z, a);
  const covered = type === 'roof',
    embassy = type === 'envoy',
    rice = type === 'grain';
  hull(b, 10.328, 2.889, 1.182, 0.406, 5);
  if (covered || embassy) {
    for (const d of both) {
      b.box(0.779, 0.68, 1.061 * d, 4.821, 1.412, 0.064, embassy ? '763f2c' : '675038', 'boards');
      for (let k = 0; k < 5; k++) {
        const u = -1.174 + k * 0.963;
        b.panel(u, 0.797, d * 1.121, 0.797, 0.783, 'dfc79c', 'screen');
        b.box(u - 0.481, 0.718, 1.113 * d, 0.091, 1.712, 0.115, wood, 'timber');
      }
      lantern(b, -1.431, 0.961, 1.28 * d, 0.16);
    }
    for (let i = 0; i < 12; i++) {
      const p = (x, j) => [x, 1.39 + 0.57 * sin((PI * j) / 12), cos((PI * j) / 12) * 1.318];
      b.quad(
        p(-1.837, i),
        p(-1.837, i + 1),
        p(3.359, i + 1),
        p(3.359, i),
        embassy ? blue : 'ad8954',
        embassy ? 'boards' : 'weave'
      );
      b.stick(p(-1.847, i), p(-1.847, i + 1), 0.045, tar);
      b.stick(p(3.357, i), p(3.357, i + 1), 0.043, tar);
    }
    if (embassy) {
      b.stick([2.926, 0.059, 0.267], [2.926, 4.831, 0.267], 0.069, wood);
      pennant(b, 2.926, 4.71, 0.267, 1.221, 0.762, red);
      b.stick([-3.72, 0.008, -0.44], [-3.72, 3.539, -0.44], 0.058, tar);
      pennant(b, -3.72, 3.329, -0.44, 1.191, 0.866, blue, 1);
    } else clothSail(b, -2.719, 0.12, 6.447, 3.139, 'dac995', -0.31);
  } else {
    for (let i = 0; i < 5; i++)
      for (const q of both) {
        const u = -1.526 + 1.107 * i;
        if (!rice) {
          for (let j = 0; j < 1 + (i % 2); j++)
            b.box(u, 0.207 + j * 0.667, q * 0.548, 0.992, 0.639, 1.021, '906945', 'boards');
          for (const d of both)
            b.box(
              u + d * 0.269,
              0.231 + (i % 2) * 0.316,
              q * 0.548,
              0.071,
              0.766 + 0.581 * (i % 2),
              1.048,
              '4a3422'
            );
        } else {
          bale(b, u, -0.061, q * 0.546, 0.863, i % 2 ? 'ae915e' : 'd9c88d');
          if (q === 1 && i % 2 === 0) bale(b, u, 0.667, 0, 0.698);
        }
      }
    clothSail(b, -2.81, 0.184, 5.774, 3.694, pearl, 0.217);
    b.stick([3.138, -0.137, -0.5], [3.631, 1.993, -0.42], 0.057, wood);
    lantern(b, 3.615, 1.297, -0.426, 0.173);
  }
  b.stick([2.205, 0.48, 0.993], [4.462, -1.137, 2.64], 0.051, wood);
  afloat(s, x, z, 0.88);
}

function logs(s, x, z, yaw, count = 8, cargo = false) {
  const b = s.frame(x, z, yaw);
  for (let i = 0; i < count; i++) {
    const v = (i - (count - 1) / 2) * 0.346;
    const r = 0.153 + s.rand() * 0.041;
    const length = 6.9 + s.rand() * 1.17;
    b.stick(
      [-length / 2, -0.982, v],
      [length / 2, -1.001, v],
      r,
      s.pick(['755336', '6b442b', '78553b', '8f5830']),
      r * 0.917,
      7,
      'timber'
    );
    for (const q of both) {
      b.stick(
        [(q * length) / 2, -0.983, v],
        [q * (length / 2 + 0.021), -0.983, v],
        r * 0.949,
        hemp,
        r * 0.944,
        7,
        'paper'
      );
      b.stick([q * 2.514, -0.831, v - 0.159], [q * 2.508, -0.831, v + 0.174], 0.021, '523322', 0.023, 4);
    }
  }
  const w = count * 0.346;
  for (const d of [-1, 0, 1]) {
    b.stick([d * 2.617, -0.813, -w * 0.513], [d * 2.617, -0.813, w * 0.513], 0.059, 'aa784b', 0.054, 5);
    for (let k = 0; k < count; k++) {
      const u = w * ((k + 0.5) / count - 0.5);
      b.stick([d * 2.617 - 0.082, -0.901, u], [d * 2.617, -0.741, u], 0.023, tar);
      b.stick([d * 2.617, -0.741, u], [d * 2.617 + 0.082, -0.899, u], 0.022, tar);
    }
  }
  b.stick([-2.763, -0.745, -w * 0.34], [3.371, -0.54, w * 0.41], 0.041, '8e6136');
  if (cargo) {
    for (let k = -1; k <= 1; k++) bale(b, k * 0.973, -0.802, 0.332, 0.779);
    b.stick([-0.443, -0.811, -w * 0.364], [-0.443, 1.965, -w * 0.364], 0.054, wood);
    pennant(b, -0.443, 1.84, -w * 0.364, 0.973, 0.478, red);
    lantern(b, -0.446, 1.182, -w * 0.364, 0.165);
  }
  afloat(s, x, z, 1.217);
}

function fleet(s) {
  const { id } = s.town.stop;
  switch (id) {
    case 'tongyeong':
      panokseon(s);
      sailboat(s, -10.652, -29.361, -0.642, 0.891);
      sailboat(s, 14.46, -32.11, 0.282, 1.09);
      break;
    case 'dongnae':
      barge(s, 4.14, -14.658, -0.351, 'roof');
      barge(s, -6.246, -23.528, 0.249, 'trade');
      for (const [u, v, a, h] of [
        [14, -18, 0.346, 0.878],
        [-15, -27, 0.24, 1.176],
        [1.81, -30, 0.853, 1.178],
        [7.77, -31, -0.384, 0.941]
      ])
        sailboat(s, u, v, a, h);
      break;
    case 'chuncheon':
      logs(s, 1.53, -10.847, -0.141, 11, true);
      logs(s, -5.68, -16.92, -0.593, 9);
      logs(s, 5.51, -22.61, 0.731, 7, true);
      s.frame();
      for (let i = -2; i <= 2; i++) {
        rock(s, 11.34 + i * 2.213, -1.35, -25.471, 2.89, 1.83 + s.rand() * 0.912, 'granite');
      }
      for (const [x, z] of [
        [3.49, -7.973],
        [-0.658, -8.315]
      ])
        s.b.stick([x - 0.354, -0.829, z - 1], [x, 0.051, -6.68], 0.041, hemp);
      skiff(s.frame(-5.93, -27, 0.48));
      break;
    case 'chungju':
      barge(s, 3.218, -12.841, -0.153, 'grain');
      barge(s, -8.4, -21.467, 0.713, 'trade');
      logs(s, 6.06, -26.5, 0.14, 8);
      break;
    case 'uiju':
      barge(s, 0.36, -13.89, 0.117, 'envoy');
      barge(s, 9.786, -24.411, 0.52, 'trade');
      sailboat(s, -8.09, -30.2, -0.56, 1.291);
      break;
    case 'wonsan':
      for (let j = 0; j < 5; j++) {
        const x = -9.41 + 5.254 * j,
          z = -15.63 - 2.106 * (j % 2);
        skiff(s.frame(x, z, -0.746));
        afloat(s, x, z, 1.18);
      }
      for (const q of both) {
        sailboat(s, q * 7.67, -24.64, q * 0.4, 0.986);
        s.frame();
        for (let i = 0; i < 12; i++) {
          const x = q * (1.566 + i * 0.914);
          const y = -1.157 + s.rand() * 0.151;
          s.b.turn(
            x,
            y,
            -10.613,
            [
              [0.104, 0],
              [0.214, 0.137],
              [0.118, 0.322]
            ],
            i % 2 ? 'b5572b' : 'd4d6b4',
            'paper',
            7
          );
          if (i < 11)
            s.b.stick([x, y + 0.128, -10.613], [x + q * 0.934, -1.014, -10.613], 0.027, hemp, 0.022, 3);
        }
      }
      break;
    case 'hoeryeong':
      skiff(s.frame(4.256, -11.107, -0.143));
      afloat(s, 4.256, -11.107, 0.523);
      s.frame();
      for (let i = 0; i < 61; i++) {
        const x = s.rand() * 46 - 23,
          z = -8.613 - s.rand() * 26,
          r = 0.524 + s.rand() * 2.27;
        if (Math.hypot(x - 4, z + 11) < 3.17) continue;
        s.b.turn(
          x,
          -1.23,
          z,
          [
            [r, 0],
            [r * 1.055, 0.196],
            [r * 0.927, 0.222 + s.rand() * 0.093]
          ],
          i % 3 ? 'e3e9e7' : 'b9cecf',
          'paper',
          6 + (i % 4)
        );
      }
      break;
    case 'jeju':
      skiff(s.frame(-3.4, -13.796, 0.41));
      afloat(s, -3.4, -13.796);
      skiff(s.frame(12.54, -19.107, 0.591));
      afloat(s, 12.54, -19.107);
      sailboat(s, 1.79, -27.339, -0.32, 1.043);
      s.frame();
      for (let i = 0; i < 14; i++) {
        const u = s.rand() * 24 - 12;
        rock(
          s,
          u,
          -1.176,
          -7.777 - s.rand() * 1.782,
          0.4 + s.rand() * 0.729,
          0.369 + s.rand() * 0.591,
          'black',
          6
        );
      }
      break;
    case 'jangyeon':
      sailboat(s, -5.461, -30.69, 0.389, 0.866);
      s.frame();
      for (let i = 0; i < 11; i++) {
        const x = 5.467 + i * 1.622,
          r = 2.357 + s.rand() * 1.913,
          h = 2.48 + 4.61 * (1 + sin(i * 0.753 - 0.893)) * 0.5;
        rock(s, x, -1.44, -16.38 - s.rand() * 3.6, r, h, 'iron', 9);
      }
      break;
    default:
      return false;
  }
  s.flush();
  return true;
}

// Low stone batteries follow the tide line at Ganghwa. At Gongju the
// higher, winding wall follows the spine of the hill above the river.
function ramparts(s, estuary) {
  const b = s.frame(0, -24);
  if (estuary) {
    for (let j = 0; j < 11; j++) {
      const x = 11.61 - j * 2.2;
      rock(s, x, -1.419, -0.34 + sin(j), 3.221, 1.52 + 1.25 * cos(x * 0.12), 'granite', 8);
    }
    const top = 4.456;
    for (let i = 0; i < 12; i++) {
      const x = 1.051 * cos(i * 1.17),
        y = i * 0.316;
      b.box(
        0,
        y + 0.872,
        0,
        13.614 - y * 0.311,
        0.316,
        8.243 - y * 0.168,
        tint('ada189', 0.87 + 0.172 * s.rand()),
        'stone',
        false
      );
      for (let k = -6; k < 6; k++)
        b.box(x + k * 1.107, y + 0.867, 4.131 - y * 0.084, 0.022, 0.332, 0.038, '625647');
    }
    for (let i = -5; i <= 5; i++) {
      b.box(i * 1.107, top + 0.312, 3.896, 0.99, 0.791, 0.712, 'bcb099', 'stone');
      b.box(i * 1.107, top + 0.746, 3.896, 1.044, 0.121, 0.791, '61584b', 'stone');
      b.box(i * 1.107, top + 0.339, 4.279, 0.232, 0.354, 0.052, '45382d');
    }
    for (const q of both) {
      for (const n of [1, 3]) {
        b.box(q * n * 1.367, 3.313, 3.98, 0.979, 0.924, 0.377, '493a2f', 'paper');
        b.box(q * n * 1.367, 3.926, 4.002, 1.173, 0.137, 0.54, 'dacbb7', 'stone');
      }
      const u = 5.814 * q;
      b.stick([u, top, 2.14], [u, top + 3.599, 2.14], 0.082, tar, 0.067, 6);
      pennant(b, u, top + 3.52, 2.14, 1.271, 1.894, q === -1 ? blue : red);
      b.box(u, top * 0.592, 0.045, 1.894, 3.877, 8.6, 'ad9f87', 'stone', false);
    }
    // Mud banks and the glint of narrow channels between them.
    s.frame();
    for (let i = 0; i < 57; i++) {
      const x = s.rand() * 43 - 23,
        z = -8.729 - s.rand() * 11.68;
      if (Math.abs(x) < 2.449 || Math.abs(x + sin(z * 0.363) * 3 - 7.2) < 2.31) continue;
      b.turn(
        x,
        -1.21,
        z,
        [
          [1.08, 0],
          [0.954, 0.177],
          [0.513, 0.206]
        ],
        i % 3 ? '88795e' : 'a09272',
        'earth',
        6
      );
    }
    skiff(s.frame(5.13, -12.879, -0.173));
  } else {
    const ridge = (x) => [
      x,
      2.337 + sin(x * 0.219) * 1.507 + cos(x * 0.346 + 1.717) * 0.457,
      -24.19 + sin(x * 0.235 + 1.19) * 2.747
    ];
    for (let i = -8; i <= 8; i++) {
      const [x, y, z] = ridge(i * 2.717);
      s.frame();
      rock(s, x, -1.401, z, 3.936, y + 1.782, 'mound', 8);
      rock(s, x, -1.487, z + 2.53, 2.64, 1.689 + 0.61 * y, 'granite', 7);
    }
    for (let j = -16; j <= 16; j++) {
      const [x, y, z] = ridge(j * 1.212);
      const yaw = -Math.atan(0.714 * cos(x * 0.235 + 1.19));
      s.frame(x, z, yaw);
      b.box(0, (y + 1.92) * 0.5 - 0.665, 0, 1.658, y + 3.25, 2.399, 'a09685', 'stone', false);
      b.box(0, y + 2.136, 0, 1.376, 0.712, 0.751, 'd8c7ac', 'stone');
      b.box(0, y + 2.521, 0, 1.39, 0.091, 0.799, '4d463f', 'roof');
      b.box(0, y + 2.107, 0.386, 0.194, 0.354, 0.051, tar);
      if (j % 6 === 2 || j === -9) {
        b.stick([0, y + 1.87, -0.694], [0, y + 4.964, -0.694], 0.057, tar);
        pennant(b, 0, y + 4.884, -0.69, 1.071, 1.358, j === 2 ? red : blue);
      }
    }
    for (const k of [-8, 7]) {
      const [x, y, z] = ridge(k * 1.212);
      s.frame(x, z);
      b.box(0, y + 0.741, 0, 4.597, 3.593, 4.213, 'c9b99e', 'stone');
      for (const a of both)
        for (const d of both) b.box(a * 1.681, y + 3.624, d * 1.52, 0.194, 2.373, 0.194, red, 'timber');
      roof(b, 5.748, 5.018, y + 4.711, 2.339, false, true);
      for (const a of both) {
        b.box(0, y + 4.613, a * 1.537, 4.223, 0.238, 0.271, '486561');
        lantern(b, a * 1.026, y + 3.821, 1.932, 0.144);
      }
    }
    s.flush();
    skiff(s.frame(-4.991, -12.851, 0.324));
  }
  s.flush();
}

const views = {
  tongyeong: [
    '판옥선과 다락',
    '조선 수군의 판옥선은 위아래 갑판으로 일을 나눴다. 아래에서는 노를 젓고 위에서는 주변을 살피며 배를 지휘했다. 돛 옆에 있는 작은 다락과 배 양옆에 나란히 뻗은 노를 찾아보자.'
  ],
  dongnae: [
    '부산포의 뱃전',
    '부산포에는 멀리 바다를 건너온 배와 물가를 오가는 작은 배가 모였다. 돛대 옆을 덮은 지붕과 배에 묶어 둔 꾸러미를 살펴보자.'
  ],
  chungju: [
    '목계와 짐배',
    '뱃길을 따라 소금과 곡식이 오간 나루다. 걸음을 멈추고 뱃전에 묶은 곡식 가마니를 찾아보자. 배가 부리지 못한 짐은 지게와 수레로 옮겼다.'
  ],
  chuncheon: [
    '나무를 나르는 물길',
    '산에서 베어 낸 나무를 물가에 모아 한 벌씩 엮었다. 물살을 타는 뗏목에는 앞뒤로 긴 노를 달아 방향을 잡았다. 강을 따라 내려가면 다시 집을 짓고 배를 만드는 재목이 됐다.'
  ],
  ganghwa: [
    '갯벌과 돈대',
    '바다와 강이 만나는 길목에 작은 방어 시설인 돈대를 세웠다. 적의 동정을 살피거나 화포를 놓을 자리를 마련했다. 강화에는 지형에 따라 둥글거나 모가 난 여러 형태가 있다.'
  ],
  gongju: [
    '산을 타고 넘는 성',
    '강을 내려다보는 공산성은 산의 높낮이를 따라 굽이친다. 돌을 쌓은 낮은 담 사이로 강 쪽을 내다볼 수 있다. 여기서 동쪽 담의 작은 문을 지나면 공북루 앞에 닿는다.'
  ],
  uiju: [
    '압록강을 넘는 사행',
    '한양에서 의주에 이른 사절단은 압록강을 건넜다. 말과 글이 다른 고장에서 길을 묻고 소식을 전하려면 말과 문서에 능한 역관도 함께해야 했다.'
  ],
  wonsan: [
    '포구에 내린 명태',
    '많이 잡힌 생선을 멀리 보내거나 두고 먹기 위해 널어 말렸다. 명태를 말린 북어는 오래 둘 수 있어 내륙까지 실려 갔다. 바닷바람과 햇볕이 오가는 덕장을 찾아보자.'
  ],
  hoeryeong: [
    '두만강의 개시',
    '강 건너 이웃과 정해진 때에 만나 물산을 바꾸는 장이 열렸다. 짐승과 농기구, 베와 가죽 같은 살림에 필요한 것이 오갔다. 강의 얼음과 북풍에 옷깃을 여민 사람들을 그려 보자.'
  ],
  jangyeon: [
    '흰 모래와 붉은 바위',
    '서해의 몽금포에는 고운 모래가 길게 쌓인다. 가까운 해안의 붉은 바위 풍경을 모래톱 사이로 끌어와 그렸다. 노을이 내릴 때 바위와 모래가 물드는 빛을 비교해 보자.'
  ],
  jeju: [
    '검은 돌과 작은 배',
    '현무암이 드러난 물가는 바위와 바위 사이로 물길이 갈라진다. 마을 사람들은 바닷물이 드나드는 모양에 맞추어 돌로 포구를 쌓고 배를 붙들어 매었다.'
  ]
};
export const hasBay = (id) => Object.hasOwn(views, id);
export const coastNotes = Object.fromEntries(Object.entries(views).map(([id, note]) => ['port-' + id, note]));

export function shoreline(s) {
  const { town } = s,
    id = town.stop.id;
  if (!hasBay(id)) return false;
  if (id === 'gongju' || id === 'ganghwa') ramparts(s, id === 'ganghwa');
  else fleet(s);
  const note = 'port-' + id;
  const [name] = views[id];
  town.bay = { code: note, name };
  const arrival = lookout(
    id === 'chuncheon' ? 1.247 : id === 'jangyeon' ? 3.921 : -0.329,
    -5.341,
    id === 'chuncheon' ? 1.393 : id === 'tongyeong' ? 3.118 : id === 'jangyeon' ? 9.968 : 1.013,
    id === 'chuncheon' ? -12.111 : -18.75,
    id === 'chuncheon'
      ? -0.357
      : id === 'tongyeong'
        ? 0.174
        : id === 'hoeryeong'
          ? -0.233
          : id === 'gongju'
            ? 0.14
            : id === 'chungju'
              ? 0.123
              : -0.015
  );
  town.haven = { name, x: arrival.x, z: arrival.z, arrival };
  town.places.push(town.haven);
  return true;
}
