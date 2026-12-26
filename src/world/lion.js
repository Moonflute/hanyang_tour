import { InkBatch, TAU, PI, tint, cos, sin, mix } from '../geometry.js';
import { paperLight } from './waysides.js';
import { plaque } from './lettering.js';
import { rock } from './terrain.js';
import { random } from '../art.js';

// A pair of dancers share a papier-mâché head and a shaggy cloth.
// All parts are drawn in the same local coordinates. Offsets are applied
// around the actual shoulders, ankles and handholds at render time.
const ink = '332625',
  red = 'b13721',
  gold = 'd7a443',
  persimmon = 'db582e',
  indigo = '345562',
  cream = 'f0dbb8',
  ivory = 'fff1cd',
  jade = '497a64',
  post = '63402d',
  silver = 'b6a784';
const five = [red, indigo, gold, jade, ivory];
const both = [-1, 1];
const cx = -43.29,
  cz = 3.66;
export const lionSign = [
  '사자춤마당',
  '사자마당',
  0.39,
  [-42.64, 10.041, cx, cz + 0.905, -0.047],
  '봉산탈춤의 다섯째 마당에서 사자는 파계승을 꾸짖는다. 두 사람이 탈을 쓰고 어떻게 발을 맞출까? 여기서는 길손에게 인사하는 춤으로 각색했다.'
];
const ledge = 0.133,
  ground = lionSign[2] + ledge;
function line(b, path, size, c, end = size, n = 5) {
  for (let j = 1; j < path.length; j++)
    b.stick(
      path[j - 1],
      path[j],
      mix(size, end, (j - 1) / (path.length - 1)),
      c,
      mix(size, end, j / (path.length - 1)),
      n
    );
}
// A flat-ended brush stroke with rounded sides. Used for the ridged
// cheeks, paper eyes, painted lips and low shoes.
function bead(b, x, y, z, w, h, d, c, n = 10) {
  const pt = (a, i) => [x + w * sin(a) * cos(i), y + h * sin(i), z + d * cos(a) * cos(i)];
  const rows = n <= 6 ? 3 : 5;
  for (let j = 0; j < rows; j++) {
    const l = PI * (j / rows - 0.5),
      r = l + PI / rows;
    for (let k = 0; k < n; k++) {
      const u = (k * TAU) / n,
        v = u + TAU / n;
      const shade = tint(c, 0.956 + 0.117 * sin(r) + 0.07 * cos(u + 0.56));
      if (!j) b.tri(pt(u, l), pt(u, r), pt(v, r), shade);
      else if (j === rows - 1) b.tri(pt(u, l), pt(u, r), pt(v, l), shade);
      else b.quad(pt(u, l), pt(u, r), pt(v, r), pt(v, l), shade, 'paper');
    }
  }
}
function mane(b, rnd) {
  // Individually tapered locks break up both the front and profile.
  for (let j = 0; j < 128; j++) {
    const a = (TAU * j) / 128,
      k = j % 3;
    const length = 0.18 + rnd() * 0.213;
    const brush = (rad, theta, t) => [
      (0.476 + rad) * sin(theta),
      (0.461 + rad * 0.9) * cos(theta) - t * t * 0.117,
      -0.168 + 0.114 * k - 0.141 * t * t
    ];
    const end = brush(length, a + 0.08 + sin(j * 1.74) * 0.061, 1);
    const mid = brush(length * 0.66, a + 0.025, 0.48);
    const l = brush(0.012, a - 0.114, 0),
      r = brush(0.012, a + 0.103, 0);
    const c = tint(k === 0 ? 'af9269' : k === 1 ? 'e1c49a' : ivory, 0.86 + rnd() * 0.24);
    b.tri(l, r, mid, c);
    b.tri(r, mid, end, tint(c, 0.912));
    b.tri(l, mid, end, tint(c, 1.032));
    if (k === 2) line(b, [brush(0.053, a, 0.12), mid, end], 0.011, cream, 0.002);
  }
}
function lionHead(b) {
  const rnd = random(635);
  bead(b, 0, 0.03, -0.084, 0.578, 0.567, 0.414, ivory, 20);
  mane(b, rnd);
  // A broad smiling jaw, bordered with vermilion.
  bead(b, 0, -0.21, 0.175, 0.431, 0.214, 0.226, red, 14);
  bead(b, 0, -0.206, 0.217, 0.407, 0.164, 0.198, ink, 16);
  bead(b, 0, -0.311, 0.344, 0.198, 0.064, 0.099, persimmon, 10);
  for (let j = -3; j <= 3; j++) {
    const t = j / 3;
    b.box(
      j * 0.073,
      -0.169 + 0.05 * t * t,
      0.414 - 0.063 * t * t,
      0.067,
      0.089 - 0.033 * Math.abs(t),
      0.068,
      ivory
    );
  }
  for (const q of both) {
    bead(b, q * 0.433, 0.394, -0.088, 0.193, 0.222, 0.132, ink);
    bead(b, q * 0.446, 0.391, 0.013, 0.155, 0.163, 0.072, red);
    line(
      b,
      [
        [q * 0.341, 0.46, 0.081],
        [q * 0.441, 0.486, 0.088],
        [q * 0.531, 0.398, 0.083],
        [q * 0.468, 0.317, 0.078]
      ],
      0.022,
      gold,
      0.016
    );
    bead(b, q * 0.283, -0.047, 0.277, 0.211, 0.136, 0.154, cream, 10);
    bead(b, q * 0.391, -0.02, 0.351, 0.086, 0.109, 0.059, persimmon, 8);
    bead(b, q * 0.215, 0.16, 0.301, 0.204, 0.196, 0.121, ink, 14);
    bead(b, q * 0.215, 0.153, 0.331, 0.187, 0.169, 0.128, gold, 14);
    bead(b, q * 0.213, 0.141, 0.354, 0.154, 0.143, 0.126, ivory, 14);
    bead(b, q * 0.194, 0.126, 0.422, 0.097, 0.105, 0.099, ink, 14);
    bead(b, q * 0.16, 0.163, 0.512, 0.033, 0.038, 0.016, ivory, 7);
    const brow = [
      [q * 0.061, 0.324, 0.36],
      [q * 0.168, 0.389, 0.308],
      [q * 0.299, 0.372, 0.256],
      [q * 0.426, 0.305, 0.162],
      [q * 0.494, 0.343, 0.088]
    ];
    line(b, brow, 0.054, ink, 0.022, 7);
    line(
      b,
      brow.map(([u, h, v]) => [u, h + 0.057, v + 0.012]),
      0.018,
      red,
      0.009
    );
    for (let j = 0; j < 9; j++) {
      const theta = (j - 4) * 0.084;
      line(
        b,
        [
          [0.143 * q, -0.061, 0.465],
          [0.329 * q, -0.086 + 0.102 * sin(theta * 2.3), 0.487],
          [q * (0.537 + rnd() * 0.099), -0.124 + 0.19 * sin(theta * 2.7), 0.296]
        ],
        0.014,
        j % 3 === 0 ? ink : ivory,
        0.003,
        3
      );
    }
    line(
      b,
      [
        [q * 0.124, -0.374, 0.27],
        [q * 0.264, -0.324, 0.275],
        [q * 0.361, -0.234, 0.291],
        [q * 0.406, -0.169, 0.273]
      ],
      0.034,
      persimmon,
      0.021
    );
    for (let j = 0; j < 18; j++) {
      const u = q * (0.021 + j * 0.017),
        h = -0.341 + u * u * 0.693;
      line(
        b,
        [
          [u, h, 0.302],
          [u * 1.09, h - 0.093, 0.295],
          [u * 1.38, h - 0.21 - 0.143 * rnd(), 0.16]
        ],
        0.022,
        j % 4 ? ivory : silver,
        0.005,
        3
      );
    }
  }
  bead(b, 0, 0.003, 0.399, 0.176, 0.116, 0.103, 'b7321d', 13);
  for (const q of both) bead(b, q * 0.079, -0.024, 0.474, 0.049, 0.031, 0.041, ink, 7);
  bead(b, 0, 0.417, 0.221, 0.09, 0.117, 0.062, red, 10);
  bead(b, 0, 0.433, 0.272, 0.046, 0.056, 0.024, gold, 8);
  line(
    b,
    [
      [0, 0.56, 0],
      [0, 0.704, 0]
    ],
    0.042,
    post,
    0.04
  );
  bead(b, 0, 0.71, 0, 0.098, 0.104, 0.091, red, 10);
  for (let j = 0; j < 16; j++) {
    const a = (j * PI) / 8;
    line(
      b,
      [
        [0, 0.697, 0],
        [0.124 * sin(a), 0.773, 0.124 * cos(a)],
        [0.157 * sin(a), 0.691 + 0.064 * rnd(), 0.157 * cos(a)]
      ],
      0.027,
      j % 3 ? red : gold,
      0.008,
      3
    );
  }
}
function hide(b) {
  const rnd = random(5912);
  // A woven mantle with a slightly hollow saddle between the two backs.
  const point = (a, t, r = 1) => [
    0.56 * sin(a) * r * (1 + 0.036 * sin(13 * a + 5 * t)),
    1.101 + 0.578 * cos(a) * r + 0.162 * (t * t) + 0.053 * t,
    1.001 * t + 0.169 * t * t * t
  ];
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 12; j++) {
      const a = (i * TAU) / 16,
        t = j / 6 - 1,
        m = a + TAU / 16,
        v = t + 1 / 6;
      b.quad(
        point(a, t),
        point(m, t),
        point(m, v),
        point(a, v),
        tint('c8aa7d', 0.962 + 0.187 * cos(a)),
        'weave'
      );
    }
  bead(b, 0, 1.235, -1.128, 0.51, 0.552, 0.413, 'c7a577', 14);
  for (let j = 0; j < 34; j++) {
    const t = j / 16.5 - 1;
    for (const q of both)
      for (let k = 0; k < 9; k++) {
        const a = q * ((k * PI) / 10 + 0.127 * rnd());
        const u = point(a, t, 1.047);
        const m = point(a + 0.212 * q, t - 0.076, 1.147 + 0.115 * rnd());
        const tip = point(a + 0.311 * q, t - 0.198, 1.091);
        tip[1] -= 0.132 + rnd() * 0.137;
        const left = point(a - 0.206 * q, t + 0.083, 1.048);
        const right = point(a + 0.154 * q, t + 0.108, 1.047);
        const c = tint(k % 3 ? 'e9cf9e' : 'fff2cd', 0.862 + 0.22 * rnd() + 0.087 * cos(a));
        b.tri(left, right, m, c);
        b.tri(left, m, tip, tint(c, 0.89));
        b.tri(right, m, tip, c);
        if (j % 4 === 1 && k < 7) line(b, [u, m, tip], 0.014, ivory, 0.003, 3);
      }
  }
  // Dyed sash and small bronze bells over the shoulders.
  for (const q of both) {
    const at = (j, t) => [
      0.746 * q * sin(j * 0.166),
      1.092 + 0.794 * cos(j * 0.166),
      t + 0.086 * sin(j * 0.281)
    ];
    for (let j = 0; j < 13; j++) {
      b.quad(at(j, 0.316), at(j + 1, 0.316), at(j + 1, 0.594), at(j, 0.594), red, 'weave');
      for (const k of [0.313, 0.538])
        b.quad(at(j, k), at(j + 1, k), at(j + 1, k + 0.035), at(j, k + 0.035), gold);
      if (j % 3 === 1) bead(b, ...at(j, 0.435), 0.067, 0.073, 0.069, gold, 6);
    }
  }
}
function foot(b, q) {
  b.turn(
    0,
    0,
    0,
    [
      [0.059, 0.027],
      [0.066, 0.137],
      [0.098, 0.18],
      [0.077, 0.261],
      [0.136, 0.42],
      [0.161, 0.631],
      [0.146, 0.918]
    ],
    cream,
    'weave',
    9
  );
  b.turn(
    0,
    0.176,
    0,
    [
      [0.098, 0],
      [0.101, 0.026],
      [0.083, 0.056]
    ],
    red,
    'weave',
    8
  );
  line(
    b,
    [
      [0, 0.202, 0.102],
      [q * 0.127, 0.18, 0.124],
      [q * 0.087, 0.076, 0.166]
    ],
    0.024,
    red,
    0.015
  );
  bead(b, 0, 0.067, 0.046, 0.1, 0.071, 0.191, ink, 10);
  bead(b, 0, 0.037, 0.047, 0.106, 0.033, 0.196, 'b9ac88', 10);
  bead(b, 0, 0.079, 0.18, 0.083, 0.053, 0.069, '4b3731', 7);
}
function tail(b) {
  line(
    b,
    [
      [0, 0, 0],
      [0, 0.173, -0.257],
      [-0.139, 0.382, -0.379],
      [-0.184, 0.421, -0.611]
    ],
    0.083,
    'c9ad80',
    0.054,
    7
  );
  for (let j = 0; j < 21; j++) {
    const a = (TAU * j) / 21;
    line(
      b,
      [
        [-0.184, 0.42, -0.61],
        [-0.182 + sin(a) * 0.14, 0.444 + cos(a) * 0.137, -0.799],
        [-0.144 + sin(a) * 0.064, 0.247 + cos(a) * 0.052, -0.993]
      ],
      0.03,
      j % 3 ? ivory : gold,
      0.008,
      4
    );
  }
}
function suit(s, motion) {
  const pieces = { head: lionHead, hide, tail };
  for (let i = 0; i < 4; i++) pieces['leg' + i] = (b) => foot(b, i % 2 ? -1 : 1);
  for (const [part, make] of Object.entries(pieces)) {
    const b = new InkBatch();
    make(b);
    motion(s, b, 'lion-' + part, cx, ground, cz);
  }
}
export const saluteDuration = 2.75;
export function moveLion(mesh, time, replyStart) {
  const elapsed = time - replyStart;
  const answer = elapsed >= 0 && elapsed < saluteDuration ? sin((PI * elapsed) / saluteDuration) ** 2 : 0;
  const { x, y, z, kind } = mesh.userData.machine;
  const phase = (TAU * time) / 2.76;
  const breathe = 0.042 * sin(phase) + 0.019 * cos(3 * phase);
  const nod = (0.5 - 0.5 * cos(phase * 0.25)) ** 6;
  const bow = answer + 0.676 * nod * (1 - answer);
  const spin = (u) => 0.255 + 0.61 * sin(0.25 * u + 0.291);
  const direction = spin(phase);
  const place = (u, h, v, yaw = 0, pitch = 0, roll = 0) => {
    mesh.position.set(
      x + cos(direction) * u + sin(direction) * v,
      y + h,
      z + cos(direction) * v - sin(direction) * u
    );
    mesh.rotation.set(pitch, direction + yaw, roll, 'YXZ');
  };
  if (kind === 'lion-head') {
    place(
      0.047 * sin(phase),
      1.486 + breathe - 0.524 * bow,
      1.22 + 0.147 * bow,
      0.236 * sin(0.5 * phase) - 0.112 + answer * (0.118 - direction),
      0.574 * bow + 0.12 * sin(phase - 0.74),
      0.138 * cos(0.75 * phase)
    );
  } else if (kind === 'lion-hide') {
    place(0, breathe - 0.128 * bow, 0, 0, 0.197 * bow - 0.041 * cos(phase), 0.05 * sin(phase));
  } else if (kind === 'lion-tail') {
    place(
      0.063 * sin(phase),
      1.384 + breathe + 0.121 * bow,
      -1.407,
      0.676 * sin(0.75 * phase),
      0.156 * cos(phase)
    );
  } else {
    const k = +kind.at(-1);
    const front = k < 2 ? 1 : -1,
      q = k % 2 ? -1 : 1;
    // Diagonal pairs share a support phase. During stance the foot
    // holds its last landing, including the yaw of the whole costume.
    const offset = q * front === 1 ? 0 : PI;
    const step = (phase + offset) / TAU;
    const half = step - Math.floor(step);
    const swing = Math.min(1, half * 2);
    const t = 0.5 - 0.5 * cos(swing * PI);
    const origin = TAU * Math.floor(step) - offset;
    const angle = mix(spin(origin - 0.25 * TAU), spin(origin + 0.75 * TAU), t) - direction;
    const u = q * 0.231,
      v = front * 0.671;
    place(
      cos(angle) * u + sin(angle) * v,
      0.007 + 0.126 * sin(PI * swing),
      cos(angle) * v - sin(angle) * u,
      angle + q * 0.12,
      -0.131 * sin(PI * swing)
    );
  }
}

// A ground-level ring marked out with pale woven mats. Its open sides
// leave paths behind the backdrop and along both sides of the dancers.
function drummer(b, x, y, z, scale) {
  const r = 0.537 * scale,
    h = y + r + 0.32;
  b.stick([x, h, z - 0.425 * scale], [x, h, z + 0.425 * scale], r, red, r, 24, 'boards');
  for (const q of both) {
    const d = z + 0.425 * q * scale;
    b.stick([x, h, d], [x, h, d + 0.041 * q], r * 1.029, ink, r, 24);
    b.stick([x, h, d + 0.04 * q], [x, h, d + 0.051 * q], r * 0.944, cream, r * 0.944, 24, 'paper');
    for (let i = 0; i < 20; i++) {
      const a = (i * PI) / 10;
      bead(b, x + r * 0.965 * cos(a), h + r * 0.965 * sin(a), d + 0.044 * q, 0.021, 0.022, 0.023, gold, 5);
      const v = (t, l) => [x + r * 1.027 * cos(t), h + r * 1.027 * sin(t), l];
      line(b, [v(a, d), v(a + PI / 20, z)], 0.012, ivory);
    }
    line(
      b,
      [
        [x + q * r * 0.842, y, z - 0.261],
        [x - q * r * 0.764, h - r * 0.382, z - 0.261]
      ],
      0.061,
      post
    );
    line(
      b,
      [
        [x + q * r * 0.842, y, z + 0.262],
        [x - q * r * 0.764, h - r * 0.382, z + 0.262]
      ],
      0.061,
      post
    );
  }
  b.stick([x - 0.44, h + r + 0.04, z - 0.194], [x + 0.312, h + r + 0.04, z + 0.267], 0.032, post, 0.024);
  bead(b, x - 0.44, h + r + 0.04, z - 0.194, 0.065, 0.058, 0.062, gold, 6);
}
function canopy(s) {
  const b = s.frame(cx, cz - 4.18, 0, lionSign[2]);
  b.box(0, 0.167, 0, 10.534, 0.312, 1.638, 'a67e59', 'boards');
  b.box(0, 0.29, 0.803, 10.729, 0.147, 0.16, post, 'timber');
  s.block(0, 0, 10.823, 1.782);
  const width = 5.221;
  for (let j = -2; j <= 2; j++) {
    const x = j * width * 0.5;
    b.stick([x, 0.29, -0.1], [x, 4.19, -0.1], 0.088, post, 0.069, 7, 'timber');
    if (Math.abs(j) === 2) {
      b.stick([x, 3.536, -0.08], [x, 4.071, 0.56], 0.108, ink, 0.062, 6);
      paperLight(b, x, 2.874, 0.378, 0.237);
      continue;
    }
    const c = j === 0 ? 'cca055' : j === 1 ? indigo : red;
    for (const q of both) {
      const u = x + q * 0.494;
      const t = (k, d) => [
        u + d * 0.478,
        3.556 - k * 3.072,
        0.063 + k * k * 0.152 + 0.066 * sin(2 * k + d * 2)
      ];
      for (let i = 0; i < 6; i++) {
        const v = i / 6,
          w = (i + 1) / 6;
        b.quad(t(v, -1), t(v, 1), t(w, 1), t(w, -1), i === 5 ? ink : c, 'awning');
        for (const d of both) b.quad(t(v, d), t(v, 0.943 * d), t(w, 0.943 * d), t(w, d), gold);
      }
    }
    // A rising sun and two bands of cloud across the centre curtain.
    if (j === 0) {
      for (let i = 0; i < 18; i++) {
        const a = (i * TAU) / 18;
        b.tri(
          [0, 2.035, 0.291],
          [0.681 * cos(a), 2.035 + 0.681 * sin(a), 0.291],
          [0.681 * cos(a + TAU / 18), 2.035 + 0.681 * sin(a + TAU / 18), 0.291],
          red
        );
      }
      for (const q of both)
        for (let i = 0; i < 3; i++)
          bead(b, q * (0.71 - i * 0.17), 1.737 - 0.069 * i + q * 0.43, 0.305, 0.367, 0.047, 0.018, cream, 7);
    } else {
      for (const d of both)
        for (let v = 0; v < 3; v++) {
          const u = x + d * 0.476;
          const h = 2.932 - v * 0.881;
          const path = Array.from({ length: 5 }, (_, j) => [
            u + 0.25 * cos(PI * j * 0.5),
            h + 0.25 * sin(PI * j * 0.5),
            0.296
          ]);
          line(b, path, 0.021, gold);
          for (let k = 0; k < 4; k++) {
            const a = (k * PI) / 2;
            bead(b, u + 0.108 * sin(a), h + 0.108 * cos(a), 0.298, 0.061, 0.068, 0.029, cream, 6);
          }
        }
    }
  }
  for (const h of [3.59, 3.839]) b.box(0, h, 0, 11.01, 0.141, 0.19, post, 'timber');
  plaque(b, '사자마당', 0, 3.656, 0.216, 2.078, 0.617);
  for (const q of both) {
    drummer(b, 3.95 * q, 0.323, -0.048, q < 0 ? 0.95 : 1.047);
    paperLight(b, q * 1.802, 2.794, 0.223, 0.198);
  }
  s.flush();
}
function audience(s) {
  const b = s.frame(cx, cz, 0, lionSign[2]);
  s.block(0, 0, 5.18, 5.104);
  s.town.ring = { x: cx, z: cz };
  // Two lamps on the mat keep the eyes and feet legible at night.
  for (const q of both) {
    const u = q * 2.104;
    b.turn(
      u,
      ledge,
      1.182,
      [
        [0.201, 0],
        [0.186, 0.186],
        [0.143, 0.218]
      ],
      post,
      'timber',
      8
    );
    b.stick([u, 0.337, 1.182], [u, 1.615, 1.182], 0.036, ink, 0.029, 6);
    b.stick([u, 1.561, 1.182], [u, 1.561, 1.615], 0.038, post, 0.032, 5);
    paperLight(b, u, 0.866, 1.516, 0.191);
  }
  const n = 48;
  const ring = (i, r, h) => [r * sin((i * TAU) / n), h, r * cos((i * TAU) / n)];
  for (let i = 0; i < n; i++) {
    b.quad(
      ring(i, 2.568, 0.009),
      ring(i + 1, 2.568, 0.009),
      ring(i + 1, 2.568, 0.126),
      ring(i, 2.568, 0.126),
      post,
      'weave'
    );
    for (const [a, c, colour] of [
      [2.571, 2.428, indigo],
      [2.428, 2.35, cream],
      [2.35, 2.298, red],
      [2.298, 1.483, 'c7a875'],
      [1.483, 0.043, 'bc935e']
    ]) {
      b.quad(
        ring(i, a, ledge),
        ring(i + 1, a, ledge),
        ring(i + 1, c, ledge),
        ring(i, c, ledge),
        tint(colour, 0.961 + 0.069 * sin(i * 13.7)),
        'weave'
      );
    }
  }
  b.flat(0, ledge - 0.003, 0, 0.206, 0.201, 'c09660', 'weave');
  s.shadows.flat(0.219, ground + 0.006, 0.124, 4.541, 4.112, ink, 'shade', 0.418);
  s.shadows.flat(0.103, ground + 0.009, 0.212, 2.849, 3.741, ink, 'shade', 0.581);
  for (const q of both) {
    for (let j = 0; j < 3; j++) {
      const x = q * (3.891 + 0.267 * cos(j));
      const z = 4.749 + j * 2.981;
      b.box(x, 0.327, z, 0.816, 0.122, 2.203, '89603d', 'timber');
      for (const d of both) b.box(x, 0.184, z + d * 0.853, 0.61, 0.351, 0.126, post, 'timber');
      b.box(x, 0.41, z - 0.346, 0.616, 0.072, 0.641, j % 2 ? indigo : red, 'weave');
      s.block(x, z, 0.838, 2.218);
      s.shadows.flat(x, lionSign[2] + 0.06, z, 1.506, 2.78, ink, 'shade', 0.42);
    }
  }
  // Two arcs of coloured pennants alternate with paper lanterns.
  for (const t of [-1.742, 5.949]) {
    const tall = t < 0 ? 5.461 : 5.913;
    for (const q of both) {
      const x = q * 6.28;
      b.stick([x, 0, t], [x, tall + 0.271, t], 0.087, post, 0.063, 6, 'timber');
      b.turn(
        x,
        tall + 0.227,
        t,
        [
          [0.068, 0],
          [0.143, 0.126],
          [0.034, 0.364]
        ],
        gold,
        'paper',
        7
      );
      s.block(x, t, 0.351, 0.351);
      for (let j = 0; j < 4; j++) {
        const u = x + q * 0.193 * j;
        b.stick([u, 0.093, t - 0.016], [x, tall - 1.13, t], 0.018, '91704d', 0.018, 3);
      }
      const h = 3.799;
      b.stick([x, h, t], [x + q * 1.034, h, t], 0.041, ink);
      b.panel(x + q * 0.526, 2.434, t + 0.053, 0.724, 2.702, q < 0 ? indigo : red, 'awning');
      for (let j = 0; j < 5; j++) {
        const a = x + q * 0.526,
          w = 0.119 + 0.09 * sin(j * 0.83);
        const p = [a, 3.331 - 0.46 * j, t + 0.086];
        b.tri([p[0] - w, p[1], p[2]], [a + w, p[1], p[2]], [a, p[1] - 0.246, p[2]], cream);
      }
    }
    const point = (j) => [
      (j / 28 - 0.5) * 12.56,
      tall - 0.968 * sin((j * PI) / 28),
      t + 0.218 * sin(j * 0.424)
    ];
    for (let j = 0; j < 28; j++) {
      const [x, y, z] = point(j);
      const u = point(j + 1);
      b.stick([x, y, z], u, 0.024, post, 0.023, 4);
      if (j % 5 === 1) paperLight(b, x, y - 0.648, z, 0.219);
      else b.tri([x, y, z], [u[0] - 0.032, u[1], u[2]], [x + 0.131, y - 0.416, z + 0.153], five[j % 5]);
    }
  }
}
export function ring(s, trunk, motion) {
  const rng = random(8313);
  s.frame();
  for (let j = 0; j < 7; j++) {
    const x = -54 + j * 3.57;
    rock(s, x, -1.631, -22 - rng() * 6, 3.658 + 3 * rng(), 6.1 + 6 * rng(), 'mound', 7);
    trunk(s, x, -7.858, 6.778 + 2.182 * rng(), 0.19, j % 2 ? '657656' : '95552b', 0.153);
  }
  for (const [x, z] of [
    [-52.3, 2.7],
    [-51.5, 14.31],
    [-35.09, 11.896],
    [-35.61, -0.82],
    [-38.21, 17.29]
  ]) {
    trunk(s, x, z, 5.412 + 2.481 * rng(), undefined, z > 10 ? '955031' : '697142', 0.206);
    s.block(x, z, 0.784, 0.77);
  }
  s.flush();
  canopy(s);
  audience(s);
  s.flush();
  suit(s, motion);
}
