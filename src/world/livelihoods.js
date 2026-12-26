import { sin, cos, TAU, PI, tint } from '../geometry.js';
import { lantern, crock } from '../architecture.js';
import { oilLamp } from './structures.js';
import { lookout } from './workshop.js';
import { handwork } from './handwork.js';

// Artist's blocking, in metres. Each bench faces the open street. The
// craftsman works at one end, walks to the other to put a piece aside,
// then returns. A separate point across the bench frames both their hands.
const benches = {
  hanyang: [4.24, 8.68, -PI / 2, 2.44, -1.18],
  suwon: [-4.24, -2.2, PI / 2, 2.44, -1.18],
  gaeseong: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  ganghwa: [4.24, -2.2, -PI / 2, -2.44, 1.18],
  geumgang: [-4.24, -2.2, PI / 2, 2.44, -1.18],
  gangneung: [-4.82, -2.2, PI / 2, 2.44, -1.18],
  pyeongchang: [-4.24, -2.2, PI / 2, -2.44, 1.18],
  samcheok: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  chuncheon: [-4.24, -2.88, PI / 2, 2.44, -1.18],
  gongju: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  danyang: [-4.24, -2.2, PI / 2, -2.44, 1.18],
  chungju: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  damyang: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  namwon: [4.24, -2.2, -PI / 2, -2.44, 1.18],
  jeju: [-4.24, -0.84, PI / 2, -2.44, 1.18],
  boseong: [-3.66, -2.2, PI / 2, 2.44, -1.18],
  gyeongju: [-4.24, -2.2, PI / 2, 2.44, -1.18],
  andong: [4.24, -2.2, -PI / 2, -2.44, 1.18],
  tongyeong: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  dongnae: [4.24, -2.2, -PI / 2, -2.44, 1.18],
  haeju: [4.24, -2.2, -PI / 2, -2.44, 1.18],
  hwangju: [-3.66, 3.92, PI / 2, -2.157, 1.18],
  jangyeon: [-4.24, -2.88, PI / 2, 2.44, -1.18],
  sincheon: [-4.24, -2.2, PI / 2, -2.44, 1.18],
  pyeongyang: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  uiju: [-4.24, -2.2, PI / 2, -2.44, 1.18],
  myohyang: [4.24, -2.2, -PI / 2, 2.44, -1.18],
  anju: [-4.24, -2.2, PI / 2, -2.44, 1.18],
  yeongbyeon: [-4.24, -2.2, PI / 2, 2.44, -1.18],
  hamheung: [-4.24, -2.2, PI / 2, 2.44, -1.18],
  hoeryeong: [4.24, -2.2, -PI / 2, -2.44, 1.18],
  kyongsong: [-4.24, -2.2, PI / 2, 2.44, -1.18],
  gapsan: [-4.24, -2.88, PI / 2, 2.44, -1.18],
  wonsan: [-4.24, -2.2, PI / 2, -2.44, 1.18]
};
const fixtures = {
  // Worker, second task, camera. All four use the original built-in
  // frames in trades.js, so the bits of furniture are walkable on all sides.
  jeonju: [0, -6.67, 0, 1.75, -7.18, 0.64, -3.856],
  cheongju: [-0.78, -6.516, 0, -2.92, -6.48, -0.46, -3.952],
  hapcheon: [-0.85, -6.08, 0, 1.106, -6.18, -0.75, -3.41],
  hansan: [-0.267, -5.15, PI / 2, -0.638, -7.4, -0.498, -2.836]
};
const withRack = ['net', 'silk', 'fish', 'hemp', 'kelp'];
const wood = '805134',
  ink = '352925',
  gold = 'd29e57',
  ivory = 'f5e9c8',
  red = 'ad4428',
  jade = '4f796b';
const pair = [-1, 1];

function hoop(b, pt, radius, c, n = 20) {
  for (let j = 0; j < n; j++) b.stick(pt((j * TAU) / n), pt(((j + 1) * TAU) / n), radius, c, radius, 4);
}

function board(b, x, z, y, w, d, col) {
  b.box(x, y - 0.053, z, w, 0.103, d, col, 'boards');
  for (const q of pair) {
    b.box(x, y - 0.138, z + q * (d * 0.5 - 0.088), w - 0.16, 0.173, 0.066, wood, 'timber');
    for (const a of pair) {
      const u = x + q * (w * 0.5 - 0.111),
        v = z + a * (d * 0.5 - 0.085);
      b.box(u, y * 0.45, v, 0.108, y * 0.9, 0.105, wood, 'timber');
      b.box(u, 0.079, v, 0.139, 0.158, 0.134, ink, 'timber');
    }
  }
}
function mat(b, x, y, z, w, d, c) {
  b.box(x, y + 0.018, z, w, 0.031, d, c, 'weave');
  for (const a of pair) b.box(x, y + 0.036, z + a * (d * 0.5 - 0.064), w, 0.016, 0.039, red);
  for (let j = -4; j <= 4; j++) {
    const p = x + w * j * 0.099;
    const q = 0.04 * w;
    for (let f = -1; f <= 1; f++) {
      const v = z + f * d * 0.29;
      const h = y + 0.046;
      b.quad([p - q, h, v], [p, h, v + q], [p + q, h, v], [p, h, v - q], (j + f) % 2 === 0 ? red : jade);
      b.flat(p, h + 0.002, v, q * 0.55, q * 0.55, 'f8d27a');
    }
  }
}
function shelf(b, x, y, z, job) {
  // A rack catches a sheet of silk or a row of hanging fish; the gaps in
  // the net are real. No texture billboard is needed through the openings.
  const top = y + 2.21;
  for (const d of pair)
    b.stick([x + d * 0.657, y, z], [x + d * 0.657, top + 0.1, z], 0.043, wood, 0.032, 6, 'timber');
  b.stick([x - 0.762, top, z], [x + 0.762, top, z], 0.045, ink, 0.034, 7);
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * 0.2,
      v = z + 0.026;
    const h = top - 0.147 + 0.047 * sin(i * 2.2);
    if (job === 'net') {
      for (let j = 0; j < 10; j++) {
        const a = j * 0.096;
        for (const q of pair)
          b.stick([u, top - a, v], [u + q * 0.1, top - a - 0.095, v + 0.019], 0.006, wood, 0.008, 3);
        if (j === 9)
          b.turn(
            u,
            top - a - 0.142,
            v,
            [
              [0.026, 0],
              [0.029, 0.043]
            ],
            ink,
            'paper',
            5
          );
      }
      b.turn(
        u,
        top - 0.053,
        v,
        [
          [0.047, 0],
          [0.055, 0.066]
        ],
        'b96b37',
        'timber',
        7
      );
    } else if (job === 'fish') {
      b.stick([u, top, v], [u, h, v], 0.012, wood);
      b.turn(
        u,
        h - 0.529,
        v,
        [
          [0.01, 0],
          [0.062, 0.072],
          [0.058, 0.249],
          [0.021, 0.493]
        ],
        i % 2 ? 'b79861' : 'e8c88e',
        'paper',
        7
      );
      b.tri([u - 0.076, h + 0.027, v], [u + 0.067, h + 0.042, v], [u, h - 0.073, v + 0.018], wood);
      b.box(u - 0.017, h - 0.456, v + 0.052, 0.024, 0.025, 0.019, ink);
    } else if (job === 'kelp') {
      const point = (t, d) => [
        u + 0.088 * d * (1 - t * 0.45) + 0.028 * sin(t * 18 + i),
        top - t * (0.86 + 0.14 * cos(i)),
        v + 0.042 * sin(i + t * 23)
      ];
      for (let j = 0; j < 11; j++)
        b.quad(
          point(j / 11, -1),
          point(j / 11, 1),
          point((j + 1) / 11, 1),
          point((j + 1) / 11, -1),
          tint(i % 2 ? '506544' : '5f764d', 1 + 0.12 * cos(i + j * 2.1)),
          'paper'
        );
    } else if (i % 2 === 0) {
      const silk = job === 'silk',
        c = silk ? ['f9dccf', 'b85847', '74949b'] : ['d6b37b', 'ded1b7', 'dab783'];
      for (let k = 0; k < 4; k++)
        b.panel(
          u + 0.101,
          top - 0.135 - k * 0.271,
          v + 0.02 * sin(k),
          0.364,
          0.271,
          tint(c[i / 2], 1 + 0.067 * sin(k)),
          'weave'
        );
      if (silk)
        for (let j = -1; j < 2; j++)
          b.box(u + 0.104 + j * 0.118, top - 0.94, v + 0.027, 0.064, 0.07, 0.009, gold);
      b.box(u + 0.088, top + 0.019, v, 0.082, 0.107, 0.084, wood, 'timber');
    }
  }
}
function stillLife(b, x, y, z, job) {
  const bowl = job === 'citrus' || job === 'honeycake' || job === 'clam';
  const dark = job === 'chestnut' || job === 'clam';
  const fruit = job === 'citrus',
    garlic = job === 'garlic',
    cake = job === 'honeycake';
  const col = fruit ? 'fa8315' : cake ? 'b65f20' : garlic ? 'f2deb4' : dark ? '86412a' : 'd2a149';
  b.turn(
    x,
    y,
    z,
    [
      [0.214, 0],
      [0.284, 0.041],
      [0.331, 0.146],
      [0.335, 0.17, ink],
      [0.303, 0.179, gold]
    ],
    bowl ? 'a47c43' : wood,
    'weave',
    13
  );
  for (let j = 0; j < (fruit ? 11 : 17); j++) {
    const a = j * 2.39996;
    const d = Math.sqrt(j) * 0.062;
    const u = x + cos(a) * d,
      v = z + sin(a) * d;
    const h = y + 0.22 - d * 0.251;
    const w = fruit ? 0.085 : 0.059;
    const broad = job === 'clam' || cake;
    b.turn(
      u,
      h,
      v,
      [
        [w * 0.49, 0],
        [w, w * 0.41],
        [w * 0.96, w * (broad ? 0.56 : 1.14)],
        [w * 0.5, w * (broad ? 0.61 : 1.61)]
      ],
      tint(col, 0.93 + sin(j * 1.2) * 0.13),
      'paper',
      cake ? 8 : 6
    );
    if (fruit || garlic)
      b.stick(
        [u, h + w * 1.55, v],
        [u + 0.023, h + w * (garlic ? 2.95 : 1.9), v],
        0.024,
        fruit ? jade : 'b69962',
        0.012
      );
    if (fruit && j % 2)
      b.tri(
        [u, h + w * 1.57, v],
        [u + 0.12, h + w * 1.66, v + 0.015],
        [u + 0.072, h + w * 1.86, v - 0.036],
        jade
      );
    if (cake) b.flat(u, h + w * 0.66, v, 0.061, 0.062, 'fbc67e', 'disc');
    if (dark) b.flat(u, h + w * (broad ? 0.69 : 1.665), v, 0.041, 0.039, 'd29e65', 'disc');
  }
}
function bundle(b, x, y, z, kind) {
  const root = kind === 'herbs' || kind === 'ginseng',
    timber = kind === 'raft',
    mat = kind === 'mat' || kind === 'bamboo';
  for (let j = 0; j < 9; j++) {
    const u = x + ((j % 3) - 1) * (root ? 0.13 : 0.089),
      v = z + Math.floor(j / 3) * 0.073,
      h = y + 0.047 + 0.072 * Math.floor(j / 3);
    const end = v + (root ? 0.107 : 0.295);
    const start = v - (root ? 0.136 : 0.38);
    const shade = root ? 'd8af75' : mat ? 'b19c58' : '925833';
    const col = tint(shade, 1 + 0.25 * sin(j * 2.8));
    b.stick(
      [u, h, start],
      [u + 0.022, h, end],
      timber ? 0.051 : 0.034,
      col,
      root ? 0.019 : 0.029,
      6,
      'timber'
    );
    if (root)
      for (const q of pair)
        b.stick([u + 0.022, h, end - 0.03], [u + 0.061 * q, h, end + 0.114], 0.022, col, 0.005, 4);
    if (kind === 'herbs')
      for (const q of pair)
        b.tri(
          [u, h, start],
          [u + 0.051 * q, h + 0.042, start - 0.144],
          [u + 0.104 * q, h + 0.07, start - 0.188],
          j % 2 ? jade : '7d863e'
        );
    if (mat)
      for (const dz of [-0.19, 0.021, 0.233])
        b.stick([u - 0.012, h, v + dz], [u + 0.017, h, v + dz + 0.018], 0.042, '756431', 0.039, 5);
  }
  for (const d of pair)
    b.stick(
      [x - 0.18, y + 0.23, z + 0.026 + d * 0.111],
      [x + 0.19, y + 0.221, z + 0.026 + d * 0.111],
      0.017,
      ink
    );
}
function setInk(b, x, y, z, square = false) {
  if (square) {
    b.box(x, y + 0.04, z, 0.33, 0.076, 0.54, '434346', 'stone');
    b.flat(x, y + 0.08, z + 0.104, 0.241, 0.138, '252124', 'disc');
  } else
    b.turn(
      x,
      y,
      z,
      [
        [0.193, 0],
        [0.213, 0.053],
        [0.127, 0.06, ink]
      ],
      '383434',
      'paper',
      13
    );
  b.box(x - 0.081, y + 0.099, z - 0.044, 0.054, 0.051, 0.217, ink);
  b.flat(x - 0.081, y + 0.128, z - 0.044, 0.046, 0.142, 'f5b961', '墨');
}
function paperArt(b, x, y, z, job) {
  const flat = job === 'fan' || job === 'round';
  const ledger = job === 'ledger';
  const width = ledger ? 0.627 : flat ? 0.897 : 1.227;
  const h = y + 0.04;
  if (!flat) {
    b.box(x, y + 0.015, z, width, 0.023, 0.596, 'efe4c8', 'paper');
    for (const d of pair)
      b.stick(
        [x + width * 0.5 * d, y + 0.044, z - 0.359],
        [x + width * 0.5 * d, y + 0.044, z + 0.362],
        0.029,
        wood,
        0.03,
        7
      );
    if (ledger) {
      for (let j = -2; j <= 2; j++)
        for (let k = -3; k <= 3; k++)
          b.flat(
            x + j * 0.104,
            h,
            z + k * 0.078,
            0.082,
            0.064,
            ink,
            ['書', '商', '香', '茶', '布'][(k + j + 5) % 5]
          );
      return;
    }
  } else {
    const round = job === 'round';
    const centre = [x, h, z - 0.262];
    const edge = (a, r = 1) => [
      x + sin(a) * (round ? 0.307 : 0.456) * r,
      h,
      z + (round ? 0.073 : -0.238) + cos(a) * (round ? 0.293 : 0.523) * r
    ];
    if (round) b.box(x, y + 0.025, z - 0.275, 0.046, 0.046, 0.374, wood);
    for (let j = 0; j < 24; j++) {
      const a = round ? (TAU * j) / 24 : (j - 12) * 0.098;
      const p = edge(a),
        q = edge(a + (round ? TAU / 24 : 0.098));
      b.tri(round ? [x, h, z + 0.072] : centre, p, q, tint(ivory, 0.91 + 0.074 * (j % 2)));
      if (j % 2 === 0) b.stick([x, h + 0.005, z - 0.218], [p[0], h + 0.004, p[2]], 0.009, gold, 0.006, 3);
      b.stick(p, q, 0.011, wood);
    }
  }
  for (let j = -4; j < 5; j++) {
    const u = x + j * (flat ? 0.047 : 0.119),
      v = z + 0.072;
    const r = flat ? 0.066 : 0.151;
    b.tri(
      [u - r, h + 0.016, v],
      [u, h + 0.016, v + r * (1 + 0.675 * sin(j * 1.72))],
      [u + r, h + 0.016, v],
      j % 2 ? '526563' : '808e7f'
    );
  }
  b.flat(x + width * 0.214, h + 0.025, z - 0.047, 0.087, 0.087, red, 'disc');
}
function boxInlay(b, x, y, z) {
  b.box(x, y + 0.132, z, 0.599, 0.262, 0.416, '261f21', 'boards');
  b.box(x, y + 0.257, z, 0.62, 0.063, 0.44, '3b3030');
  b.box(x, y + 0.224, z + 0.225, 0.084, 0.09, 0.022, gold);
  for (const d of pair) {
    const u = x + d * 0.152;
    b.box(x + d * 0.279, y + 0.127, z + 0.211, 0.022, 0.236, 0.016, gold);
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        v = sin(a),
        w = cos(a),
        q = tint(['c5ebe0', '8fb9c8', 'f2bcc3'][j % 3], d > 0.5 ? 0.86 : 1);
      const p = (r, k = 0) => [u + 0.101 * (v * r + w * k), y + 0.151 + 0.087 * (w * r - v * k), z + 0.216];
      b.quad(p(0.18), p(0.59, -0.218), p(1), p(0.59, 0.218), q);
      b.flat(u + 0.092 * v, y + 0.291, z + 0.126 * w, 0.064, 0.069, q, 'disc');
    }
    b.panel(u, y + 0.151, z + 0.218, 0.038, 0.038, ivory, 'disc');
  }
}
function skyGlobe(b, x, y, z) {
  b.turn(
    x,
    y,
    z,
    [
      [0.319, 0],
      [0.287, 0.044],
      [0.09, 0.122],
      [0.062, 0.314]
    ],
    wood,
    'timber',
    9
  );
  const centre = y + 0.571;
  for (const angle of [0, 0.785, 1.57, 2.356])
    hoop(
      b,
      (t) => [x + 0.328 * cos(t) * cos(angle), centre + sin(t) * 0.328, z + sin(angle) * cos(t) * 0.328],
      0.014,
      gold
    );
  for (const angle of [0, 0.51])
    hoop(
      b,
      (t) => [x + 0.37 * cos(t), centre + 0.369 * sin(angle) * sin(t), z + 0.37 * cos(angle) * sin(t)],
      0.018,
      angle ? red : wood
    );
  b.stick([x, centre - 0.421, z], [x, centre + 0.391, z], 0.018, ink);
  b.turn(
    x,
    centre - 0.066,
    z,
    [
      [0.023, 0],
      [0.077, 0.065],
      [0.017, 0.137]
    ],
    red,
    'paper',
    7
  );
}
function cabinet(b, x, z, job, d) {
  const y = 0.743;
  const rack = withRack.includes(job);
  const kiln = ['pot', 'oil', 'honey', 'tea', 'sachet'].includes(job);
  const stones = job === 'stone';
  const material = ['ginseng', 'bamboo', 'raft', 'herbs', 'mat'].includes(job);
  const basket = ['chestnut', 'garlic', 'honeycake', 'citrus', 'clam'].includes(job);
  const flat = ['fan', 'round', 'ledger', 'paint'].includes(job);
  const h = job === 'pot' || job === 'honey' ? 0.58 : stones ? 0.437 : y;
  if (stones) b.box(x, h * 0.5, z, 1.57, h, 0.765, '6d716b', 'stone');
  else if (job === 'pot') {
    b.turn(
      x,
      h - 0.255,
      z,
      [
        [0.399, 0],
        [0.413, 0.092],
        [0.133, 0.112],
        [0.097, 0.271]
      ],
      ink,
      'timber',
      14
    );
    b.turn(
      x,
      0,
      z,
      [
        [0.316, 0],
        [0.295, 0.12],
        [0.194, 0.287]
      ],
      wood,
      'stone',
      10
    );
  } else board(b, x, z, h, 1.659, 0.798, job === 'tea' ? '55362a' : 'a17652');
  if (rack) {
    shelf(b, x + d * 0.973, 0, z - 1.682, job);
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 0.234,
        v = z - 0.117;
      b.turn(
        u,
        y,
        v,
        [
          [0.091, 0],
          [0.071, 0.061],
          [0.074, 0.17],
          [0.099, 0.182]
        ],
        job === 'silk' ? ['a74346', 'd8b377', '648f9e'][i + 1] : 'af8854',
        'weave',
        10
      );
      b.turn(
        u,
        y + 0.147,
        v,
        [
          [0.025, 0],
          [0.023, 0.079]
        ],
        wood,
        'timber',
        6
      );
    }
  } else if (material) {
    if (job === 'mat') mat(b, x - 0.107, y, z, 1.23, 0.69, 'f1d79b');
    bundle(b, x + (job === 'mat' ? 0.528 : 0), y, z, job);
    if (job === 'raft' || job === 'bamboo') {
      for (let j = 0; j < 8; j++) {
        const u = x - 0.39 - 0.037 * j;
        const v = z + 0.261 - 0.079 * j;
        b.stick(
          [u, y, v],
          [u - 0.101, y + 0.46 + 0.159 * cos(j * 2), v + 0.034],
          0.047,
          job === 'raft' ? wood : 'b6ac51',
          0.04,
          6,
          'timber'
        );
      }
    } else if (job !== 'mat') crock(b, x - 0.504, y, z, 0.293, 0.165, '8b5538');
  } else if (job === 'grain' || job === 'salt') {
    const color = job === 'grain' ? 'd19a4b' : 'ece9db';
    for (const q of pair) {
      b.turn(
        x + q * 0.39,
        y,
        z,
        [
          [0.233, 0],
          [0.294, 0.074],
          [0.301, 0.239],
          [0.265, 0.279]
        ],
        'b78e5e',
        'weave',
        12
      );
      b.turn(
        x + q * 0.39,
        y + 0.256,
        z,
        [
          [0.258, 0],
          [0.186, 0.078],
          [0.018, 0.142]
        ],
        color,
        'paper',
        11
      );
    }
    b.box(x, y + 0.11, z - 0.26, 0.15, 0.184, 0.22, wood, 'boards');
    b.box(x, y + 0.193, z - 0.26, 0.113, 0.041, 0.18, color);
  } else if (flat) {
    paperArt(b, x - 0.076, y, z, job);
    if (job !== 'paint') setInk(b, x + 0.547, y, z + 0.105);
  } else if (basket) {
    stillLife(b, x - 0.278, y, z, job);
    stillLife(b, x + 0.34, y, z, job);
  } else if (job === 'stars') {
    skyGlobe(b, x + 0.399, y, z);
    paperArt(b, x - 0.322, y, z, 'ledger');
  } else if (job === 'light') {
    for (let j = -1; j <= 1; j += 2)
      b.stick([x + j * 0.69, y, z + 0.161], [x + j * 0.69, y + 1.34, z + 0.161], 0.038, wood);
    b.stick([x - 0.749, y + 1.33, z + 0.161], [x + 0.742, y + 1.33, z + 0.161], 0.047, ink);
    for (const q of pair) lantern(b, x + q * 0.531, y + 0.643, z + 0.164, 0.158);
    for (let i = 0; i < 12; i++)
      b.flat(
        x + 0.24 * sin((i * TAU) / 12),
        y + 0.018 + i * 0.001,
        z + 0.169 * cos((i * TAU) / 12) - 0.167,
        0.191,
        0.154,
        i % 2 ? red : 'e09685',
        'disc'
      );
  } else if (kiln) {
    if (job === 'pot') {
      b.turn(
        x,
        h,
        z,
        [
          [0.429, 0],
          [0.426, 0.083]
        ],
        '765343',
        'boards',
        14
      );
      b.turn(
        x,
        h + 0.084,
        z - 0.158,
        [
          [0.137, 0],
          [0.185, 0.047],
          [0.216, 0.17],
          [0.18, 0.233],
          [0.165, 0.251],
          [0.133, 0.238, '643b2b'],
          [0.108, 0.178, '512e1d']
        ],
        'ba7350',
        'paper',
        14,
        false
      );
    } else if (job === 'honey') {
      b.turn(
        x - 0.465,
        h,
        z,
        [
          [0.233, 0],
          [0.223, 0.62],
          [0.264, 0.66],
          [0.024, 0.772]
        ],
        '98663b',
        'timber',
        12
      );
      b.box(x - 0.465, h + 0.079, z + 0.231, 0.106, 0.067, 0.039, ink);
      b.turn(
        x + 0.242,
        h,
        z - 0.07,
        [
          [0.144, 0],
          [0.229, 0.179],
          [0.218, 0.213],
          [0.183, 0.194, 'd27d12']
        ],
        'c08f43',
        'paper',
        9
      );
    } else if (job === 'tea') {
      b.turn(
        x,
        y,
        z,
        [
          [0.206, 0],
          [0.377, 0.186],
          [0.398, 0.232],
          [0.344, 0.199, '3c332a']
        ],
        '3a322c',
        'paper',
        13
      );
      for (let j = 1; j <= 55; j++) {
        const r = 0.29 * Math.sqrt(j / 55),
          a = j * 2.4;
        b.tri(
          [x + r * cos(a), y + 0.234, z + r * sin(a)],
          [x + 0.074 + r * cos(a), y + 0.219, z + r * sin(a)],
          [x + 0.047 + r * cos(a), y + 0.265, z + r * sin(a) + 0.071],
          j % 2 ? jade : '7f8a37'
        );
      }
      for (const a of pair)
        b.turn(
          x + 0.573 * a,
          y,
          z,
          [
            [0.079, 0],
            [0.121, 0.135],
            [0.097, 0.141, wood]
          ],
          'eae7cb',
          'paper',
          8
        );
    } else if (job === 'sachet') {
      mat(b, x, y, z, 1.416, 0.621, 'ccad88');
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 0.261;
        const d = j % 2 ? 'ba5d3a' : jade;
        b.turn(
          u,
          y + 0.064,
          z,
          [
            [0.061, 0],
            [0.123, 0.072],
            [0.078, 0.186],
            [0.041, 0.21],
            [0.062, 0.269]
          ],
          d,
          'weave',
          7
        );
        b.turn(
          u,
          y + 0.197,
          z,
          [
            [0.068, 0],
            [0.073, 0.041]
          ],
          gold,
          'paper',
          6
        );
        b.panel(u, y + 0.14, z + 0.115, 0.063, 0.069, ivory, 'disc');
      }
    } else {
      for (let d = -2; d <= 2; d++) {
        const u = x + 0.274 * d;
        b.turn(
          u,
          h,
          z,
          [
            [0.118, 0],
            [0.129, 0.249],
            [0.046, 0.31],
            [0.039, 0.416],
            [0.051, 0.462]
          ],
          d % 2 ? '7f5527' : 'c69353',
          'paper',
          9
        );
        b.panel(u, h + 0.129, z + 0.13, 0.129, 0.167, ivory, '油');
      }
    }
  } else if (job === 'mask') {
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 0.491,
        col = j === 0 ? 'b45532' : 'd5a052';
      b.stick([u, h, z + 0.073], [u, h + 0.387, z + 0.073], 0.032, wood);
      b.turn(
        u,
        h + 0.054,
        z,
        [
          [0.044, 0],
          [0.131, 0.062],
          [0.168, 0.21],
          [0.139, 0.346],
          [0.068, 0.396]
        ],
        col,
        'timber',
        9
      );
      for (const d of pair) {
        b.stick([u, h + 0.149, z + 0.143], [u + d * 0.099, h + 0.173, z + 0.134], 0.015, ink);
        b.stick([u + d * 0.023, h + 0.289, z + 0.15], [u + d * 0.099, h + 0.291, z + 0.107], 0.015, ink);
      }
      b.turn(
        u,
        h + 0.19,
        z + 0.168,
        [
          [0.047, 0],
          [0.026, 0.129]
        ],
        'da8651',
        'timber',
        6
      );
    }
  } else if (job === 'shell' || job === 'lacquer') {
    if (job === 'shell') boxInlay(b, x + 0.252, y, z);
    else {
      b.box(x + 0.217, y + 0.194, z, 0.939, 0.062, 0.61, '722a1b');
      for (const side of pair)
        for (const q of pair)
          b.stick(
            [x + 0.217 + side * 0.382, y, z + q * 0.237],
            [x + 0.217 + side * 0.36, y + 0.18, z + q * 0.22],
            0.041,
            '74291e',
            0.031,
            6
          );
      b.box(x + 0.217, y + 0.23, z, 0.941, 0.042, 0.619, '74291e');
    }
    setInk(b, x - 0.365, y, z);
    for (let j = -2; j < 3; j++)
      b.flat(
        x - 0.362 + 0.083 * j,
        y + 0.01,
        z + 0.251,
        0.066,
        0.071,
        j % 2 === 0 ? 'b0d4d6' : '86a5b1',
        'disc'
      );
  } else if (job === 'cap') {
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 0.437;
      b.turn(
        u,
        y,
        z,
        [
          [0.199, 0],
          [0.209, 0.089],
          [0.177, 0.122, 'd0b599'],
          [0.159, 0.21],
          [0.049, 0.264]
        ],
        j === 0 ? jade : '573831',
        'weave',
        10
      );
      for (const d of pair)
        b.box(u + 0.156 * d, y + 0.045, z + 0.087, 0.058, 0.134, 0.124, '9c7654', 'weave');
    }
  } else if (stones) {
    for (const d of [-1, 0, 1])
      b.box(x + 0.489 * d, h + 0.213, z, 0.471, 0.424, 0.63, d === 0 ? 'aeab9d' : '94897a', 'stone');
    for (let j = 0; j < 6; j++)
      b.box(x - 0.598 + j * 0.199, h + 0.43, z - 0.073, 0.01, 0.009, 0.263, '4f4740');
  } else if (job === 'inkstone') {
    for (const d of [-1, 0, 1]) setInk(b, x + d * 0.46, y, z, true);
  } else throw new Error('Missing bench for ' + job);
  // A dim pool of light on the individual tools after dusk.
  if (!rack && !stones && job !== 'pot' && job !== 'light' && job !== 'cap')
    oilLamp(b, x - 0.682, h, z + 0.224);
}
// The material is visible in both stages, from the unworked sheath of reeds
// to the bound roll, the wet clay to the shelf of drying pots, and so on.
function secondTask(b, x, z, job) {
  const h = 0.7;
  const inkwork = ['round', 'fan', 'stars', 'ledger', 'paint', 'inkstone'].includes(job);
  const fruit = ['garlic', 'chestnut', 'citrus', 'clam', 'honeycake'].includes(job);
  const craft = ['mat', 'bamboo', 'ginseng', 'herbs', 'raft'].includes(job);
  if (inkwork || job === 'cap' || job === 'sachet' || job === 'light') {
    board(b, x, z, h, 1.048, 0.679, '754e37');
    if (inkwork) {
      for (let i = 0; i < 6; i++) {
        b.box(x - 0.096, h + i * 0.051 + 0.026, z, 0.52, 0.048, 0.397, i % 2 ? 'dfd6b1' : '744937', 'paper');
        b.panel(x - 0.119, h + i * 0.051 + 0.027, z + 0.2, 0.354, 0.034, ivory);
      }
      crock(b, x + 0.342, h, z, 0.24, 0.098, '553629');
      for (let i = -2; i <= 2; i++)
        b.stick(
          [x + 0.342, h + 0.201, z],
          [x + 0.342 + i * 0.064, h + 0.427 + 0.074 * cos(i), z + 0.026],
          0.012,
          wood
        );
    } else {
      for (let i = 0; i < 5; i++)
        b.box(
          x,
          h + 0.036 + i * 0.07,
          z,
          0.824,
          0.068,
          0.506,
          ['91483f', 'cec1a9', 'caa36a', '5e8582', 'dfd5b8'][i],
          'weave'
        );
    }
  } else if (job === 'shell') {
    board(b, x, z, h, 1.072, 0.69, '835336');
    boxInlay(b, x, h, z);
    oilLamp(b, x - 0.412, h, z);
  } else if (job === 'stone') {
    for (const d of pair)
      b.box(x + d * 0.316, 0.316, z, 0.617, 0.632, 0.67, d < 0 ? 'a29b8b' : '908c7e', 'stone');
    b.box(x, 0.947, z, 1.251, 0.601, 0.664, 'aca799', 'stone');
    b.box(x, 1.252, z, 0.567, 0.013, 0.598, '665e4b', 'stone');
  } else if (craft) {
    if (job === 'mat' || job === 'bamboo') {
      for (let j = 0; j < 3; j++) {
        const u = x + (j - 1) * 0.246;
        b.turn(
          u,
          0.012,
          z + 0.03 * (j % 2),
          [
            [0.114, 0],
            [0.117, 0.996 + 0.15 * sin(j)]
          ],
          'c8ad70',
          'weave',
          9
        );
        for (const h of [0.114, 0.781])
          b.turn(
            u,
            h,
            z + 0.03 * (j % 2),
            [
              [0.119, 0],
              [0.121, 0.058]
            ],
            red,
            'weave',
            7
          );
      }
    } else {
      board(b, x, z, h, 1.182, 0.767, '805636');
      for (const d of pair) bundle(b, x + d * 0.251, h, z, job);
    }
  } else if (fruit) {
    b.box(x, 0.321, z, 0.97, 0.636, 0.648, wood, 'boards');
    stillLife(b, x, h - 0.062, z, job);
  } else if (job === 'grain' || job === 'salt' || job === 'net' || job === 'kelp' || job === 'fish') {
    for (let j = 0; j < 3; j++) {
      const u = x + (j - 1) * 0.341;
      b.turn(
        u,
        0.005,
        z + (j === 1 ? 0.196 : 0),
        [
          [0.185, 0],
          [0.235, 0.218],
          [0.208, 0.526],
          [0.112, 0.693],
          [0.141, 0.759]
        ],
        j % 2 ? 'b58352' : 'b39268',
        'weave',
        8
      );
      b.turn(
        u,
        0.613,
        z + (j === 1 ? 0.196 : 0),
        [
          [0.146, 0],
          [0.137, 0.04]
        ],
        ink,
        'timber',
        8
      );
    }
  } else {
    const woven = job === 'hemp' || job === 'silk';
    board(b, x, z, h, 1.248, 0.715, '866042');
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 0.394;
      if (woven) {
        b.turn(
          u,
          h,
          z,
          [
            [0.181, 0],
            [0.168, 0.062],
            [0.15, 0.366],
            [0.177, 0.387]
          ],
          ['cab782', 'c4a293', '8ba49b'][j + 1],
          'weave',
          11
        );
        b.turn(
          u,
          h + 0.384,
          z,
          [
            [0.033, 0],
            [0.039, 0.111]
          ],
          wood,
          'timber',
          6
        );
      } else crock(b, u, h, z, 0.43 + 0.069 * j, 0.178, j === 0 ? '976543' : '603b2c');
    }
  }
}
function performers(s, add, art, name, job, lines) {
  const { town } = s;
  const extra = job === 'sandae';
  const visiting = lookout(extra ? -0.24 : 0.24, -2.76, 1.055, -5.764, -0.025);
  const pose = { platform: 0.42, venue: town.stop.name + ' 놀이마당', job };
  const lead = add(s, 'neighbour', 1.055, -5.764, art, name, { ...pose, heading: -0.293, lines });
  add(s, 'neighbour', 2.74, -6.367, 11, extra ? '양반 역의 돌쇠' : '양반 역의 태수', {
    ...pose,
    variant: 2,
    heading: -0.719,
    lines: [
      lines[0],
      '큰기침 세 번이면 점잖아 보일까 했지요. 그랬더니 앞줄 아이들이 다 따라 하더군요.',
      lines[2],
      '다음엔 네 번 해 볼 작정입니다. 그때도 꼭 보러 오세요.'
    ]
  });
  add(s, 'neighbour', -1.96, -6.09, 9, '해금을 켜는 연이', {
    platform: 0.42,
    heading: 0.351,
    venue: pose.venue,
    lines: [
      '두 줄 사이의 활',
      '저 친구가 발을 높이 들면 제 활도 힘차게 내닫지요.',
      '두 줄 사이에 말총으로 만든 활을 끼우고 밀고 당겨 소리를 낸다. 해금은 춤의 반주에도 쓰였다.',
      '사람 목소리 닮았다는 소리를 많이 들어요. 이 두 줄로도 한참 이야기할 수 있지요.'
    ]
  });
  return { worker: lead, arrival: visiting };
}
export function livelihood(s, add) {
  const { town } = s,
    { stop } = town,
    { id } = stop;
  const [name, art, job, ...lines] = handwork[id];
  let arrival, worker;
  if (job === 'sandae' || job === 'bongsan') {
    ({ worker, arrival } = performers(s, add, art, name, job, lines));
  } else {
    let x, z, heading, beat;
    if (fixtures[id]) {
      let u, v, a, c;
      [x, z, heading, u, v, a, c] = fixtures[id];
      beat = { x: u, z: v, heading: id === 'hansan' ? 0 : Math.atan2(x - u, 0.852) };
      arrival = lookout(a, c, x, z, -0.177);
    } else {
      let side, view;
      [x, z, heading, side, view] = benches[id];
      const b = s.frame(x, z, heading);
      const [a, c] = b.world(
        id === 'dongnae'
          ? view
          : withRack.includes(job)
            ? -0.338 * Math.sign(side)
            : job === 'light'
              ? 0
              : view,
        2.7
      );
      const [u, v] = b.world(side, 0);
      arrival = lookout(a, c, x, z, -0.167);
      beat = { x: u, z: v, heading };
      cabinet(b, 0, 0.805, job, Math.sign(side));
      s.block(0, 0.83, job === 'pot' ? 0.856 : 1.684, 0.737);
      if (withRack.includes(job)) s.block(Math.sign(side) * 0.973, -0.877, 1.386, 0.139);
      s.shadow(0, 0.81, 2.64, 1.469, 0.96);
      secondTask(b, side, 0.787, job);
      s.block(side, 0.814, 1.188, 0.741);
      s.shadow(side, 0.839, 1.955, 1.336, 0.83);
    }
    worker = add(s, 'neighbour', x, z, art, name, {
      job,
      beat,
      heading,
      lines,
      venue: stop.name + '의 손길',
      variant: 1 + (stop.number % 6)
    });
  }
  town.worker = worker;
  town.workplace = { x: worker.x, z: worker.z, name: lines[0], arrival };
  town.places.push(town.workplace);
  s.flush();
}
