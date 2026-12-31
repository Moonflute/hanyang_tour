// The centre of a rural road is constructed once in the road's frame.
// Unlike a village, it must be identical from both ends, down to the reeds.
import { random } from '../art.js';
import { PI, cos, sin, tint } from '../geometry.js';
import { roof } from '../architecture.js';
import { river } from '../places.js';
import { leaves, inscription } from './lettering.js';
import { level, frameFor, middle, bend, halfSpan } from './connections.js';
import { isSpan } from './waybook.js';
import { bankSide } from './slopes.js';
import { paperLight } from './waysides.js';
import { rock } from './terrain.js';
const sides = [-1, 1];
const water = river.level;
const red = 'a43922',
  pine = '354c42',
  wood = '70432a',
  bark = '4f3929',
  shade = '352d24',
  ivory = 'fbedcd',
  straw = 'c9954d',
  jade = '386456';
const start = middle - halfSpan,
  end = middle + halfSpan;

function wet(s, x, y, w, d) {
  const [a, c] = s.b.world(x - w / 2, y - d / 2),
    [l, h] = s.b.world(x + w / 2, y + d / 2);
  (s.town.pools ??= []).push([Math.min(a, l), Math.min(c, h), Math.max(a, l), Math.max(c, h)]);
  s.b.flat(x, water, y, w, d, 'ff00ff', 'white', 0);
}
const flags = (b, x, y, z, q, c) => {
  b.stick([x, y, z], [x, y + 3.67, z], 0.044, shade, 0.027, 5);
  const at = (v, u) => [
    x + v * q,
    y + 2.04 + u * 1.49 + 0.167 * sin(v * 4),
    z + 0.12 * sin(v * 5 + u * 0.37)
  ];
  for (let j = 0; j < 4; j++) {
    const a = j * 0.263;
    ribbon(b, at, a, a + 0.263, c);
  }
  for (const t of [0, 0.47, 0.95]) b.tri(at(1.052, t), at(1.052, t + 0.041), at(1.39, t + 0.06), c);
};
function ribbon(b, at, a, v, c) {
  b.quad(at(a, 1), at(v, 1), at(v, 0), at(a, 0), tint(c, 0.79 + 0.24 * sin(v * 4)), 'weave');
  for (const h of [0.1, 0.85]) b.quad(at(a, h), at(a, h + 0.045), at(v, h + 0.045), at(v, h), ivory);
}

// Low flat-bottomed hulls support the crossing, or a mast with a cloth sail.
function hull(b, x, z, u, w, sail = false) {
  const rows = [
    [-1, 0.46, 0.96],
    [-0.64, 1, 0.596],
    [0.58, 1, 0.596],
    [1, 0.46, 0.85]
  ];
  for (let j = 0; j < 3; j++) {
    const p = (k, side, h) => [
      x + rows[k][1] * w * (h ? 1 : 0.73) * side,
      water + (h ? rows[k][2] : -0.24),
      z + rows[k][0] * u
    ];
    for (const d of sides) {
      b.quad(p(j, d, 1), p(j + 1, d, 1), p(j + 1, d, 0), p(j, d, 0), wood, 'boards');
      b.stick(p(j, d, 1), p(j + 1, d, 1), 0.057, bark, 0.057, 3);
    }
    b.quad(p(j, -1, 1), p(j + 1, -1, 1), p(j + 1, 1, 1), p(j, 1, 1), 'a67c52', 'boards');
    if (j !== 1) {
      const f = j ? 3 : 0;
      b.quad(p(f, -1, 1), p(f, 1, 1), p(f, 1, 0), p(f, -1, 0), bark, 'boards');
    }
  }
  if (sail) {
    b.stick([x, water + 0.56, z], [x, water + 6.977, z], 0.079, bark, 0.032);
    const point = (j, k) => [
      x + 0.19 * sin(k * PI) + 0.356 * sin(PI * j) + k * 1.987,
      water + 1.449 + 4.94 * j - 0.369 * k,
      z - k * 1.076
    ];
    for (let j = 0; j < 5; j++) {
      const f = j / 5;
      b.quad(
        point(f + 0.2, 0),
        point(f + 0.2, 1),
        point(f, 1),
        point(f, 0),
        j % 2 ? 'efe8d5' : 'e7d4b4',
        'weave'
      );
      b.stick(point(f, 0), point(f, 1), 0.031, wood, 0.024, 3);
    }
    for (const q of sides)
      b.stick([x, water + 6.64, z], [x, water + 0.71, z + q * u * 0.79], 0.017, wood, 0.018, 3);
    b.tri([x, water + 6.82, z], [x, water + 6.48, z], [x + 0.54, water + 6.29, z + 0.867], red);
  }
}

function bridge({ s, b, edge, stones, rng, ground, kind }) {
  const floats = kind === 'pontoon',
    granite = kind === 'stone',
    cascade = kind === 'falls';
  const deck = ground(middle),
    w = 2.548,
    rail = granite ? 'b9b09d' : floats ? red : wood;
  const p = granite ? 'stone' : 'timber';
  const span = halfSpan * 2;
  wet(s, middle, 0, span + 0.14, 54.61);
  // The deck starts on the very last vertex of the dirt road.
  b.box(middle, deck - 0.162, 0, span, 0.324, w * 2 + 0.137, granite ? '968c78' : '674832', p, false);
  const count = granite ? 10 : 52;
  for (let i = 0; i < count; i++) {
    const delta = span / count,
      x = start + (i + 0.5) * delta;
    if (granite) {
      for (let j = 0; j < 3; j++)
        b.flat(
          x,
          deck + 0.004,
          (j - 1) * 1.674,
          delta - 0.023,
          1.655,
          tint('c5bca5', 0.93 + rng() * 0.14),
          'stone'
        );
    } else b.flat(x, deck + 0.004, 0, delta - 0.014, w * 2, tint('b88c5a', 0.898 + rng() * 0.197), 'timber');
  }
  for (const d of sides) {
    const u = middle + d * halfSpan;
    b.box(
      u + d * 0.12,
      (deck + water) / 2 - 0.31,
      0,
      0.26,
      deck - water + 0.596,
      51.6,
      'baa68b',
      'stone',
      false
    );
    s.block(middle, d * 4.338, span + 0.28, 3.957);
    for (let k = 0; k < 2; k++) {
      const h = k === 0 ? 0.929 : 0.422;
      b.stick(
        [start - 0.218, deck + h, d * w],
        [end + 0.218, deck + h, d * w],
        granite ? 0.117 : k ? 0.046 : 0.078,
        rail,
        granite ? 0.117 : k ? 0.046 : 0.078,
        4,
        p
      );
    }
    for (let j = 0; j <= 8; j++) {
      const x = start + (span * j) / 8,
        z = d * w;
      const wide = granite ? 0.145 : 0.079;
      const base = deck - 0.257,
        cap = deck + (granite ? 1.239 : 1.099);
      b.stick([x, base, z], [x, cap, z], wide, rail, wide, 4, p);
      if (granite)
        b.turn(
          x,
          cap - 0.12,
          z,
          [
            [0.19, 0],
            [0.171, 0.157],
            [0.094, 0.221],
            [0.024, 0.378]
          ],
          'd0c8b5',
          'stone',
          5,
          false
        );
      else b.box(x, cap, z, 0.153, 0.091, 0.153, shade, 'timber', false);
      if (floats && j % 2 === 0)
        flags(b, x, deck + 1, z, j < 4 ? -1 : 1, (j / 2 + (d > 0)) % 2 ? red : '2f5983');
    }
    if (!floats) {
      for (const k of [-1, 1]) {
        const x = middle + (halfSpan - 0.22) * k;
        b.stick([x, deck, d * w], [x, deck + 2.66, d * w], 0.067, shade, 0.064);
        b.stick([x, deck + 2.53, d * (w + 0.139)], [x, deck + 2.53, d * (w - 0.547)], 0.044, wood);
        paperLight(b, x, deck + 1.848, d * (w - 0.394), 0.192);
      }
      for (let k = -2; k <= 2; k++) {
        const x = middle + k * 3.78;
        b.box(
          x,
          water + 0.557,
          1.963 * d,
          granite ? 0.656 : 0.29,
          1.879,
          granite ? 0.51 : 0.24,
          granite ? '917e67' : bark,
          p,
          false
        );
      }
    }
    for (let k = 0; k < 5; k++) {
      const z = (k - 2.31) * 9.232 + (rng() - 0.5) * 2.53;
      if (Math.abs(z) < 3) continue;
      rock(stones, u - d * 0.411, water - 0.517, z, 1.08 + rng() * 0.992, 0.76 + rng() * 0.96, 'granite', 5);
    }
  }
  if (floats) {
    for (let j = -3; j <= 3; j++) {
      const x = middle + j * 2.72;
      hull(b, x, 0, 5.38, 1.044);
      b.box(x, water + 0.77, 0, 1.028, 0.47, 5.43, wood, 'timber', false);
      for (const d of sides) {
        b.stick([x, water + 0.514, d * 5.149], [x, water + 1.327, d * 5.149], 0.097, bark, 0.078);
        b.stick([x, water + 1.02, 5.149 * d], [x + 1.05, deck + 0.35, d * 2.55], 0.037, 'b69464', 0.037, 3);
        b.stick([x, water + 1.02, 5.149 * d], [x - 1.05, deck + 0.35, d * 2.55], 0.037, 'b69464', 0.037, 3);
      }
    }
    for (const d of sides)
      b.stick([start, water + 0.923, 4.991 * d], [end, water + 0.923, 4.991 * d], 0.042, wood);
  } else if ([14, 15, 38].includes(edge.index)) {
    const z = (edge.index % 2 ? 1 : -1) * 9;
    for (let j = -4; j <= 4; j++) {
      const x = middle + 0.327 * j;
      b.stick(
        [x, water + 0.081, z - 2.872],
        [x, water + 0.081, z + 3.134 - rng() * 0.96],
        0.154,
        wood,
        0.147,
        5,
        'timber'
      );
    }
    for (const q of sides)
      b.stick(
        [middle - 1.44, water + 0.234, z + q * 1.883],
        [middle + 1.44, water + 0.234, z + q * 1.883],
        0.046,
        shade
      );
  } else hull(b, middle - 2.319, (edge.index % 2 ? 1 : -1) * 13.88, 3.38, 0.89, true);

  for (const d of sides)
    for (const q of sides) bank(b, stones, rng, middle + d * halfSpan, d, q, ground, granite);
  if (cascade) waterfall(b, stones, rng, edge.index % 2 ? -1 : 1);
}
function waterfall(b, stones, rng, d) {
  const z = 14.8 * d;
  const h = 9.83 + rng() * 2.23;
  for (let j = -3; j <= 3; j++)
    rock(
      stones,
      middle + j * 3.44,
      -1.8,
      z + (0.32 - 1.687 * Math.abs(j)) * d,
      2.91 + rng() * 1.122,
      j === 0 ? h + 2.72 : 9.84 + rng() * 6.87 + sin(j) * 2.7,
      'peak',
      5
    );
  rock(stones, middle, water - 1.72, z - d * 2.129, 3.162, h + 2.573, 'granite', 5);
  rock(stones, middle - 0.417, water - 1.229, z - d * 4.932, 2.58, 6.416, 'granite', 6);
  const cross = (f, w) => [
    middle + w * (1.169 + f * f * 1.081) + 0.406 * sin(f * 6.3),
    h - (h - water) * f,
    z - d * (2.23 + f * 5.74 + 0.92 * sin(PI * f))
  ];
  for (let j = 0; j < 18; j++) {
    const v = 0.13 + j / 21;
    const a = rng() * 0.15 - 0.97 + j * 0.104;
    const width = 0.022 + rng() * 0.15;
    const c = tint(j % 4 ? 'e7eeeb' : 'a3bdc8', 0.91 + rng() * 0.136);
    for (let k = 0; k < 5; k++) {
      const p = k * 0.2,
        q = p + 0.2;
      b.quad(cross(p, a), cross(p, a + width), cross(q, a + width), cross(q, a), c, 'paper');
    }
    const pt = cross(v, a);
    b.tri(
      pt,
      [pt[0] + 0.07, pt[1] + 0.093, pt[2] - 0.14 * d],
      [pt[0] + 0.163, pt[1] - 1.34, pt[2] - 0.112 * d],
      ivory
    );
  }
  for (let j = 0; j < 36; j++) {
    const x = middle + (rng() - 0.5) * 5.63;
    const y = water + 0.029 + rng() * 0.087;
    const v = z - d * (7.7 + 2.06 * rng());
    b.tri(
      [x, y, v - 0.278],
      [x + 0.554, y, v],
      [x, y + 0.18 * rng(), v + 0.362],
      j % 3 ? 'f9f6ef' : '99b4b6'
    );
  }
}

function shore({ s, b, edge, stones, rng, ground }) {
  const d = bankSide(edge);
  wet(s, middle, 15.28 * d, 2 * halfSpan + 0.12, 24.14);
  // Let walkers see down to the sea from the entire cliff path.
  const horizon = 32.1;
  for (const q of sides) {
    const x = middle + q * (halfSpan + 20.3);
    wet(s, x, d * (horizon + 3.8) * 0.5, 40.6, horizon - 3.8);
    for (let i = 0; i < 5; i++) {
      const u = x + q * (i * 7.08 - 13);
      const v = d * (horizon - 2.03 - 1.17 * sin(u * 1.38));
      rock(stones, u, water - 0.62, v, 1.12 + 0.81 * (i % 2), 1.54 + 0.83 * cos(i * 2.6), 'black', 5);
    }
    hull(b, x + q * 3.14, d * (18.52 + q * 0.92), 2.71, 0.824, true);
    // Scatter a second promontory where the water meets the edge of
    // the village apron. Its profile is different from the islets.
    for (let j = 0; j < 5; j++) {
      rock(
        stones,
        x + q * (18.3 + sin(j * 2.17) * 0.61),
        water - 0.98,
        d * (8.5 + j * 4.64),
        2.66,
        2.55 + sin(j * 2),
        'black',
        5
      );
    }
  }
  for (const q of sides) {
    const x = middle + q * halfSpan;
    b.box(
      x + 0.08 * q,
      (ground(x) + water) / 2 - 0.079,
      15.45 * d,
      0.194,
      ground(x) - water + 0.125,
      23.92,
      '857968',
      'stone',
      false
    );
    rock(stones, x, water - 0.56, 8 * d, 2.8, 3.29, 'black', 6);
    bank(b, stones, rng, x, q, d, ground, false);
    const gap = edge.index === 18 ? 1.44 : edge.index === 10 ? 3.208 : 4.852;
    hull(b, middle + q * 4.416, d * (12.6 + q * gap), 2.872 + q * 0.49, 0.879, true);
  }
  for (let j = -2; j <= 2; j++)
    rock(
      stones,
      middle + 4.408 * j,
      water - 0.423,
      (20 + rng() * 3.65) * d,
      2.12 + rng() * 0.89,
      1.32 + (edge.index === 18 ? 7.721 : 3.2) * rng(),
      'black',
      6
    );
  b.box(middle, water + 0.719, d * 3.582, halfSpan * 2 + 0.18, 1.758, 1.093, '71604c', 'stone', false);
  for (let j = -4; j <= 4; j++) {
    const x = middle + (j * halfSpan) / 4;
    b.stick(
      [x, ground(x) - 0.172, d * 3.59],
      [x, ground(x) + 0.94, d * 3.59],
      0.134,
      bark,
      0.101,
      5,
      'timber'
    );
    if (j < 4) {
      b.stick(
        [x, ground(x) + 0.772, d * 3.59],
        [x + halfSpan / 8, ground(x) - 0.145 + 0.772, d * 3.59],
        0.038,
        'aa875b'
      );
      b.stick(
        [x + halfSpan / 8, ground(x) - 0.145 + 0.772, d * 3.59],
        [x + halfSpan / 4, ground(x) + 0.772, d * 3.59],
        0.038,
        'aa875b'
      );
    }
  }
  s.block(middle, d * 4.986, halfSpan * 2 + 0.24, 3.264);
}

function gate({ s, b, edge, ground }) {
  const [x, z] = b.world(middle, 0);
  const h = ground(middle);
  const angle = frameFor(edge)[2];
  const northern = edge.index === 23 || edge.index === 45,
    colour = northern ? '425860' : red;
  s.frame(x, z, angle - PI * 0.5, h);
  for (const q of sides) {
    b.box(q * 6.742, 1.51, 0, 7.78, 4.12, 4.41, 'aa9d89', 'stone', false);
    for (let j = 0; j < 4; j++) {
      const t = q * (4.26 + 1.93 * j);
      b.box(t, 3.628, 0, 1.81, 0.96, 4.58, 'b9b4a8', 'stone', false);
      b.box(t, 4.16, 0, 1.94, 0.18, 4.71, northern ? 'efefe6' : '494442', 'roof', false);
    }
    flags(b, q * 6.446, 3.69, 0.346, q, q === 1 ? red : '34588a');
    s.block(q * 4.05, 0, 2.41, 4.413);
    for (const k of sides) {
      b.stick([q * 2.949, 0, k * 2.03], [q * 2.949, 6.019, k * 2.03], 0.249, colour, 0.191, 7, 'timber');
      b.stick([q * 2.398, 3.902, k * 1.708], [q * 2.398, 6.176, k * 1.708], 0.139, red, 0.113, 6, 'timber');
      b.stick([q * 2.901, 2.67, k * 2.039], [q * 1.792, 3.735, k * 2.039], 0.145, shade, 0.162, 4);
    }
    b.box(0, 3.982, 2.181 * q, 7.31, 0.518, 0.398, colour, 'timber', false);
    b.box(0, 4.238, 2.192 * q, 7.34, 0.137, 0.444, jade);
    b.box(0, 5.923, 2.306 * q, 7.57, 0.257, 0.352, jade);
    for (let j = -6; j <= 6; j++) b.box(j * 0.53, 6.018, 2.57 * q, 0.214, 0.171, 0.785, red, 'timber', false);
    inscription(b, '팔도길', 0, 5.614, q * 2.491, 2.332, 0.746, q < 0);
    for (const k of sides) paperLight(b, k * 2.23, 3.103, q * 2.318, 0.196);
  }
  b.box(0, 3.953, 0, 7.013, 0.476, 4.723, wood, 'boards');
  roof(b, 9.776, 6.217, 6.12, 2.328, false, true);
  for (let i = -2; i <= 2; i++) b.box(i * 1.121, 3.678, 0, 0.195, 0.22, 4.248, wood, 'timber');
  for (let i = -1; i <= 1; i++) b.box(0, 3.498, i * 1.85, 6.023, 0.193, 0.214, colour, 'timber');
  (s.town.roofShade ??= []).push([x, z, edge.dir ? 2.193 : 2.803, edge.dir ? 2.803 : 2.193, 'stone']);
  s.frame(...frameFor(edge));
}

function field({ b, edge, ground, kind, rng }) {
  const tea = kind === 'tea';
  for (const d of sides) {
    // Every ledge bends with the hillside. The front is a packed earth riser.
    const p = (x, j, k, h = 0) => [
      x,
      ground(x) + 0.127 + j * 0.939 + h,
      bend(edge, x) + d * (4.825 + j * 2.624 + k)
    ];
    const t = tea ? '706a38' : '99764b';
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 13; k++) {
        const l = middle - 15.113 + 2.325 * k,
          r = l + 2.325;
        b.quad(
          p(l, j, 0, -1.08),
          p(r, j, 0, -1.08),
          p(r, j, 0),
          p(l, j, 0),
          tint(t, 1 + 0.136 * sin(j + k)),
          'earth'
        );
        b.quad(p(l, j, 0), p(r, j, 0), p(r, j, 2.73), p(l, j, 2.73), tea ? '9a9b59' : 'd8a545', 'earth');
        if (tea) {
          for (let n = 0; n < 2; n++) {
            const u = 0.293 + 1.247 * n;
            const c = tint(j % 2 ? '52662c' : '627f3a', 1 + 0.12 * rng());
            const top = 0.571 + 0.22 * rng();
            const row = (x, v) => p(x, j, u + v[0], v[1] + 0.073 * cos(x * 3.52));
            const shape = [
              [0, -0.14],
              [0.084, top * 0.713],
              [0.367, top],
              [0.821, top * 0.954],
              [1.129, top * 0.41]
            ];
            for (let q = 1; q < shape.length; q++)
              b.quad(
                row(l, shape[q - 1]),
                row(r, shape[q - 1]),
                row(r, shape[q]),
                row(l, shape[q]),
                tint(c, [1, 0.85, 1.11, 1.185, 0.94][q]),
                'paper'
              );
          }
        } else {
          for (const v of [0.43, 1.613]) {
            const h = 0.841 + rng() * 0.224;
            leaves(
              b,
              3,
              p(l, j, v, h),
              p(r + 0.11, j, v, h),
              p(r, j, v, -0.063),
              p(l, j, v, -0.063),
              j % 2 ? 'ffdd97' : 'f1c765'
            );
            leaves(
              b,
              4,
              p(r + 0.468, j, v + 0.52, h * 0.91),
              p(l, j, v + 0.536, h * 1.03),
              p(l, j, v + 0.33),
              p(r, j, v + 0.17),
              'ffe688'
            );
          }
        }
      }
    }
    if (!tea) {
      const x = middle + 4 * d - 0.793,
        z = bend(edge, x) + d * 5.29,
        y = ground(x);
      b.stick([x, y, z], [x, y + 2.9, z], 0.069, wood);
      b.stick([x - 1.45, y + 2.097, z], [x + 1.45, y + 2.104, z], 0.054, wood);
      b.turn(
        x,
        y + 2.146,
        z,
        [
          [0.256, 0],
          [0.301, 0.333],
          [0.137, 0.546]
        ],
        straw,
        'weave',
        7
      );
      b.turn(
        x,
        y + 2.532,
        z,
        [
          [0.613, 0],
          [0.202, 0.237],
          [0.023, 0.521]
        ],
        'b78c49',
        'weave',
        8,
        false
      );
      b.turn(
        x,
        y + 0.739,
        z,
        [
          [0.53, 0],
          [0.292, 0.87],
          [0.46, 1.37],
          [0.113, 1.51]
        ],
        '576f85',
        'weave',
        7,
        false
      );
      for (const sign of sides)
        b.quad(
          [x + sign * 0.29, y + 2.092, z],
          [x + sign * 1.163, y + 2.096, z],
          [x + sign * 1.109, y + 1.519, z - 0.1],
          [x + sign * 0.26, y + 1.672, z - 0.164],
          '627e94',
          'weave'
        );
    }
  }
}

// A few crooked trunks make a canopy over the traveller. Leaves are dry
// brushed on angled planes, the silhouette holds when viewed from below.
function avenue({ b, edge, ground, rng, kind }) {
  const flower = kind === 'blossom',
    fruit = kind === 'fruit',
    snow = kind === 'snow',
    reed = kind === 'bamboo';
  const count = reed ? 15 : fruit ? 4 : 6;
  for (const d of sides)
    for (let j = 0; j < count; j++) {
      const x = middle - 12.82 + ((j + rng() * 0.59) * 26) / count;
      const z = bend(edge, x) + d * (5.08 + 1.627 * rng());
      const h = ground(x);
      const r = (reed ? 5.453 : 3.954) + 2.524 * rng();
      const lean = 2.38 + rng() * 2.723;
      const sway = (rng() - 0.5) * 3.13;
      const trunk = (m) => [x + sway * m, h + m * r, z - d * m * m * lean];
      const c = reed ? '5f7140' : fruit ? '56301d' : '463729';
      for (let k = 0; k < 3; k++)
        b.stick(
          trunk(k ? k * 0.389 : -0.16),
          trunk((k + 1) * 0.389),
          reed ? 0.089 : 0.338 - k * 0.082,
          c,
          reed ? 0.076 : 0.256 - k * 0.082,
          reed ? 4 : 5,
          'timber'
        );
      if (reed) {
        for (let k = 1; k < 9; k++) {
          const a = trunk(0.126 * k);
          b.tri([a[0] - 0.105, a[1], a[2]], [a[0] + 0.11, a[1], a[2]], trunk(0.126 * k + 0.016), 'bdab73');
        }
      }
      const arms = reed ? 3 : 6;
      for (let k = 0; k < arms; k++) {
        const q = k % 2 ? 1 : -1;
        const a = trunk(0.63 + (0.52 * k) / arms);
        const span = 1.27 + rng();
        const u = a[0] + q * span,
          y = a[1] + rng() * 0.66 + (k === 0 ? -0.39 : 0.16);
        const v = a[2] - d * (1.64 * sin(k * 2.3) + 0.269);
        const tip = [u, y, v];
        b.stick(a, tip, reed ? 0.026 : 0.127, c, 0.018, 3);
        const colour = flower
          ? ['d57287', 'f7aaca', 'e9b5ad', 'fcddd8'][(edge.index + k) % 4]
          : fruit
            ? k % 2
              ? '833e20'
              : 'b6552b'
            : reed
              ? '607743'
              : k % 2
                ? '335d50'
                : '374a3d';
        const dab = (y, col, w, hh) => {
          if (flower || fruit) b.panel(u, y, v, w * 1.52, hh * 1.39, col, 'maple');
          const side = reed ? 0 : 2;
          if (!reed) {
            b.quad(
              [u - 0.128 * w, y + 0.542 * hh, v + w],
              [u + 0.381 * w, y + 0.56 * hh, v - w],
              [u + 0.477 * w, y - 0.349 * hh, v - 0.693 * w],
              [u + 0.054 * w, y - 0.427 * hh, v + 0.891 * w],
              col,
              flower || fruit ? 'maple' : 'pine'
            );
          }
          const a = v + q * w * 0.56;
          leaves(
            b,
            side,
            [u - 0.62 * w, y + 0.72 * hh, v],
            [u + 0.75 * w, y + 0.354 * hh, a],
            [u + 0.95 * w, y - 0.719 * hh, a],
            [u - 0.87 * w, y - 0.44 * hh, v],
            col
          );
          b.quad(
            [u - w, y + 0.055, v - 0.36 * w],
            [u + w, y + 0.22, v - 0.54 * w],
            [u + w * 0.62, y + 0.04, v + 0.692 * w],
            [u - w * 0.45, y - 0.193, v + 0.71 * w],
            col,
            flower || fruit ? 'maple' : 'pine'
          );
        };
        dab(y, colour, reed ? 1.531 : 2.379, 1.54);
        if (snow) dab(y + 0.348, 'fffaf1', 2.22, 0.76);
        if (fruit) {
          for (let m = 0; m < 3; m++) {
            const xx = u + (rng() - 0.5) * 1.62,
              zz = v + (rng() - 0.5) * 1.153,
              low = y - rng() * 0.68 - 0.347;
            b.stick(tip, [xx, low, zz], 0.023, bark, 0.009, 3);
            b.turn(
              xx,
              low - 0.243,
              zz,
              [
                [0.052, 0],
                [0.182, 0.113],
                [0.13, 0.258],
                [0.061, 0.284, '635223']
              ],
              m ? 'fe5b17' : 'ce3214',
              'paper',
              4,
              false
            );
          }
        }
      }
    }
}

function laundry({ b, edge, ground, kind }) {
  const fish = kind === 'dry';
  const palette =
    edge.index === 3
      ? ['f7f3e5', 'e7ceb1', 'fffce6', 'd7dfd5']
      : ['c64835', 'f2dca8', '365973', 'c4c87f', '9c565e'];
  for (const d of sides) {
    for (let j = -2; j < 2; j++) {
      const x = middle + j * 5.521;
      const pos = (v, h = 0, q = 0) => {
        const t = x + 5.521 * v;
        return [t, ground(t) + h, bend(edge, t) + d * (5.201 + q)];
      };
      for (const k of j === 1 ? [0, 1] : [0]) {
        b.stick(pos(k, -0.42), pos(k, 2.974), 0.117, bark, 0.094, 5, 'timber');
        b.stick(pos(k, 2.214, -0.329), pos(k, 2.214, 0.66), 0.086, bark, 0.069, 5);
      }
      b.stick(pos(0, 2.278), pos(0.51, 2.278), 0.091, wood, 0.09);
      b.stick(pos(0.51, 2.278), pos(1, 2.278), 0.091, wood, 0.09);
      if (fish) {
        for (let k = 0; k < 8; k++) {
          const a = (k + 0.583) / 8;
          for (const sign of sides) {
            const p = (u, w) => pos(a + u * 0.021, 2.26 - w, sign * (0.09 + w * 0.073) + 0.111 * sin(k));
            b.tri(p(-1.246, 0.186), p(1.167, 0.179), p(0, 0), '956a3b');
            b.tri(p(-1, 0.793), p(1, 0.781), p(0, 0.13), k % 3 ? 'c4925a' : 'c4a579');
            b.tri(p(-1, 0.793), p(1, 0.781), p(-0.29, 1.142), '6c5033');
            b.tri(p(-0.766, 0.79), p(0.029, 0.741), p(0.34, 0.31), 'e4cea3');
          }
        }
      } else
        for (let k = 0; k < 4; k++) {
          const p = (u, v) =>
            pos(
              (k + 0.124 + u * 0.784 + 0.24 * v * v) / 4,
              2.39 - v * (1.833 + 0.122 * sin(j + k)),
              0.14 * cos(u * 7 + k) + v * v * 0.544 * sin(k * j + 2)
            );
          const c = palette[(k + 5 + j + edge.index) % palette.length];
          for (let m = 0; m < 4; m++) {
            const a = m * 0.25,
              n = a + 0.25;
            for (const v of [0, 0.5])
              b.quad(
                p(a, v),
                p(n, v),
                p(n, v + 0.5),
                p(a, v + 0.5),
                tint(c, [0.941, 1.032, 0.823, 0.991][m]),
                'weave'
              );
          }
        }
    }
  }
}

function pass({ b, edge, ground, stones, rng }) {
  for (const d of sides) {
    for (let j = -2; j <= 2; j++) {
      const x = middle + j * 5.134;
      const z = bend(edge, x);
      const y = ground(x);
      const r = 2.729 + rng();
      rock(stones, x, y - 1.759, z + d * (r + 6.1), r, 9.12 + rng() * 10.2, 'peak', 6);
    }
    for (let j = 0; j < 3; j++) {
      const x = middle + (j * 2.34 - 2.82) * d;
      const z = bend(edge, x) + d * (4.62 + rng() * 0.586);
      const h = ground(x) - 0.114;
      const steps = 4 + j * 2;
      for (let k = 0; k < steps; k++) {
        const y = h + k * 0.309,
          r = 0.738 - (k / steps) * 0.622;
        b.turn(
          x + 0.071 * cos(k * 1.676),
          y,
          z,
          [
            [r * 0.86, 0],
            [r, 0.181],
            [r * 0.777, 0.339]
          ],
          k % 2 ? 'ae9987' : '89786a',
          'stone',
          5
        );
      }
    }
  }
}

export function vignette(s, edge) {
  const rng = random(edge.seed + 5217);
  const b = s.frame(...frameFor(edge));
  const ground = (x) => level(edge, x) + 0.039;
  const kind = edge.kind;
  const stones = {
    b,
    rand: rng,
    pick: (items) => items[Math.floor(rng() * items.length)],
    town: { snow: edge.index === 25 }
  };
  const scene = { s, b, edge, stones, rng, ground, kind };
  if (isSpan(kind)) bridge(scene);
  else if (kind === 'gate') gate(scene);
  else if (kind === 'coast') shore(scene);
  else if (kind === 'grain' || kind === 'tea') field(scene);
  else if (kind === 'dry' || kind === 'cloth') laundry(scene);
  else if (kind === 'crag') pass(scene);
  else avenue(scene);
}

// Place reeds and washed-out sloping banks between the end of the terrain
// grid and the water. From a boat there must be no exposed edge to the mesh.
function bank(b, stones, rng, x, d, q, ground, reeds) {
  const g = ground(x);
  const line = (z, k) => [
    x + d * [1.827, 0.442, -1.541 - 0.832 * cos(z * 0.678)][k],
    [g + 0.203 + Math.max(0, Math.min(0.91, (z - 7) * 0.37)), g + 0.08, water - 0.26][k],
    z * q
  ];
  for (let i = 0; i < 10; i++) {
    const t = 3.85 + i * 2.25,
      v = t + 2.25;
    for (let k = 0; k < 2; k++)
      b.quad(line(t, k), line(v, k), line(v, k + 1), line(t, k + 1), k ? 'a79c77' : '8d9065', 'earth');
    if (i % 2) {
      const z = q * (t + 0.502);
      rock(stones, x - d * 1.034, water - 0.42, z, 1.254 + rng() * 0.761, 1.16 + rng() * 1.516, 'granite', 5);
    }
    if (reeds || i % 2) {
      const z = q * (t + 1.12);
      for (const t of [-1, 1]) {
        const h = g + 0.762 + rng() * 1.331;
        const u = x - d * 0.168;
        leaves(
          b,
          1,
          [u - 0.682, h, z - 1.072 * q],
          [u + 0.618, h, z + 1.127 * q],
          [u + 0.741, water + 0.122, z + 0.724 * q],
          [u + 0.241 * t, water + 0.156, z - 0.822 * q],
          'd8bb82'
        );
      }
    }
    if (i === 2 || i === 6) {
      const u = x + d * 0.915,
        z = q * (t + 0.33);
      const crown = [u - 1.841 * d, g + 5.743, z + 0.221];
      b.stick([u, g - 0.405, z], crown, 0.281, bark, 0.081, 5, 'timber');
      for (let k = 0; k < 6; k++) {
        const y = g + 2.526 + 0.529 * k,
          dx = u - 1.825 * d + (k % 2 ? -1 : 1) * 1.382,
          dy = z + 1.319 * sin(k * 3.55);
        b.stick([u - (y - g) * 0.321 * d, y, z], [dx, y + 0.668, dy], 0.086, bark, 0.039, 3);
        b.panel(dx, y + 0.831, dy, 4.39, 2.24, pine, 'pine');
        leaves(
          b,
          2,
          [dx - 0.57, y + 1.58, dy - 2.157],
          [dx + 0.69, y + 1.367, dy + 2.176],
          [dx + 0.77, y - 0.438, dy + 2.413],
          [dx - 0.584, y + 0.015, dy - 1.786],
          pine
        );
      }
    }
  }
}
