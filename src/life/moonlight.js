// Arrange each miniature in its own local frame, facing the footpath.
// Feet sample the real slope independently. Falling petals, steam and
// glitter share two small buffers, released when this one troupe leaves.
import { InkBatch, sin, cos, PI, TAU } from '../geometry.js';
import { guardian } from '../world/structures.js';
import { oval } from '../leisure/living.js';
import { ease, frac, ink, sides } from '../history/ink.js';
import { ensemble } from './ensemble.js';

const milk = 'fff5d5',
  dark = '30252a',
  ochre = 'dfaa48',
  red = 'be4432',
  leaf = '457061',
  blue = '375e74';
const clay = '99603c',
  lotus = 'e48169',
  wood = '663c2c';

function moonRabbit(small) {
  const b = new InkBatch(),
    fur = small ? 'e1b276' : 'f7e7d4',
    coat = small ? blue : 'b5423d';
  for (const d of sides) {
    oval(b, 0.127 * d, 0.078, 0.078, 0.117, 0.084, 0.188, fur);
    b.stick([d * 0.086, 0.97, 0], [d * 0.184, 1.278, -0.048], 0.085, fur, 0.064, 7);
    oval(b, d * 0.182, 1.26, -0.045, 0.071, 0.109, 0.071, fur);
    b.stick([d * 0.088, 0.99, 0.072], [d * 0.184, 1.29, 0.016], 0.046, lotus, 0.02);
  }
  oval(b, 0, 0.369, -0.21, 0.148, 0.14, 0.14, milk);
  b.turn(
    0,
    0.064,
    0,
    [
      [0.186, 0],
      [0.253, 0.132],
      [0.254, 0.31],
      [0.193, 0.554],
      [0.139, 0.589]
    ],
    fur,
    'paper',
    10
  );
  b.turn(
    0,
    0.278,
    0,
    [
      [0.274, 0],
      [0.267, 0.142],
      [0.218, 0.325],
      [0.121, 0.357]
    ],
    coat,
    'weave',
    12
  );
  b.turn(
    0,
    0.295,
    0,
    [
      [0.274, 0],
      [0.274, 0.037]
    ],
    ochre,
    'paper',
    12
  );
  b.stick([-0.121, 0.598, 0.156], [0.146, 0.385, 0.226], 0.03, milk, 0.024);
  b.stick([0.106, 0.601, 0.155], [-0.143, 0.423, 0.223], 0.035, milk, 0.026);
  b.stick([-0.02, 0.488, 0.241], [0.121, 0.22, 0.242], 0.027, small ? red : leaf, 0.02);
  oval(b, 0, 0.818, 0, 0.277, 0.256, 0.248, fur, 12);
  for (const q of sides) {
    oval(b, q * 0.112, 0.84, 0.226, 0.041, 0.048, 0.021, dark);
    oval(b, q * 0.112 - 0.011, 0.853, 0.246, 0.012, 0.012, 0.008, milk, 5);
    oval(b, q * 0.166, 0.77, 0.186, 0.049, 0.024, 0.02, lotus);
    oval(b, q * 0.04, 0.753, 0.227, 0.062, 0.056, 0.053, milk);
    for (let i = 0; i < 2; i++)
      b.stick(
        [q * 0.094, 0.739 + i * 0.016, 0.258],
        [q * 0.31, 0.712 + i * 0.054, 0.183],
        0.009,
        wood,
        0.003
      );
  }
  oval(b, 0, 0.796, 0.27, 0.032, 0.021, 0.014, red, 6);
  return b;
}

function mill({ put, move, dust, light, shade }) {
  const mortar = new InkBatch();
  mortar.turn(
    0,
    0,
    0,
    [
      [0.253, 0],
      [0.308, 0.089],
      [0.244, 0.178],
      [0.323, 0.386],
      [0.343, 0.444],
      [0.263, 0.456],
      [0.212, 0.314]
    ],
    clay,
    'timber',
    12
  );
  mortar.turn(
    0,
    0.307,
    0,
    [
      [0.305, 0],
      [0.313, 0.027]
    ],
    wood,
    'timber',
    12
  );
  oval(mortar, 0, 0.373, 0, 0.274, 0.086, 0.264, milk, 10);
  put(mortar, 0, 0, 0.172);
  const first = put(moonRabbit(false), -0.59, 0, -0.018, 0.868);
  const little = put(moonRabbit(true), 0.593, 0, -0.02, -0.775, 0.82);
  const other = new InkBatch();
  other.turn(
    0,
    0.613,
    0.286,
    [
      [0.116, 0],
      [0.203, 0.063],
      [0.222, 0.091]
    ],
    ochre,
    'weave',
    12
  );
  for (const d of sides) {
    other.stick([0.165 * d, 0.526, 0.038], [0.147 * d, 0.647, 0.261], 0.068, blue, 0.069, 6);
    oval(other, 0.144 * d, 0.66, 0.25, 0.068, 0.059, 0.055, 'f3d092');
    oval(other, 0.072 * d, 0.728, 0.287, 0.092, 0.068, 0.092, milk);
  }
  const basket = put(other, 0, 0, 0, 0, 0.82);
  const mallet = new InkBatch();
  mallet.stick([-0.476, 0, -0.221], [0.241, 0, 0.086], 0.034, wood, 0.033, 7, 'timber');
  mallet.stick([0.197, -0.251, 0.061], [0.197, 0.198, 0.061], 0.078, clay, 0.103, 9, 'timber');
  for (const d of sides)
    oval(mallet, -0.263 + d * 0.069, 0.01, -0.121 + d * 0.036, 0.068, 0.063, 0.063, milk);
  const club = put(mallet);
  // The sleeves join the turning handle, also when the mallet is raised.
  const arms = sides.map((q) => {
    const b = new InkBatch();
    b.stick([0, 0, 0], [0, 1, 0], 0.072, 'b5423d', 0.056, 8, 'weave');
    b.stick([0, 0.813, 0], [0, 1, 0], 0.062, ochre, 0.065, 8);
    return put(b);
  });
  shade(0, 0, 2.19, 1.11);
  return (t, k) => {
    const beat = frac((t + 0.45) / 2.4),
      strike = 1 - Math.pow(1 - beat, 8) - ease((beat - 0.63) / 0.37);
    const hop = sin(t * 2.3) * 0.018;
    const angleZ = 0.51 * strike,
      h = 0.663 + 0.273 * strike + 0.049 * k;
    move(club, -0.197, h, 0.226);
    club.rotation.z = angleZ;
    first.rotation.x = 0.138 - 0.148 * strike;
    for (const [i, arm] of arms.entries()) {
      const q = sides[i],
        a = -0.538 + q * 0.111,
        b = 0.075 - q * 0.106;
      const x = -0.197 + (-0.263 + q * 0.069) * cos(angleZ) - 0.01 * sin(angleZ) - a;
      const y = h + (-0.263 + q * 0.069) * sin(angleZ) + 0.01 * cos(angleZ) - 0.533;
      const z = 0.226 - 0.121 + q * 0.036 - b;
      move(arm, a, 0.533, b, Math.atan2(x, z));
      arm.rotation.order = 'YXZ';
      arm.rotation.x = Math.atan2(Math.hypot(x, z), y);
      arm.scale.y = Math.hypot(x, y, z);
    }
    const bob = 0.127 * Math.pow(Math.max(0, sin(TAU * (beat + 0.06))), 2);
    const angle = -0.697 + hop * 2;
    move(little, 0.593, bob, -0.02, angle);
    move(basket, 0.593, bob, -0.02, angle);
    const n = beat < 0.39 ? sin((beat / 0.39) * PI) : 0;
    dust(0, 0.46 + 0.04 * n, 0.185, 10, 0.034 + 0.52 * n, 0.12 + 0.424 * n, t, 0xfac567);
    for (let j = 0; j < 5; j++) {
      const a = t * 1.36 + (j * TAU) / 5;
      const h = 1.44 + sin(a * 2) * 0.19 + 0.39 * k;
      light(0.67 * cos(a), h, 0.37 * sin(a), 0.028 + 0.047 * k, j === 0 ? 0xff9363 : 0xffdf75);
    }
  };
}
function buns({ put, move, dust, person, light, shade }) {
  const one = person(16, -0.61, 0, 0.37, 0.94),
    two = person(23, 0.583, -0.071, -0.39, 0.827);
  const board = new InkBatch();
  for (const q of sides) board.box(q * 0.21, 0.168, 0, 0.08, 0.341, 0.36, wood, 'timber');
  board.turn(
    0,
    0.324,
    0,
    [
      [0.391, 0],
      [0.399, 0.054],
      [0.353, 0.097]
    ],
    clay,
    'boards',
    10
  );
  board.turn(
    0,
    0.419,
    0,
    [
      [0.271, 0],
      [0.32, 0.053],
      [0.309, 0.072]
    ],
    ochre,
    'weave',
    12
  );
  put(board, 0, 0, 0.23);
  const pile = new InkBatch(),
    colours = [milk, 'a4b862', 'f2a79a'];
  for (let i = 0; i < 10; i++) {
    const a = i * 2.32,
      r = i < 6 ? 0.184 : i < 9 ? 0.11 : 0;
    oval(
      pile,
      cos(a) * r,
      0.521 + (i < 6 ? 0 : i < 9 ? 0.105 : 0.209),
      sin(a) * r,
      0.109,
      0.069,
      0.097,
      colours[i % 3]
    );
  }
  put(pile, 0, 0, 0.23);
  const gift = new InkBatch();
  oval(gift, 0, 0, 0, 0.152, 0.087, 0.129, 'f2bd7c', 10);
  for (let i = -2; i <= 2; i++)
    gift.stick([i * 0.049, 0.041, 0.03], [i * 0.031, 0.1, 0.021], 0.009, milk, 0.013);
  const cake = put(gift);
  shade(0, 0.23, 1, 0.91);
  const front = one.yaw - 0.37;
  return (t, k) => {
    const ph = frac((t + 0.45) / 2.4);
    const h = Math.pow(sin(PI * ph), 1.56);
    const v = 0.825 + 0.45 * h + 0.43 * k;
    move(cake, 0.13 * sin(t * 3.2) * h, v, 0.241 + 0.32 * k, t * 1.57);
    cake.rotation.z = h * 0.46;
    one.yaw = front + 0.416 - 0.416 * k;
    two.yaw = front - 0.392 + 0.29 * k;
    one.voice = h > 0.6 ? h : 0;
    two.voice = h < 0.4 ? ph : 0;
    dust(0, v, 0.241, 13, 0.19 + 0.15 * h + 0.66 * k, 0.19 + 0.32 * k, t, 0xffdb6c);
    light(0, v, 0.22, 0.054 + 0.076 * k);
  };
}
function tea({ put, move, person, mist, dust, light, shade }) {
  const elder = person(17, -0.57, -0.02, 0.442, 0.931),
    tiger = person(20, 0.552, 0.04, -0.291, 0.919);
  const board = new InkBatch();
  board.turn(
    0,
    0,
    0,
    [
      [0.26, 0],
      [0.175, 0.19],
      [0.261, 0.367],
      [0.331, 0.383],
      [0.337, 0.442]
    ],
    wood,
    'timber',
    9
  );
  for (const q of sides) {
    board.turn(
      q * 0.128,
      0.436,
      0,
      [
        [0.053, 0],
        [0.099, 0.112],
        [0.086, 0.116],
        [0.054, 0.032]
      ],
      'd9ecd6',
      'paper',
      9
    );
    board.turn(
      q * 0.128,
      0.54,
      0,
      [
        [0.083, 0],
        [0.083, 0.006]
      ],
      'ac7841',
      'paper',
      9
    );
  }
  put(board, 0, 0, 0.434);
  shade(0, 0.434, 0.934, 0.64);
  const teapot = new InkBatch();
  teapot.turn(
    0,
    0,
    0,
    [
      [0.085, 0],
      [0.158, 0.102],
      [0.123, 0.204],
      [0.142, 0.237],
      [0.034, 0.251],
      [0.025, 0.283]
    ],
    leaf,
    'paper',
    10
  );
  teapot.stick([0.079, 0.099, 0], [0.24, 0.223, 0], 0.067, leaf, 0.032, 6);
  teapot.stick([-0.113, 0.081, 0], [-0.223, 0.147, 0], 0.022, ochre);
  teapot.stick([-0.223, 0.147, 0], [-0.093, 0.214, 0], 0.022, ochre);
  const pot = put(teapot);
  const sprig = new InkBatch();
  sprig.stick([-0.116, 0, 0], [0.142, 0.045, 0], 0.013, leaf, 0.009);
  for (const q of sides)
    sprig.tri([0, 0.02, 0], [0.011, 0.055, q * 0.037], [-0.116, 0.084, q * 0.069], '87ae45');
  const tip = put(sprig);
  const front = elder.yaw - 0.442;
  return (t, k) => {
    elder.yaw = front + 0.559 + 0.096 * cos(0.61 * t);
    tiger.yaw = front - 0.279 + 0.116 * sin(t * 1.15) + 0.159 * k;
    const n = 0.5 + 0.5 * sin(t * 1.02);
    move(pot, -0.254, 0.69 + 0.104 * n + 0.088 * k, 0.379);
    pot.rotation.z = -0.284 - 0.461 * k - 0.37 * n;
    move(tip, 0.464 + 0.096 * cos(t), 1.24 + 0.29 * n + 0.43 * k, 0.41 - 0.26 * n, t * 0.9);
    const pour = Math.max(0, n - 0.51) + k;
    for (let i = 0; i < 7; i++) {
      const r = frac(t * 0.46 + i * 0.34),
        x = (i % 2 ? -0.13 : 0.13) + sin(t * 2 + r * 3) * r * 0.063;
      mist(x, 0.56 + r * 0.539, 0.431, 0.083 + r * 0.127, 0.123 + r * 0.081, (1 - r) * (0.493 + 0.223 * k));
    }
    if (pour > 0.16) dust(0.071, 0.622, 0.419, 6, 0.042, 0.109, t * 4, 0xfcd287);
    light(0.03, 0.56, 0.43, 0.018 + 0.046 * k);
  };
}

function twins({ put, move, shade, dust, light }) {
  const buddies = sides.map((q) => {
    const b = new InkBatch();
    guardian({ frame: () => b, block() {}, shadow() {} }, 0, 0, q === 1);
    const cap = q === 1 ? blue : red;
    b.stick([-0.239, 1.494, 0.165], [0.21, 1.37, 0.313], 0.064, cap, 0.044, 5);
    for (const direction of sides) {
      b.stick(
        [0.274 * direction, 1.35, 0],
        [direction * 0.537, 0.937, 0.049],
        0.084,
        clay,
        0.072,
        6,
        'timber'
      );
      b.stick(
        [0.537 * direction, 0.937, 0.049],
        [direction * 0.665, 1.21, 0.116],
        0.084,
        clay,
        0.061,
        6,
        'timber'
      );
      b.turn(
        direction * 0.667,
        1.21,
        0.116,
        [
          [0.066, 0],
          [0.098, 0.111],
          [0.05, 0.189]
        ],
        ochre,
        'timber',
        6
      );
    }
    return [put(b, q * 0.59, 0, 0, 0, 0.594), shade(q * 0.59, 0, 0.811, 0.686)];
  });
  return (t, k) => {
    const beat = t * 2.24,
      switchSide = PI * ease(0.5 + 0.842 * cos(t * 0.55));
    for (const [i, [m, shadow]] of buddies.entries()) {
      const q = sides[i],
        arc = q * sin(switchSide);
      const bump = Math.max(0, sin(beat + q * 1.57));
      const x = q * 0.606 * cos(switchSide),
        y = bump * bump * (0.135 + 0.306 * k),
        z = 0.52 * arc;
      move(m, x, y, z, -0.811 * x + 0.14 * sin(t * 2.51) + k * 0.17);
      move(shadow, x, 0.029, z);
      m.rotation.z = 0.143 * sin(beat) + k * 0.248 * cos(beat + q * 1.26);
      dust(x, 0.19 + y, z, 6, 0.23 + 0.21 * bump, 0.171 + 0.19 * k, t + q, 0xfcca47);
      light(x, 1.81 + y, z, 0.032 + 0.034 * k, q === 1 ? 0xff8933 : 0xffcf6a);
    }
  };
}
function paperBird(hue) {
  const b = new InkBatch();
  for (const q of sides) {
    b.tri([0, 0.123, 0], [q * 0.099, 0, 0], [0, 0.014, 0.268], hue);
    b.tri([0, 0.123, 0], [q * 0.099, 0, 0], [0, 0.218, -0.477], q === 1 ? milk : hue);
    b.tri([0, 0.14, -0.082], [q * 0.572, 0.287, -0.146], [q * 0.082, 0.068, 0.128], q === 1 ? milk : hue);
    b.tri([0, 0.14, -0.082], [q * 0.572, 0.287, -0.146], [0, 0.054, -0.158], q === 1 ? hue : 'ceb98b');
    b.tri([0, 0.432, 0.341], [q * 0.051, 0.048, 0.144], [0, 0.06, 0.261], hue);
    b.tri([0, 0.432, 0.341], [q * 0.046, 0.349, 0.311], [0, 0.316, 0.488], red);
  }
  return b;
}
function letter({ person, put, move, dust, light }) {
  const wizard = person(18, -0.468, 0.073, 0.417, 1);
  const birds = [milk, 'e8b28d', 'addacb', 'f9d050', 'e69388'].map((colour, i) =>
    put(paperBird(colour), 0, 0, 0, 0, i ? 0.451 : 0.657)
  );
  const start = wizard.yaw;
  return (t, k) => {
    wizard.yaw = start - 0.17 * sin(t * 0.87) - k * 0.32;
    for (const [i, m] of birds.entries()) {
      const radius = i ? (0.79 + i * 0.135) * (1 + 0.247 * k) : 0.316 + 0.369 * k;
      const a = -t * (i ? 0.813 : 1.173) - (i * TAU) / 4;
      const y = (i ? 1.97 : 0.98) + 0.239 * cos(t * 2.317 + i) + 0.54 * k;
      const x = (i ? 0 : 0.414) + radius * cos(a),
        z = radius * sin(a);
      move(m, x, y, z, PI - a);
      m.rotation.z = 0.24 * sin(t * 2 + i);
      m.rotation.x = 0.174 * cos(t * 3.121 + i);
      if (i) m.scale.setScalar(0.416 * (0.61 + 0.39 * k));
      light(x, y, z, 0.027 + 0.038 * k);
      if (!i) dust(x, y, z, 8, 0.32 + 0.28 * k, 0.222, t, 0xffdf8e);
    }
  };
}
function wyrm({ put, move, mist, light, dust }) {
  const head = new InkBatch();
  oval(head, 0, 0, 0, 0.334, 0.311, 0.369, '468b80', 11);
  oval(head, 0, -0.131, 0.204, 0.28, 0.186, 0.258, 'cce1bc', 10);
  oval(head, 0, -0.062, 0.313, 0.219, 0.116, 0.184, '91bb91', 9);
  head.stick([-0.118, -0.172, 0.413], [0, -0.206, 0.411], 0.014, red, 0.023);
  head.stick([0.118, -0.172, 0.413], [0, -0.206, 0.411], 0.014, red, 0.023);
  for (const q of sides) {
    oval(head, q * 0.137, 0.047, 0.301, 0.085, 0.099, 0.058, milk, 9);
    oval(head, q * 0.113, 0.062, 0.352, 0.044, 0.057, 0.027, dark, 7);
    oval(head, q * 0.108 - 0.016, 0.09, 0.381, 0.015, 0.017, 0.009, milk, 6);
    oval(head, q * 0.089, -0.046, 0.473, 0.03, 0.023, 0.016, leaf, 5);
    oval(head, q * 0.248, -0.039, 0.22, 0.054, 0.047, 0.042, lotus, 7);
    head.stick([q * 0.215, 0.159, 0.251], [q * 0.103, 0.197, 0.286], 0.026, '245055', 0.018, 6);
    head.stick([q * 0.147, 0.19, -0.126], [q * 0.224, 0.426, -0.224], 0.069, ochre, 0.041, 7);
    oval(head, q * 0.224, 0.428, -0.224, 0.046, 0.049, 0.049, milk);
    head.stick([q * 0.203, 0.331, -0.174], [q * 0.31, 0.372, -0.178], 0.036, ochre, 0.022, 7);
    head.stick([q * 0.162, -0.112, 0.386], [q * 0.434, -0.166, 0.386], 0.016, ochre, 0.016, 6);
    head.stick([q * 0.434, -0.166, 0.386], [q * 0.52, -0.068, 0.381], 0.016, ochre, 0.009, 6);
    head.tri([q * 0.226, 0.196, 0.036], [q * 0.261, -0.035, -0.012], [q * 0.469, 0.24, -0.23], 'aeccb5');
  }
  const mask = put(head);
  const scales = new InkBatch();
  // One dynamic mesh for the tapering body. Transform the centres of
  // overlapping, painted scales along a sinusoidal spine.
  const rings = [];
  for (let i = 0; i < 15; i++) {
    const start = scales.count * 3;
    const r = 0.227 - i * 0.012;
    oval(scales, 0, 0, 0, r, r, r * 1.25, i % 2 ? '5a9d88' : '5e9786');
    oval(scales, 0, -0.32 * r, 0.45 * r, r * 0.74, r * 0.666, r * 0.723, 'd7d69d', 6);
    scales.tri([-r * 0.17, 0.82 * r, 0], [r * 0.18, 0.82 * r, 0], [0, r * 1.394, -0.07], ochre);
    rings.push([start, scales.count * 3]);
  }
  const body = put(scales);
  body.frustumCulled = false;
  body.geometry.boundingBox.expandByScalar(4);
  const xyz = body.geometry.attributes.position,
    source = xyz.array.slice();
  const ball = new InkBatch();
  oval(ball, 0, 0, 0, 0.144, 0.144, 0.144, 'ffd95c', 12);
  oval(ball, -0.041, 0.064, 0.116, 0.047, 0.039, 0.026, milk);
  const pearl = put(ball);
  return (t, k) => {
    const x = 0.34 * cos(0.873 * t),
      y = 1.24 + 0.143 * sin(t * 1.41) + 0.201 * k,
      z = 0.125 * sin(0.713 * t);
    move(mask, x, y, z, -0.07 + 0.282 * sin(t * 1.03));
    mask.rotation.z = 0.124 * sin(1.75 * t) + 0.211 * k;
    mask.rotation.x = -0.137 - 0.184 * k;
    let h = x,
      v = y,
      w = z - 0.16;
    for (const [i, [lo, hi]] of rings.entries()) {
      const a = i * 0.387 + t * 1.4,
        scale = 1 - i * 0.044;
      h += 0.196 * scale * sin(a);
      v += 0.179 * scale * cos(a) - 0.065 * scale;
      w -= 0.14 * scale;
      for (let j = lo; j < hi; j += 3) {
        xyz.array[j] = source[j] + h;
        xyz.array[j + 1] = source[j + 1] + v;
        xyz.array[j + 2] = source[j + 2] + w;
      }
    }
    xyz.needsUpdate = true;
    const u = x - k * 0.97 * sin(t * 2.183);
    const r = y + 0.517 + 0.08 * sin(t * 1.83) + k * 0.221;
    const depth = z + 0.331 + 0.573 * k * cos(t * 2.183);
    move(pearl, u, r, depth);
    light(u, r, depth, 0.16);
    dust(u, r, depth, 11, 0.251 + 0.33 * k, 0.169 + 0.11 * k, t, 0xffcf6e);
    for (let j = 0; j < 9; j++) {
      const a = t * 0.76 + j * 2.4;
      mist(
        0.41 * cos(a) + x,
        0.774 + 0.357 * sin(a * 0.71),
        z - 0.683 + 0.31 * cos(a * 0.9),
        0.886,
        0.413,
        0.51 - 0.32 * k
      );
    }
  };
}
const acts = { brothers: buns, whiskers: tea, pearl: wyrm, cranes: letter, rabbit: mill, posts: twins };

export function performanceAt(scene, town, site) {
  const team = ensemble(scene, town);
  const yaw = -site.point.yaw,
    c = cos(yaw),
    s = sin(yaw);
  const X = (u, v) => site.x + u * c + v * s;
  const Z = (u, v) => site.z + v * c - u * s;
  const base = town.elevation(site);
  const ground = (u, v) => town.elevation({ x: X(u, v), z: Z(u, v) });
  const brush = ink(
    {
      add(b, shadow) {
        return team.object(b, 0, 0, 0, shadow);
      }
    },
    96
  );
  const person = (art, u, v, a, size = 1) => team.person(art, X(u, v), Z(u, v), yaw + a, undefined, 0, size);
  const move = (m, u, h, v, a = 0) => {
    m.position.set(X(u, v), base + h, Z(u, v));
    m.rotation.y = yaw + a;
  };
  const put = (b, u = 0, h = 0, v = 0, a = 0, scale = 1) => {
    const m = team.object(b, X(u, v), Z(u, v), ground(u, v) + h);
    m.rotation.y = yaw + a;
    m.scale.setScalar(scale);
    return m;
  };
  const mist = (u, h, v, r, y, alpha = 1, col = 0xffe7bd) =>
    brush.mist(X(u, v), base + h, Z(u, v), r, y, col, alpha);
  const light = (u, h, v, r, col = 0xffd862) => {
    const x = X(u, v),
      z = Z(u, v),
      y = base + h;
    brush.stroke(x, y - r * 0.79, z, x, y + r, z, r * 0.42, col, 0.01);
    brush.stroke(x - c * r, y, z + s * r, x + c * r, y, z - s * r, r * 0.268, 0xfff5ca);
    brush.mist(x, y, z, r * 3.28, r * 3.28, col, 0.717);
  };
  const dust = (u, h, v, n, rise, fall, t, col) => {
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n + t,
        k = frac(0.413 * i + t * 0.46),
        r = rise * (0.316 + 0.886 * k);
      light(u + r * cos(a), h + fall * (2 * k - 1), v + r * sin(a), 0.024 * sin(k * PI), col);
    }
  };
  const shade = (u, v, w, d) => team.shade(X(u, v), Z(u, v), w, d);
  const act = acts[site.key]({ put, move, person, shade, mist, light, dust });
  team.shadows();
  team.play = (player, state, time, response) => {
    const t = time > 16.4 ? 16.4 + (time - 16.4) * 0.21 + 1.58 * (1 - Math.exp(-(time - 16.4) / 2)) : time;
    const k = response < 0 ? 0 : ease(response / 0.644) * ease((5.6 - response) / 1.14);
    brush.begin(player);
    act(t + 0.3 * Math.max(0, response) * k, k);
    brush.end();
    team.update(player, state);
  };
  return team;
}
