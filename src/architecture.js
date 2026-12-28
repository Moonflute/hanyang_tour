// Timber framing, curved roofs, shop signs and market displays.
import { ornament, motif, lintel, doorstep } from './life/ornaments.js';
import { mix, sin, PI, cos, tint, TAU } from './geometry.js';

const black = '262523';
const tile = '999c9d';
const stone = 'dfdacd';
const warm = '8b715d';
const timber = '50463c';
const { abs, min } = Math;

export function roof(batch, width, depth, base, rise, monument = false, simple = false) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const flare = Math.min(0.74, width * 0.068) * (monument ? 1.19 : 1);
  const ridge = Math.max(width * 0.45, width - depth * 0.67) / 2;
  const col = monument ? '8b9094' : tile;
  // A street roof keeps each exposed round end on its front edge.
  // The less visible slopes use the same outline and a smaller tile grid.
  const edges = [];
  const corner = (_, m) => {
    const f = _ === 0 || _ === 3 ? -1 : 1;
    const E = _ < 2 ? 1 : -1;
    return [f * mix(halfWidth, ridge, m), base + rise * (0.28 * m + 0.72 * m * m), E * halfDepth * (1 - m)];
  };
  for (let _ = 0; _ < 4; _++) {
    const m = _ % 2 ? depth : width;
    const plain = simple === 'street' ? _ !== 0 : simple;
    const f = Math.max(4, Math.round(m / (plain ? 1.24 : 0.98)));
    const E = (v, b, A = 0) => {
      const R = corner(_, b);
      const D = corner((_ + 1) % 4, b);
      const S = Math.pow(abs(v * 2 - 1), 3.1);
      const M = flare * mix(S, 1, b) * (1 - b * 0.6);
      return [mix(R[0], D[0], v), R[1] + M + A, mix(R[2], D[2], v)];
    };
    for (let v = 0; v < f; v++) {
      const b = v / f;
      const A = (v + 1) / f;
      const R = plain ? 3 : 6;
      for (let D = 0; D < R; D++) {
        const S = D / R;
        const M = (D + 1) / R;
        batch.quad(E(b, M), E(A, M), E(A, S), E(b, S), col, 'roof', [
          [0, 1 - M],
          [1, 1 - M],
          [1, 1 - S],
          [0, 1 - S]
        ]);
      }
      for (const [D, S, M] of [
        [0.016, -0.075, '302f2d'],
        [-0.075, -0.113, 'c6b9a4'],
        [-0.113, -0.22, '433e38']
      ])
        batch.quad(E(b, 0, D), E(A, 0, D), E(A, 0, S), E(b, 0, S), M, 'timber');
      batch.quad(
        E(A, 0, -0.212),
        E(b, 0, -0.212),
        [0, base + 0.37, 0],
        [0, base + 0.37, 0],
        '3d362e',
        'boards'
      );
      if (!plain || monument)
        for (let D = 0; D < 4; D++) {
          const S = (v + D * 0.25 + 0.08) / f;
          const M = E(S, 0, -0.02);
          const P = [sin((_ * PI) / 2), 0, cos((_ * PI) / 2)];
          const I = P[2] * 0.079;
          const O = P[0] * 0.079;
          const X = M[0] + P[0] * 0.015;
          const G = M[2] + P[2] * 0.015;
          batch.quad(
            [X - I, M[1] + 0.071, G + O],
            [X + I, M[1] + 0.071, G - O],
            [X + I, M[1] - 0.071, G - O],
            [X - I, M[1] - 0.071, G + O],
            monument || _===0 ? 'efefef' : '393735',
            'disc'
          );
          if (monument || _===0) motif(batch,'end');
          const z = E(S, 0, -0.176);
          if (D % 2 === 0) {
            batch.stick(z, [z[0] * 0.65, base + 0.04, z[2] * 0.65], 0.069, '82715d', 0.087, 4);
          }
          batch.quad(
            [X - I * 0.65, z[1] + 0.05, G + O * 0.65],
            [X + I * 0.65, z[1] + 0.05, G - O * 0.65],
            [X + I * 0.65, z[1] - 0.05, G - O * 0.65],
            [X - I * 0.65, z[1] - 0.05, G + O * 0.65],
            'c2b499',
            'disc'
          );
        }
    }
    edges.push(E(0, 0));
    for (let v = 0; v < 6; v++) {
      const b = E(0, v / 6, 0.035);
      const A = E(0, (v + 1) / 6, 0.035);
      batch.stick(b, A, 0.131, black, 0.133, 6);
      b[1] += 0.105;
      A[1] += 0.105;
      batch.stick(b, A, 0.043, '88847b', 0.038, 4);
    }
    let y = E(0, 0, 0.038);
    batch.stick(y, [y[0] * 1.034, y[1] + 0.216, y[2] * 1.044], 0.133, '34332e', 0.025, 6);
  }
  const g = base + rise + flare * 0.4;
  batch.box(0, g + 0.023, 0, ridge * 2 + 0.19, 0.22, 0.23, '393834');
  batch.box(0, g + 0.1, 0, ridge * 2 + 0.24, 0.065, 0.265, 'a8a090');
  for (const _ of [-1, 1]) {
    const m = _ * ridge;
    batch.stick([m, g, 0], [m + _ * 0.26, g + 0.26, 0], 0.17, black, 0.086, 6);
    if (monument)
      for (const f of edges.filter((E) => E[0] * _ > 0))
        for (let E = 1; E < 5; E++) {
          const y = E * 0.085;
          const v = mix(f[0], m, y);
          const b = f[2] * (1 - y);
          const A = f[1] - 0.27 * y + rise * (0.28 * y + 0.72 * y * y) + 0.1;
          batch.stick([v, A, b], [v + 0.056 * _, A + 0.096 + E * 0.032, b], 0.097, black, 0.046, 5);
        }
  }
}

export function lantern(batch, x, y, z, radius = 0.206) {
  const [worldX, worldZ] = batch.world(x, z);
  (batch.lamps ??= []).push([worldX, y + batch.base, worldZ, radius]);
  batch.stick([x, y + 0.24, z], [x, y + 0.7, z], 0.013, black);
  batch.turn(
    x,
    y - radius * 1.45,
    z,
    [
      [radius * 0.52, 0],
      [radius * 0.76, 0.08 * radius],
      [radius, 0.52 * radius],
      [radius, 2.13 * radius],
      [0.75 * radius, 2.5 * radius],
      [0.6 * radius, 2.56 * radius]
    ],
    'fff1dc',
    'lantern',
    14
  );
  for (const o of [-1.44, 1.04])
    batch.turn(
      x,
      y + radius * o,
      z,
      [
        [radius * 0.68, 0],
        [radius * 0.68, radius * 0.22]
      ],
      '302d28',
      'white',
      12
    );
  batch.stick([x, y - 1.42 * radius, z], [x, y - 1.9 * radius, z], 0.021, '693625', 0.009, 5);
  batch.stick([x, y - 1.9 * radius, z], [x, y - 2.81 * radius, z], 0.024, 'af3c26', 0.047, 6);
}

function bracket(batch, x, y, z, width, monument) {
  batch.box(x, y - 0.125, z, width, 0.18, 0.49, monument ? '6d7970' : warm, 'timber');
  batch.box(x, y + 0.04, z + 0.06, width * 1.59, 0.14, 0.48, monument ? 'a88564' : '92806c', 'timber');
  batch.box(x, y + 0.18, z, width * 2.36, 0.14, 0.64, monument ? '66736b' : timber, 'timber');
}

function banner(batch, x, y, mark, distance = 1.43) {
  batch.stick([x, y + 0.66, -0.11], [x, y + 0.66, distance + 0.11], 0.047, timber, 0.039, 6);
  batch.stick([x, y + 0.34, 0], [x, y + 0.66, 0.58], 0.033, timber);
  const s = distance - 0.38;
  for (const a of [-1, 1])
    batch.stick([x, y + 0.67, s + a * 0.289], [x, y + 0.53, s + a * 0.289], 0.016, black);
  for (let a = 0; a < 5; a++) {
    const o = (u) => [x + sin(u * 0.8) * 0.053 - u * u * 0.004, y + 0.57 - u * 0.267];
    const [l, c] = o(a);
    const [h, d] = o(a + 1);
    batch.quad(
      [l, c, s - 0.354],
      [l, c, s + 0.354],
      [h, d - 0.013, s + 0.354],
      [h, d, s - 0.354],
      'fff8e9',
      mark,
      [
        [0, a / 5],
        [1, a / 5],
        [1, (a + 1) / 5],
        [0, (a + 1) / 5]
      ]
    );
  }
  batch.stick([x - 0.138, y - 0.766, s - 0.38], [x - 0.138, y - 0.79, s + 0.38], 0.02, timber);
}

function awning(batch, x, y, width, col) {
  for (let a = 0; a < 8; a++) {
    const o = (l, c, h = 0) => [
      x + (l / 8 - 0.5) * width,
      y - 0.37 * c - 0.13 * sin((PI * l) / 8) * c - 0.098 * sin(PI * c) - h,
      0.12 + 1.82 * c
    ];
    for (let l = 0; l < 4; l++) {
      const c = l / 4;
      const h = (l + 1) / 4;
      batch.quad(o(a, c), o(a + 1, c), o(a + 1, h), o(a, h), col, 'awning', [
        [a / 8, c],
        [(a + 1) / 8, c],
        [(a + 1) / 8, h],
        [a / 8, h]
      ]);
    }
    batch.quad(o(a, 1), o(a + 1, 1), o(a + 1, 1, 0.24), o(a, 1, 0.23), tint(col, 0.88), 'awning', [
      [a / 8, 0.7],
      [(a + 1) / 8, 0.7],
      [(a + 1) / 8, 1],
      [a / 8, 1]
    ]);
  }
  for (const a of [x - width / 2, x + width / 2]) {
    batch.stick([a, 0, 1.93], [a, y - 0.232, 1.93], 0.045, warm, 0.036, 6);
    batch.stick([a, y - 0.38, 1.93], [a, y, 0.12], 0.038, timber);
  }
}

export function crock(batch, x, y, z, height, radius, col) {
  const sides = radius < 0.19 ? 8 : radius < 0.31 ? 10 : 12;
  const profile = [
    [0.6, 0],
    [0.81, 0.17],
    [0.99, 0.5],
    [1, 0.64],
    [0.9, 0.79],
    [0.59, 0.92],
    [0.6, 0.95],
    [0.67, 0.97],
    [0.68, 1]
  ];
  batch.turn(
    x,
    y,
    z,
    profile.map(([l, c]) => [radius * l, height * c]),
    col,
    'paper',
    sides,
    false
  );
  batch.turn(
    x,
    y + height,
    z,
    [
      [radius * 0.82, 0],
      [radius * 0.8, height * 0.049],
      [radius * 0.45, height * 0.082],
      [radius * 0.41, height * 0.11]
    ],
    tint(col, 0.73),
    'white',
    sides
  );
  for (const l of [0.43, 0.74]) {
    const c = radius * (l > 0.5 ? 0.954 : 0.963);
    batch.turn(
      x,
      y + height * l,
      z,
      [
        [c, 0],
        [c, 0.015]
      ],
      tint(col, 1.41),
      'white',
      sides,
      false
    );
  }
  batch.stick(
    [x - 0.48 * radius, y + height * 0.57, z + 0.9 * radius],
    [x - 0.436 * radius, y + height * 0.71, z + 0.864 * radius],
    radius * 0.057,
    'c2ab8e',
    radius * 0.023
  );
}

function basket(scene, x, y, z, radius, mark) {
  const { b: batch, rand } = scene;
  batch.turn(
    x,
    y,
    z,
    [
      [radius * 0.7, 0],
      [radius, radius * 0.62],
      [radius * 1.036, radius * 0.671],
      [radius * 1.039, radius * 0.751]
    ],
    'ebd6b8',
    'weave',
    12
  );
  if (mark === '米') {
    batch.turn(
      x,
      y + radius * 0.75,
      z,
      [
        [radius * 0.97, 0],
        [radius * 0.65, radius * 0.23],
        [radius * 0.14, radius * 0.34]
      ],
      'e8dfcb',
      'paper',
      12
    );
    return;
  }
  const herbs = mark === '藥';
  for (let c = 0; c < 2; c++) {
    const h = c ? 4 : 8;
    for (let d = 0; d < h; d++) {
      const u = (TAU * d) / h + 0.11 * rand();
      const p = c ? 0.37 : 0.73;
      const g = x + sin(u) * radius * p;
      const _ = z + cos(u) * radius * p;
      const m = radius * (rand() * 0.05 + 0.205);
      const f = y + radius * (0.65 + c * 0.27);
      const E = herbs ? '838165' : mark === '茶' ? 'b39052' : 'cb6738';
      batch.turn(
        g,
        f,
        _,
        [
          [m * 0.48, 0],
          [m, m * 0.62],
          [0.86 * m, 1.45 * m],
          [m * 0.46, m * 1.71]
        ],
        tint(E, 0.76 + rand() * 0.44),
        'white',
        6
      );
      batch.stick([g, f + m * 1.66, _], [g + m * 0.28, f + m * 1.94, _], 0.018, '454532', 0.004, 3);
    }
  }
}

function marketTable(scene, x, z, width, mark, display) {
  const { b: batch, rand, pick, block, shadow } = scene;
  batch.box(x, 0.76, z, width, 0.125, 0.79, 'aa896a', 'boards');
  batch.box(x, 0.626, z, width * 0.91, 0.157, 0.68, timber, 'timber');
  for (let h of [-1, 1])
    for (let d of [-1, 1])
      batch.box(x + h * (width * 0.43), 0.35, z + d * 0.31, 0.115, 0.7, 0.115, warm, 'timber');
  shadow(x, z, width * 1.75, 2.28, 0.62);
  block(x, z, width, 0.82);
  if (display) {
    // Replacing the three old baskets must not move trees, doorways or
    // paths generated from the same town seed later in the walk.
    const rolls = ['書', '布', '紙', '綿', '墨'].includes(mark)
      ? 24
      : mark === '米'
        ? 0
        : mark === '酒' || mark === '油'
          ? 6
          : 108;
    for (let i = 0; i < rolls; i++) rand();
    display(batch);
    return;
  }
  for (let h = 0; h < 3; h++) {
    const d = x + (h - 1) * width * 0.317;
    if (['書', '布', '紙', '綿', '墨'].includes(mark))
      for (let u = 0; u < 4; u++)
        batch.box(
          d + rand() * 0.04,
          0.879 + u * 0.086,
          z,
          width * 0.276,
          0.083,
          0.49,
          pick(['465761', 'b99a7b', 'e5d5b8', 'a65541', '75725d', 'ece0c4']),
          'paper'
        );
    else {
      if (mark === '酒' || mark === '油') {
        crock(
          batch,
          d,
          0.825,
          z,
          rand() * 0.27 + 0.32,
          0.166,
          pick(['5e4438', '454138', '978772', 'bab7a3'])
        );
      } else {
        basket(scene, d, 0.824, z, 0.296, mark);
      }
    }
  }
}

function jars(scene, x, z) {
  const { shadow, b: batch, rand, pick, block } = scene;
  for (let l = 0; l < 4; l++) {
    const c = rand() * 0.12 + 0.196;
    const h = x + (l % 2) * 0.615;
    const d = z + Math.floor(l / 2) * 0.55;
    const u = (l < 2 ? 1.21 : 0.81) * c * 2.84;
    crock(batch, h, 0, d, u, c, pick(['62493d', '433b35', '4b433f', '765646']));
    shadow(h, d, 1.57, 0.97, 0.66);
  }
  block(x + 0.3, z + 0.29, 1.19, 1.12);
}

export function house(scene, width, mark, height = 3.18, depth = 5.6, options = {}) {
  const { b: batch, rand, pick, block, shadow } = scene;
  const span = width - 0.77;
  const bays = Math.max(2, Math.round(span / 2.16));
  const bayWidth = span / bays;
  const plaster = pick(['eee3ce', 'e0d1b6', 'e6ded1', 'd9cdb9']);
  const shop = !!mark;
  const late = !scene.town?.stop?.year || scene.town.stop.year>=1650;
  const variant = Math.round(Math.abs(batch.x*17+batch.z*7));
  const near = options.simple!==true;
  if(near && late){
    const left=variant%3!==1;
    const edge=(left?-1:1)*(span/2-.34);
    if(!shop || !options.pots)doorstep(batch, edge,!left);
    if(shop)lintel(batch,-Math.sign(edge)*(span/2-.22),height-.67,variant);
  }
  block(0, -depth / 2, span + 0.08, depth + 0.47);
  batch.box(0, 0.206, -depth / 2, span + 0.47, 0.412, depth + 0.52, 'b0a697', 'stone', false);
  batch.box(
    0,
    (height + 0.21) * 0.5,
    -depth / 2,
    span,
    height - 0.21,
    depth,
    options.lime ?? plaster,
    'paper'
  );
  batch.box(0, 0.373, 0.18, span + 0.26, 0.175, 0.92, '8f7d64', 'boards');
  for (let v of [-1, 1]) {
    const b = v * (span / 2 + 0.013);
    for (let A of [0.54, height - 0.58, height - 0.39])
      batch.box(b, A, -depth / 2, 0.14, 0.13, depth + 0.124, timber, 'timber');
    for (let A = 0; A <= 3; A++)
      batch.box(b, height / 2, (-A * depth) / 3, 0.176, height, 0.17, warm, 'timber');
    batch.quad(
      [b * 1.01, 0.41, 0.11],
      [b * 1.01, 0.41, -depth],
      [b * 1.01, 0.11, -depth],
      [b * 1.01, 0.11, 0.1],
      stone,
      'stone'
    );
  }
  const m = pick(['635343', '816650', '796154', '715b47']);
  for (let v = 0; v <= bays; v++) {
    const b = -span * 0.5 + v * bayWidth;
    batch.box(b, height / 2 + 0.22, 0.051, 0.192, height - 0.329, 0.2, m, 'timber');
    batch.box(b, 0.478, 0.109, 0.297, 0.211, 0.31, 'afa596', 'stone');
    bracket(batch, b, height - 0.422, 0.17, 0.313, false);
    if (v === bays) break;
    const A = b + bayWidth * 0.5;
    const R = height - 0.967;
    if (shop && v === Math.floor(bays / 2)) {
      batch.panel(A, R * 0.5 + 0.43, 0.038, bayWidth - 0.137, R, '39332a', 'boards');
      batch.panel(A, R * 0.55 + 0.49, 0.063, bayWidth - 0.18, R * 0.74, '37322d', 'paper');
      for (let S of [0.86, 1.39, 1.94]) {
        batch.box(A, S, 0.088, bayWidth, 0.073, 0.11, timber);
        if (options.display) {
          if (mark !== '酒' && mark !== '茶') for (let j = 0; j < 3; j++) rand();
          continue;
        }
        for (let M = -1; M <= 1; M++) {
          const P = A + M * bayWidth * 0.26;
          if (mark === '酒' || mark === '茶') {
            crock(batch, P, S + 0.035, 0.114, 0.31, 0.127, '887865');
          } else {
            batch.box(
              P,
              S + 0.16,
              0.095,
              bayWidth * 0.244,
              0.23,
              0.114,
              pick(['897b68', '604737', 'beb097']),
              'boards'
            );
          }
        }
      }
      batch.panel(A, R + 0.239, 0.19, bayWidth - 0.16, 0.5, '989688', 'awning');
      continue;
    }
    for (let S = 0; S < 2; S++) {
      const M = A + ((S - 0.5) * (bayWidth - 0.16)) / 2;
      batch.panel(M, R * 0.5 + 0.428, 0.055, (bayWidth - 0.157) * 0.5, R, '86715b', 'boards');
      batch.panel(
        M,
        0.43 + R * 0.59,
        0.066,
        (bayWidth - 0.396) / 2,
        R * 0.68,
        shop ? 'd3c299' : 'ece1cb',
        'screen'
      );
      if (near && v!==0){
        motif(batch, (variant+v)%3===0?'door':'bars');
        const u=M+(S?-1:1)*(bayWidth-.66)*.256;
        batch.panel(u,1.14,.082,.099,.159,'412c20','disc');
        batch.panel(u,1.134,.09,.044,.069,'c69c56','disc');
        batch.box(u,1.087,.105,.042,.071,.056,'6f492e','timber',false);
      }
      batch.box(M, 0.439 + R * 0.237, 0.065, bayWidth * 0.5 - 0.12, 0.065, 0.068, timber, 'timber');
    }
  }
  for (let v of [0.52, height - 0.536, height - 0.269, height - 0.084])
    batch.box(0, v, 0.128, span + 0.231, 0.129, 0.178, m, 'timber');
  shadow(0, 0.23, span * 1.59, 4.83, 0.46);
  shadow(0, 0.13, span * 1.26, 2.31, 0.53);
  const f = batch.x;
  const E = batch.z;
  const y = Math.atan2(batch.s, batch.c);
  batch.frame(...batch.world(0, -depth / 2), y);
  roof(batch, width + 0.45, depth + 1.92, height, min(2.35, 1.17 + width * 0.067), false, options.simple);
  batch.frame(f, E, y);
  if (shop) {
    const v = options.side || 1;
    const b = v * (span * 0.5 - 0.328);
    banner(batch, b, height - 0.84, options.sign ?? mark);
    if (options.shade) {
      awning(batch, -v * 0.39, height - 0.43, span * 0.61, options.shade);
      for (let R of [-1, 1]) block(-v * 0.39 + R * span * 0.305, 1.95, 0.11, 0.11);
    }
    const A = options.shade ? 0.77 : 0.63;
    if (!options.plain)
      for (let R = 0; R < (options.double ? 2 : 1); R++) {
        const D = -b + v * (0.15 + R * A);
        batch.stick([D, height - 0.23, 0.08], [D, height - 0.23, 0.99], 0.042, black);
        lantern(batch, D, height - 0.786, 0.954, options.double ? 0.204 : 0.23);
      }
    if (options.table !== false) {
      marketTable(scene, 0, 1.11, min(2.81, span * 0.58), mark, options.display);
    }
    if (options.pots) {
      jars(scene, b - 0.33, 0.81);
    }
    if (options.cloth)
      for (let R = 0; R < 3; R++)
        batch.panel(-b + v * 0.48 * R, 1.63, 0.32, 0.455, 2.12, ['9f503c', 'ebe1c5', '4d6264'][R], 'awning');
    if (options.board) {
      batch.box(0, height - 0.49, 0.39, 1.68, 0.59, 0.14, '524333', 'timber');
      batch.panel(0, height - 0.49, 0.467, 1.49, 0.545, 'ffffff', options.board);
    }
  }
}

export function wall(scene, width, height = 2.43, fortified = false) {
  const { b: batch, block, shadow } = scene;
  const sections = Math.ceil(width / 4.1);
  const span = width / sections;
  const base = fortified ? 1.69 : 0.46;
  for (let h = 0; h < sections; h++) {
    const d = -width / 2 + span * (h + 0.5);
    batch.box(
      d,
      height * 0.5,
      0,
      span + 0.002,
      height,
      base,
      fortified ? 'bdb7a9' : 'e9dfc9',
      fortified ? 'stone' : 'paper',
      false
    );
    if (fortified)
      for (let u = -1; u < 2; u++) {
        batch.box(d + u * span * 0.327, height + 0.287, 0, span * 0.278, 0.589, 0.63, stone, 'stone');
        batch.box(d + u * span * 0.327, height + 0.591, 0, span * 0.304, 0.095, 0.752, timber);
      }
    else {
      batch.box(d, 0.381, 0, span, 0.77, base + 0.04, 'afa899', 'stone', false);
      for (const q of [-1,1]){
        ornament(batch,'stone',d,.394,q*(base*.5+.025),span,.751,'e8e1ce');
        batch.panel(d,height-.116,q*(base*.5+.009),span,.075,'9c8269','timber');
        for(let j=0;j<3;j++)batch.panel(d+span*(j-1)*.29,height*.55,q*(base*.5+.009),.137,.14,'6b5741','disc');
      }
      batch.box(d, height + 0.017, 0, span + 0.03, 0.13, base + 0.265, timber, 'timber');
      for (let u = 0; u < 4; u++) {
        const p = d + span * (u / 4 - 0.5);
        for (let g of [-1, 1])
          batch.quad(
            [p, height + 0.38, 0],
            [p + span * 0.25, height + 0.38, 0],
            [p + span * 0.25, height + 0.11, g * 0.432],
            [p, height + 0.11, g * 0.432],
            '837f77',
            'roof'
          );
      }
      batch.box(d, height + 0.38, 0, span + 0.017, 0.114, 0.17, black);
    }
  }
  shadow(0, 0, width * 1.43, 2.521, 0.56);
  block(0, 0, width, base);
}

export function gate(scene) {
  const { b: batch, block, shadow } = scene;
  const depth = 4;
  const width = 12;
  const height = 3.99;
  const radius = 1.97;
  for (let h of [-1, 1]) {
    const d = (h * (width / 2 + radius)) / 2;
    batch.box(d, height / 2, 0, width / 2 - radius, height, depth, 'ccc8bd', 'stone', false);
    block(d, 0, width / 2 - radius, depth);
    for (let u of [-1, 1]) {
      batch.box(h * (radius + 0.17), 0.776, u * 2, 0.343, 1.552, 0.28, stone, 'paper');
      batch.box(h * (radius + 0.17), 1.526, u * 2, 0.464, 0.144, 0.37, 'a29e91', 'paper');
    }
  }
  const arch = (h, d, u = 0) => [
    cos((h * PI) / 20) * (radius + u),
    1.54 + sin((h * PI) / 20) * (radius + u),
    d
  ];
  for (let h = 0; h < 20; h++) {
    const d = arch(h, 2);
    const u = arch(h + 1, 2);
    for (const p of [-1, 1]) {
      const g = p * 2;
      batch.quad([d[0], height, g], [u[0], height, g], arch(h + 1, g), arch(h, g), 'c9c3b6', 'paper');
      const _ = g + p * 0.033;
      batch.quad(
        arch(h, _, 0.352),
        arch(h + 0.971, _, 0.352),
        arch(h + 0.971, _),
        arch(h, _),
        tint(stone, 0.82 + 0.14 * cos(h * 4)),
        'paper'
      );
    }
    batch.quad(d, u, arch(h + 1, -2), arch(h, -2), '868178', 'stone');
  }
  batch.box(0, height + 0.026, 0, width + 0.16, 0.185, depth + 0.12, '868277', 'paper');
  shadow(0, 0, 16, 8, 0.68);
  shadow(0, 0, 9, 7, 0.7);
  hall(batch, height + 0.16, 9.35, 3.4, 2.03, true);
  roof(batch, 12.29, 5.86, height + 2.36, 1.41, true);
  hall(batch, height + 2.48, 7.02, 2.52, 1.64, false);
  roof(batch, 10.36, 5.09, height + 4.38, 1.62, true);
  const labelY = height + 3.612;
  batch.box(0, labelY, 1.646, 0.526, 1.289, 0.19, '2c2721', 'timber');
  batch.panel(0, labelY, 1.751, 0.475, 1.225, 'd2b784', 'white');
  batch.panel(0, labelY, 1.763, 0.425, 1.189, '2c2924', 'white');
  for (let h = 0; h < 3; h++) {
    const d = 0.5 + 0.297 * (1 - h);
    const u = labelY + 0.371 * (1 - h);
    batch.quad(
      [-0.177, u + 0.185, 1.78],
      [0.177, u + 0.185, 1.78],
      [0.177, u - 0.185, 1.78],
      [-0.177, u - 0.185, 1.78],
      'fff9e5',
      '崇禮門',
      [
        [d - 0.143, 0.16],
        [d + 0.143, 0.16],
        [d + 0.143, 0.79],
        [d - 0.143, 0.79]
      ]
    );
  }
}

function hall(batch, base, width, depth, height, upper) {
  batch.box(0, base + height / 2, 0, width - 0.07, height, depth, '524339', 'boards');
  const bays = upper ? 5 : 4;
  for (let o of [-1, 1]) {
    for (let l = 0; l <= bays; l++) {
      const c = -width / 2 + (l * width) / bays;
      batch.box(c, base + height / 2, (o * depth) / 2, 0.266, height, 0.24, 'a0523f', 'timber');
      bracket(batch, c, base + height - 0.321, (o * depth) / 2, 0.297, true);
      if (l < bays) {
        batch.panel(
          c + width / bays / 2,
          base + 0.47 * height,
          o * (depth / 2 + 0.034),
          (width / bays) * 0.72,
          height * 0.593,
          '918d76',
          'screen'
        );
      }
    }
    for (let l of [0.12, height - 0.317, height - 0.056])
      batch.box(
        0,
        base + l,
        o * (depth / 2 + 0.065),
        width + 0.58,
        0.153,
        0.185,
        l === 0.12 ? '864c36' : '56685e',
        'timber'
      );
    if (upper)
      for (let l = 0; l < 21; l++)
        batch.box(
          width * (l / 20 - 0.5),
          base + 0.359,
          o * (depth / 2 + 0.265),
          0.102,
          0.69,
          0.106,
          '835240'
        );
    batch.box(0, base + 0.65, o * (depth / 2 + 0.248), width + 0.42, 0.104, 0.146, '823e2d');
  }
}

export function pavilion(scene, plaque = true) {
  const { b: batch, block, shadow } = scene;
  batch.box(0, 0.23, 0, 6.2, 0.46, 4.88, 'd3cdbd', 'stone', false);
  batch.box(0, 0.507, 0, 6.3, 0.14, 4.95, warm, 'boards', false);
  for (let r of [-2, 2])
    for (let s of [-2.76, -0.92, 0.92, 2.76]) {
      batch.box(s, 0.74, r, 0.51, 0.38, 0.51, stone, 'stone');
      batch.turn(
        s,
        0.86,
        r,
        [
          [0.168, 0],
          [0.141, 2.46]
        ],
        '905440',
        'timber',
        8
      );
      bracket(batch, s, 3.24, r, 0.323, true);
      lantern(batch, s, 2.73, r, 0.172);
    }
  for (let r of [-1, 1]) {
    batch.box(0, 3.36, r * 2, 6.27, 0.26, 0.242, '55685a', 'timber');
    batch.box(2.77 * r, 3.36, 0, 0.242, 0.26, 4.57, '55685a', 'timber');
    batch.box(2.77 * r, 1.17, 0, 0.084, 0.12, 4.13, '8a4335', 'timber');
    for (let s = 0; s < 14; s++) batch.box(r * 2.77, 0.89, -1.9 + s * 0.29, 0.069, 0.58, 0.089, '784438');
  }
  if (plaque) batch.panel(0, 3.08, 2.23, 1.37, 0.49, 'ffffff', '明月亭');
  roof(batch, 8.44, 6.44, 3.64, 2.21, true);
  shadow(0, 0, 11, 9, 0.62);
  block(0, 0, 6.32, 4.93);
}
