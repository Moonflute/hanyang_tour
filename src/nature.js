// Vegetation and ink-painted figures cut from the texture atlas.
import { TAU, sin, cos, PI, tint, mix, InkBatch } from './geometry.js';

export function tree(scene, x, z, height, maple = false, lean = 0.12, palette = null) {
  const { b: batch, rand, pick } = scene;
  const wood = pick(['403a32', '504336', '363431']);
  const foliage = pick(palette ?? (maple ? ['d45633', 'c64a2b', 'd05a35'] : ['525849', '3e4a44', '596256', '444c43']));
  const branch = (m, f, E, y) => {
    batch.stick(m, f, E, wood, y, 6, 'timber');
    if (E < 0.06) return;
    const v = rand() * TAU;
    batch.stick(
      [m[0] + E * 0.94 * sin(v), m[1], m[2] + E * 0.94 * cos(v)],
      [f[0] + y * 0.89 * sin(v), f[1], f[2] + y * 0.89 * cos(v)],
      E * 0.12,
      '252620',
      y * 0.046,
      3
    );
  };
  const leaves = (m, f) => {
    for (let y = 0; y < 3; y++) {
      const v = (rand() - 0.5) * 1.91 + (y === 2 ? PI * 0.49 : 0);
      const b = f * (0.58 + rand() * 0.53);
      const A = b * (maple ? 0.64 : 0.26);
      const R = cos(v) * b;
      const D = sin(v) * b;
      const S = m[0] + (rand() - 0.5) * f;
      const M = m[2] + (rand() - 0.5) * f;
      const P = m[1] + (rand() - 0.21) * f * 0.43;
      const I = (rand() - 0.51) * A * 0.41;
      const O = tint(foliage, rand() * 0.66 + 0.81);
      batch.quad(
        [S - R, P + A - I, M - D],
        [S + R, P + A + I, M + D],
        [S + R, P - A + I, M + D],
        [S - R, P - A - I, M - D],
        O,
        maple ? 'maple' : 'pine'
      );
    }
  };
  let p = [x, 0, z];
  let g = rand() * PI;
  const _ = maple ? 7 : 9;
  for (let m = 1; m <= _; m++) {
    let f = m / _;
    const E = [
      x + lean * height * f + sin(f * 7) * height * 0.04,
      height * f,
      z + sin(f * 9) * height * 0.041
    ];
    const y = height * (0.035 * (1 - f) + 0.004);
    branch(p, E, y + 0.027, y);
    if (f > 0.31)
      for (let v = 0; v < 2; v++) {
        g += 1.31 + rand() * 1.244;
        const b = (1 - f * 0.71) * height * (0.34 + rand() * 0.26);
        const A = [
          E[0] + sin(g) * b * 0.46,
          E[1] + (0.03 + rand() * 0.12) * height,
          E[2] + cos(g) * b * 0.46
        ];
        branch(E, A, y * 0.75, y * 0.49);
        for (let R = -1; R <= 1; R++) {
          const D = g + R * 0.77;
          const S = b * (0.4 + rand() * 0.43);
          const M = [
            A[0] + sin(D) * S,
            A[1] + S * ((maple ? 0.53 : 0.14) + rand() * 0.38),
            A[2] + cos(D) * S
          ];
          const P = [mix(A[0], M[0], 0.61), mix(A[1], M[1], 0.36), mix(A[2], M[2], 0.5)];
          branch(A, P, y * 0.42, y * 0.21);
          branch(P, M, y * 0.24, 0.006);
          leaves(M, height * (maple ? 0.146 : 0.155));
          if (R === 0) {
            leaves(P, height * 0.118);
          }
        }
      }
    p = E;
  }
  leaves(p, height * 0.19);
  scene.shadow(x, z, height * 0.96, height * 0.79, 0.32);
  scene.shadow(x, z, height * 0.37, height * 0.24, 0.51);
  scene.block(x, z, height * 0.063, height * 0.065);
}

export function grass(scene, x, z, height = 0.32) {
  const { b: batch, rand, pick } = scene;
  for (let o = 0; o < 18; o++) {
    const l = rand() * TAU;
    const c = rand() * 0.27;
    const h = x + sin(l) * c;
    const d = z + cos(l) * c;
    const u = sin(l) * height * (0.22 + rand() * 0.7);
    const p = cos(l) * height * 0.31;
    const g = height * (0.19 + rand() * 0.88);
    const _ = 0.019;
    const m = pick(['655e46', '433e30', '797555', '999069', '4b4a39']);
    batch.tri([h - _, 0, d - _], [h + _, 0, d + _], [h + u, g, d + p], m);
  }
  scene.shadow(x, z, 1.21, 0.631, 0.3);
}
const silhouettes = [
  [
    5,
    181,
    253,
    897,
    [
      [181, 5, 250],
      [586, 5, 253],
      [897, 5, 253]
    ]
  ],
  [
    254,
    211,
    503,
    895,
    [
      [211, 254, 477],
      [472, 254, 477],
      [565, 254, 495],
      [759, 254, 507],
      [895, 254, 507]
    ]
  ],
  [
    478,
    231,
    776,
    892,
    [
      [231, 479, 777],
      [470, 479, 777],
      [567, 501, 777],
      [755, 510, 777],
      [892, 509, 777]
    ]
  ],
  [
    777,
    205,
    1024,
    893,
    [
      [205, 777, 1026],
      [893, 777, 1026]
    ]
  ],
  [
    1026,
    179,
    1264,
    889,
    [
      [179, 1026, 1264],
      [889, 1026, 1264]
    ]
  ],
  [
    1263,
    176,
    1535,
    899,
    [
      [176, 1263, 1535],
      [899, 1263, 1535]
    ]
  ]
];

export function person(scene, x, z, index, flip = 1, scale = 1) {
  const [left, top, right, bottom, rows] = silhouettes[index];
  const height = [1.82, 1.56, 1.76, 1.69, 1.77, 1.84][index] * scale;
  const batch = new InkBatch();
  const unit = height / (bottom - top);
  for (let _ = 0; _ < rows.length - 1; _++) {
    const [m, f, E] = rows[_];
    const [y, v, b] = rows[_ + 1];
    const A = (D) => flip * (D - (right + left) * 0.5) * unit;
    const R = (D, S) => [(D - 3) / 1530, (S - 3) / 1018];
    batch.quad(
      [A(f), (bottom - m) * unit, 0],
      [A(E), (bottom - m) * unit, 0],
      [A(b), (bottom - y) * unit, 0],
      [A(v), (bottom - y) * unit, 0],
      'fffefa',
      'people',
      [R(f, m), R(E, m), R(b, y), R(v, y)]
    );
  }
  const g = scene.painting.add(batch);
  g.position.set(x, -0.009, z);
  scene.figures.push(g);
  scene.shadow(x, z, 1.66, 0.87, 0.45);
  scene.shadow(x, z, 0.75, 0.487, 0.62);
  scene.block(x, z, 0.458, 0.377);
}
