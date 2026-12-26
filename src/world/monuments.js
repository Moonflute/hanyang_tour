import { sin, cos, PI, TAU, tint } from '../geometry.js';
import { lantern } from '../architecture.js';
import { plant, rock } from './terrain.js';
import { grass } from '../nature.js';
import { lampPost, skiff } from '../river.js';
import { plaque } from './lettering.js';
import { paintedHall } from './palace.js';
import {templeYards,templeNotes,templeKeepers,templePlans} from './temples.js';
import { lookout } from './workshop.js';

const both = [-1, 1];
const wood = '72533d',
  rail = '956e4f',
  ink = '423930',
  granite = 'b0a996',
  warm = 'bfb59f',
  weathered = '837c6c';

export const historicYards = {
  ...templeYards,
  gyeongju: [
    '불국사 두 탑',
    '佛國寺',
    '대웅전을 바라보고 서면 오른편에 다보탑, 왼편에 석가탑이 보인다. 한쪽은 네모와 여덟 모가 포개지고, 다른 한쪽은 세 지붕이 차츰 작아진다. 두 부처가 나란히 등장하는 《법화경》의 한 대목을 떠올리게 하는 뜰이다.'
  ],
  andong: [
    '병산서원',
    '屛山書院',
    '서애 류성룡을 기리고 글을 가르치던 곳이다. 입교당을 등지고 보자. 만대루의 휜 기둥 사이로 먼 산이 일곱 폭 병풍처럼 들어온다. 어디에 서느냐에 따라 비어 보이던 한 칸이 통째로 풍경이 된다.'
  ],
  cheongju: [
    '용두사지 철당간',
    '龍頭寺',
    '큰 의식이 있는 날이면 절에서는 당이라는 깃발을 높이 걸었다. 용두사 터에는 깃발을 달던 쇠기둥과 양옆의 돌지주가 남아 있다. 아래에서 셋째 철통을 들여다보면 고려 광종 때인 962년에 이 당간을 세운 내력이 새겨져 있다.'
  ]
};
export const historicKeepers = {
  ...templeKeepers,
  gyeongju: [
    10,
    '절 마당의 선묵',
    -4.829,
    6.296,
    -8.391,
    4.59,
    '돌에 새긴 꽃',
    '멀리서 셋을 헤아리셨으면 가까이서 여덟을 세어 보시지요.',
    '석가탑 아래를 둘러싼 여덟 돌에는 연꽃이 하나씩 새겨져 있다. 여덟 방향을 가리킨다고 하여 팔방금강좌라고도 부른다.',
    '눈을 낮추면 들에 피는 꽃도, 돌에 핀 꽃도 다 보인답니다.'
  ],
  andong: [
    1,
    '책을 읽던 경수',
    -3.37,
    -6.31,
    4.49,
    -6.6,
    '책 사이에 든 바람',
    '종이도 가끔 바람을 쐬어야지요. 마루 위에 앉을 땐 신을 여기 벗어 두세요.',
    '서원에는 글을 배우는 강당과 유생이 머무는 동재·서재, 선현을 모시는 사당이 있었다. 볕과 바람이 드는 날에는 책에 찬 습기를 털어 내기도 했다.',
    '읽던 대목에 잎새 하나 끼워 놓았더니, 책보다 나무 생각이 앞서네요.'
  ],
  cheongju: [
    7,
    '쇠를 다루는 길남',
    3.73,
    1.68,
    7.83,
    -0.51,
    '쇠에 남은 이름',
    '허리쯤에서 조금만 더 올려다보세요. 이 쇠통에 글을 남긴 이가 있답니다.',
    '셋째 마디에 돋을새김한 당기에는 병이 낫기를 빌며 당간을 세우게 된 사연과 일을 도운 이들의 이름이 전한다. 처음에는 철통 서른 개를 이었다고 적혀 있다.',
    '쇠붙이에 마음을 얹어서 저 먼 훗날까지 보내 보겠다는 거지요.'
  ]
};

// The four principal faces of the two carved stone monuments share a
// local coordinate system. Depth on each face points out into the yard.
function sides(s, x, z, count, draw) {
  for (let i = 0; i < count; i++) draw(s.frame(x, z, (i * TAU) / count), i);
  return s.frame(x, z);
}
function plinth(b, w, y, h, c = granite) {
  b.box(0, y + h * 0.5, 0, w, h, w, c, 'stone', false);
}
function stoneRoof(b, w, y, h) {
  // Four shallow planes, each folded up a little at the corners.
  for (let side = 0; side < 4; side++) {
    const c = cos((side * PI) / 2),
      s = sin((side * PI) / 2);
    const tip = (p, r, t) => [r * (p * c + s), y + t, r * (c - p * s)];
    for (let j = -3; j < 3; j++) {
      const p = j / 3,
        q = p + 1 / 3;
      const height = (i) => 0.02 + h * 0.28 * i ** 4;
      const a = tip(p, w / 2, height(p)),
        d = tip(q, w / 2, height(q));
      b.quad(a, d, tip(q, w * 0.226, h), tip(p, w * 0.226, h), 'bbb19c', 'stone');
      b.quad(a, d, tip(q, w / 2, height(q) - 0.119), tip(p, w / 2, height(p) - 0.119), '918979', 'stone');
      b.quad(
        tip(q, w / 2, height(q) - 0.119),
        tip(p, w / 2, height(p) - 0.119),
        tip(p, w * 0.33, -0.113),
        tip(q, w * 0.33, -0.113),
        '686250',
        'stone'
      );
    }
  }
}
function petals(b, x, y, z, r, h, n, col) {
  for (let j = 0; j < n; j++) {
    const a = (j * TAU) / n;
    const p = (theta, r0, v) => [x + r0 * r * sin(theta), y + h * v, z + r0 * r * cos(theta)];
    const u = p(a - PI / n, 0.92, 0.5),
      v = p(a + PI / n, 0.92, 0.5),
      t = p(a, 1, 0.96),
      l = p(a, 0.62, 0.02),
      m = p(a, 1.07, 0.49);
    b.tri(u, t, m, tint(col, 1.17));
    b.tri(m, t, v, col);
    b.tri(l, u, m, tint(col, 0.86));
    b.tri(m, v, l, tint(col, 0.72));
  }
}
function seokgatap(s, x, z) {
  const b = s.frame(x, z);
  s.block(0, 0, 4.99, 4.99);
  s.shadow(0.3, 0.27, 8.9, 8.4, 0.72);
  s.shadow(1.61, 1.35, 8.48, 7.74, 0.3);
  plinth(b, 4.33, 0, 0.22, weathered);
  for (const [y, w, h] of [
    [0.22, 4.079, 0.619],
    [1.188, 3.241, 1.034]
  ]) {
    plinth(b, w, y, h);
    sides(s, x, z, 4, (g) => {
      for (const r of [-0.465, -0.168, 0.168, 0.465])
        g.box(r * w, y + h / 2, w / 2, w * 0.073, h, 0.075, warm, 'stone', false);
    });
    plinth(b, w + 0.249, y + h, 0.052, '635f55');
    plinth(b, w + 0.328, y + h + 0.052, 0.181, warm);
    plinth(b, w - 0.32, y + h + 0.233, 0.117, weathered);
  }
  // Ring of eight lotus stones beyond the foundation.
  sides(s, x, z, 4, (g) => {
    g.box(0, 0.067, 2.513, 5.172, 0.109, 0.17, '8e8475', 'stone', false);
    for (const u of [0, 2.487]) {
      g.turn(
        u,
        0.012,
        2.495,
        [
          [0.37, 0],
          [0.31, 0.16],
          [0.32, 0.21]
        ],
        granite,
        'stone',
        8
      );
      petals(g, u, 0.165, 2.495, 0.298, 0.113, 12, warm);
      g.turn(
        u,
        0.196,
        2.495,
        [
          [0.171, 0],
          [0.142, 0.071]
        ],
        granite,
        'stone',
        8
      );
    }
  });
  let y = 2.574;
  for (const [w, h, roof] of [
    [1.738, 1.471, 3.322],
    [1.329, 0.716, 2.778],
    [0.986, 0.564, 2.21]
  ]) {
    plinth(b, w + 0.304, y, 0.083, weathered);
    plinth(b, w + 0.139, y + 0.083, 0.105, 'c5baa1');
    y += 0.188;
    plinth(b, w, y, h, warm);
    sides(s, x, z, 4, (g) => {
      for (const q of both)
        g.box(q * (w * 0.5 - 0.08), y + h * 0.5, w * 0.5, 0.18, h, 0.058, 'a9a28f', 'stone', false);
    });
    y += h;
    for (let r = 0; r < 5; r++) {
      plinth(b, roof * (0.604 + 0.055 * r), y, 0.073, r % 2 ? '9d9480' : '827862');
      y += 0.071;
    }
    stoneRoof(b, roof, y + 0.095, 0.33);
    y += 0.425;
  }
  // Only the lower three finial elements had survived before the 1973 repair.
  plinth(b, 0.994, y, 0.108);
  plinth(b, 0.748, y + 0.108, 0.255);
  plinth(b, 0.887, y + 0.363, 0.119, weathered);
  b.turn(
    0,
    y + 0.48,
    0,
    [
      [0.36, 0],
      [0.347, 0.118],
      [0.267, 0.252],
      [0.174, 0.29],
      [0.169, 0.407],
      [0.283, 0.45],
      [0.243, 0.58]
    ],
    warm,
    'stone',
    12
  );
  petals(b, 0, y + 0.831, 0, 0.356, 0.22, 8, granite);
}
function stoneLion(b) {
  // A lion sits at the head of each flight and looks away from the tower.
  b.box(0, 1.423, 1.615, 0.651, 0.122, 0.594, weathered, 'stone');
  b.turn(
    0,
    1.47,
    1.559,
    [
      [0.267, 0],
      [0.235, 0.19],
      [0.141, 0.38],
      [0.243, 0.464],
      [0.208, 0.644],
      [0.116, 0.694]
    ],
    granite,
    'stone',
    8
  );
  b.turn(
    0,
    1.868,
    1.754,
    [
      [0.092, 0],
      [0.117, 0.09],
      [0.081, 0.143]
    ],
    warm,
    'stone',
    6
  );
  for (const q of both) {
    b.stick([q * 0.127, 1.505, 1.712], [q * 0.136, 1.85, 1.667], 0.072, granite, 0.088, 6);
    b.box(q * 0.118, 1.52, 1.759, 0.139, 0.085, 0.237, warm, 'stone');
    b.box(q * 0.168, 2.096, 1.582, 0.131, 0.154, 0.15, weathered, 'stone');
    b.box(q * 0.089, 2.033, 1.758, 0.049, 0.033, 0.033, '463f34');
  }
}
function dabotap(s, x, z) {
  const b = s.frame(x, z);
  s.block(0, 0, 3.846, 3.846);
  s.shadow(0.47, 0.48, 8.91, 8.65, 0.73);
  s.shadow(1.71, 1.39, 9.21, 7.98, 0.31);
  plinth(b, 3.814, 0.01, 0.192, weathered);
  plinth(b, 3.632, 0.202, 0.931, granite);
  plinth(b, 3.856, 1.133, 0.232, warm);
  sides(s, x, z, 4, (g) => {
    s.block(0, 2.318, 2.186, 1.425);
    for (let j = 0; j < 7; j++)
      g.box(
        0,
        0.0968 * (7 - j),
        1.937 + j * 0.169,
        1.668,
        0.194 * (7 - j),
        0.176,
        j % 2 ? 'aba390' : 'b4ab97',
        'stone',
        false
      );
    for (const q of both) {
      const u = q * 0.934;
      for (const [v, h] of [
        [1.763, 1.979],
        [2.969, 0.787]
      ]) {
        g.box(u, h / 2, v, 0.241, h, 0.251, warm, 'stone');
        g.turn(
          u,
          h,
          v,
          [
            [0.157, 0],
            [0.149, 0.118],
            [0.087, 0.172],
            [0.072, 0.202]
          ],
          granite,
          'stone',
          6
        );
      }
      g.stick([u, 1.93, 1.748], [u, 0.72, 2.95], 0.104, granite, 0.101, 4, 'stone');
      g.stick([u, 1.31, 1.747], [u, 0.173, 2.95], 0.19, weathered, 0.183, 4, 'stone');
    }
    stoneLion(g);
    g.box(1.079, 2.473, 1.079, 0.547, 2.226, 0.547, granite, 'stone');
    for (const [y, w] of [
      [1.452, 0.71],
      [3.364, 0.653],
      [3.581, 0.777]
    ])
      g.box(1.079, y, 1.079, w, 0.178, w, warm, 'stone');
    g.box(0, 3.796, 1.08, 3.364, 0.312, 0.482, weathered, 'stone');
    g.box(0, 3.963, 1.08, 3.736, 0.177, 0.553, granite, 'stone');
    for (const q of both) g.box(q * 0.551, 3.94, 1.565, 0.239, 0.321, 0.48, granite, 'stone');
  });
  plinth(b, 0.691, 1.365, 2.695, weathered);
  plinth(b, 3.675, 4.049, 0.216, 'bdb6a1');
  plinth(b, 3.859, 4.265, 0.153, granite);
  sides(s, x, z, 4, (g) => {
    for (let j = -2; j < 2; j++) {
      const u = j * 0.837;
      g.box(u, 4.839, 1.674, 0.132, 0.842, 0.132, warm, 'stone');
      g.turn(
        u,
        5.229,
        1.674,
        [
          [0.113, 0],
          [0.097, 0.102],
          [0.035, 0.137]
        ],
        granite,
        'stone',
        6
      );
    }
    for (const h of [4.594, 5.132]) g.box(0, h, 1.674, 3.42, 0.109, 0.109, granite, 'stone');
  });
  b.turn(
    0,
    4.418,
    0,
    [
      [1.502, 0],
      [1.5, 0.123],
      [1.283, 0.228],
      [1.268, 0.39],
      [1.17, 0.434],
      [1.038, 1.195],
      [1.31, 1.27],
      [1.384, 1.467]
    ],
    granite,
    'stone',
    8
  );
  const support = (g, r, h, w) => {
    g.turn(
      0,
      h,
      r,
      [
        [w * 1.34, 0],
        [w, 0.136],
        [w * 0.93, 0.564],
        [w * 1.07, 0.591],
        [w * 0.93, 0.65],
        [w, 1.12],
        [w * 1.438, 1.238]
      ],
      warm,
      'stone',
      8
    );
  };
  sides(s, x, z, 8, (g) => {
    support(g, 1.34, 4.593, 0.097);
    g.box(0, 6.226, 1.296, 0.116, 0.828, 0.116, warm, 'stone');
    g.turn(
      0,
      6.64,
      1.296,
      [
        [0.098, 0],
        [0.078, 0.121],
        [0.021, 0.149]
      ],
      granite,
      'stone',
      6
    );
    for (const y of [6.02, 6.538]) {
      g.stick([0, y, 1.296], [0.9164, y, 0.9164], 0.07, granite, 0.07, 4, 'stone');
    }
    support(g, 0.81, 5.956, 0.114);
  });
  b.turn(
    0,
    5.86,
    0,
    [
      [1.446, 0],
      [1.425, 0.118],
      [0.749, 0.163],
      [0.617, 0.349],
      [0.618, 1.179],
      [0.892, 1.245],
      [0.958, 1.373]
    ],
    weathered,
    'stone',
    8
  );
  petals(b, 0, 6.995, 0, 1.185, 0.618, 16, granite);
  b.turn(
    0,
    7.228,
    0,
    [
      [0.83, 0],
      [1.14, 0.261],
      [1.14, 0.387],
      [0.936, 0.422],
      [0.91, 0.58],
      [1.179, 0.682],
      [1.46, 0.796],
      [1.558, 0.899, '736b59'],
      [1.57, 1.054],
      [0.621, 1.43, 'bab39f'],
      [0.521, 1.532]
    ],
    granite,
    'stone',
    8
  );
  sides(s, x, z, 8, (g) => {
    g.stick([0, 8.638, 0.514], [0, 8.388, 1.581], 0.038, weathered, 0.049, 5, 'stone');
    g.turn(
      0,
      8.319,
      1.48,
      [
        [0.098, 0],
        [0.076, 0.179],
        [0.02, 0.219]
      ],
      warm,
      'stone',
      6
    );
  });
  b.turn(
    0,
    8.747,
    0,
    [
      [0.46, 0],
      [0.42, 0.237],
      [0.331, 0.324],
      [0.377, 0.396],
      [0.362, 0.516],
      [0.144, 0.704],
      [0.156, 0.766],
      [0.497, 0.84],
      [0.44, 0.98],
      [0.14, 1.1],
      [0.241, 1.188],
      [0.113, 1.291],
      [0.039, 1.494]
    ],
    granite,
    'stone',
    8
  );
  petals(b, 0, 9.369, 0, 0.396, 0.285, 8, warm);
}

// Gable and pantiles drawn in strips. The underside is a separate ink wash.
// Also used above the straight rows of pillars flanking the temple.
function tiled(b, w, d, y, rise, light = false) {
  const end = 0.13,
    thickness = 0.113;
  const point = (u, v, side, offset = 0) => [
    u * w * 0.5,
    y + rise * ((1 - v) * 0.69 + (1 - v) ** 2 * 0.31) + end * u ** 4 * (0.43 + 0.57 * v) + offset,
    side * v * d * 0.5
  ];
  for (const side of both) {
    for (let i = -4; i < 4; i++) {
      const u = i * 0.25,
        v = u + 0.25;
      for (let j = 0; j < 3; j++) {
        const a = j / 3,
          c = (j + 1) / 3;
        b.quad(
          point(u, a, side),
          point(u, c, side),
          point(v, c, side),
          point(v, a, side),
          light ? '686356' : '544f47',
          'roof'
        );
      }
      b.quad(
        point(u, 1, side, -thickness),
        point(u, 0, side, -thickness),
        point(v, 0, side, -thickness),
        point(v, 1, side, -thickness),
        '59412f',
        'timber'
      );
      b.quad(
        point(u, 1, side, -thickness),
        point(u, 1, side),
        point(v, 1, side),
        point(v, 1, side, -thickness),
        'c0b29d',
        'stone'
      );
    }
    const n = Math.round(w / (light ? 0.286 : 0.225));
    for (let i = 0; i <= n; i++) {
      const u = (2 * i) / n - 1;
      for (let j = 0; j < 3; j++) {
        const a = j / 3,
          c = (j + 1) / 3;
        const col = i % 4 ? '2f2e2a' : '413b35';
        b.quad(
          point(u - 0.003, a, side, 0.025),
          point(u - 0.003, c, side, 0.025),
          point(u + 0.003, c, side, 0.025),
          point(u + 0.003, a, side, 0.025),
          col
        );
      }
      const [x, h, z] = point(u, 1, side);
      b.quad(
        [x - 0.072, h + 0.045, z + side * 0.02],
        [x + 0.072, h + 0.045, z + side * 0.02],
        [x + 0.057, h - 0.083, z + side * 0.02],
        [x - 0.057, h - 0.083, z + side * 0.02],
        '393430'
      );
    }
    b.tri(
      [side * (w * 0.5 - 0.381), y - 0.024, -d * 0.4],
      [side * (w * 0.5 - 0.381), y + rise - 0.14, 0],
      [side * (w * 0.5 - 0.381), y - 0.024, d * 0.4],
      'c8bba4'
    );
    b.stick(point(side, 0, 1), point(side, 1, 1), 0.091, '383533', 0.122);
    b.stick(point(side, 0, -1), point(side, 1, -1), 0.091, '383533', 0.122);
  }
  for (const [u, v] of [
    [-1, -0.7],
    [-0.7, 0.7],
    [0.7, 1]
  ]) {
    b.stick(point(u, 0, 1, 0.04), point(v, 0, 1, 0.04), 0.136, 'c1b69e', 0.146, 4, 'stone');
    b.stick(point(u, 0, 1, 0.17), point(v, 0, 1, 0.17), 0.072, ink, 0.085);
  }
}
function stoneLamp(s, x, z) {
  const b = s.frame(x, z);
  s.block(0, 0, 0.736, 0.736);
  s.shadow(0, 0, 1.81, 1.78);
  plinth(b, 0.85, 0, 0.135);
  b.turn(
    0,
    0.129,
    0,
    [
      [0.415, 0],
      [0.402, 0.11],
      [0.272, 0.21],
      [0.179, 0.256],
      [0.146, 0.896],
      [0.237, 0.95],
      [0.453, 1.123],
      [0.44, 1.219]
    ],
    weathered,
    'stone',
    8
  );
  b.turn(
    0,
    1.32,
    0,
    [
      [0.36, 0],
      [0.36, 0.672],
      [0.53, 0.696],
      [0.166, 1.003],
      [0.17, 1.101],
      [0.102, 1.269],
      [0.034, 1.339]
    ],
    warm,
    'stone',
    8
  );
  sides(s, x, z, 4, (g) => {
    g.panel(0, 1.667, 0.366, 0.19, 0.441, 'ffdd97', 'lantern');
  });
  (b.lamps ??= []).push([x, 1.675, z, 0.173]);
}
function bulguksa(s, x, place) {
  const { town } = s;
  const z = -2.17;
  seokgatap(s, x - 5.236, z);
  dabotap(s, x + 5.236, z);
  s.flush();
  const b = s.frame(x, -13.71);
  b.box(0, 0.363, 0, 14.522, 0.726, 8.132, '9c927d', 'stone', false);
  b.box(0, 0.743, 0, 14.697, 0.156, 8.263, warm, 'stone', false);
  s.shadow(0, 0, 21.71, 14.8, 0.8);
  s.block(0, 0, 14.71, 8.259);
  for (const j of [-1, 0, 1]) {
    for (let i = 0; i < 5; i++)
      b.box(
        j * 5.235,
        0.081 * (5 - i),
        4.255 + i * 0.279,
        2.27,
        0.162 * (5 - i),
        0.292,
        'b8ad95',
        'stone',
        false
      );
    s.block(j * 5.235, 4.797, 2.314, 1.329);
  }
  paintedHall(s, x, -13.71, 13.24, 6.71, 0.867, 4.85, 5, { sign: '大雄殿', roofRise: 3.35, sideBays: 3 });
  s.flush();
  for (const side of both) {
    const g = s.frame(x + side * 13.249, -2.8, (-side * PI) / 2);
    s.shadow(0, 0, 31, 7.48, 0.66);
    g.box(0, 1.224, -1.167, 26.73, 2.448, 0.241, 'd6c5a4', 'paper');
    s.block(0, -1.167, 26.73, 0.241);
    for (let i = -5; i <= 5; i++) {
      const u = i * 2.66;
      for (const q of both) {
        g.box(u, 0.144, q * 1.131, 0.346, 0.288, 0.34, granite, 'stone', false);
        g.box(u, 1.358, q * 1.131, 0.226, 2.43, 0.216, '944737', 'timber');
        s.block(u, q * 1.131, 0.284, 0.284);
      }
      g.box(u, 2.521, 0, 0.166, 0.203, 3.18, '527266', 'timber');
      if (i % 3 === 0) lantern(g, u + 0.72, 1.85, 1.532, 0.158);
    }
    g.box(0, 2.483, 1.138, 26.92, 0.242, 0.224, '764334', 'timber');
    tiled(g, 27.63, 3.44, 2.741, 1.05, true);
    town.roofShade.push([x + side * 13.249, -2.8, 1.57, 13.597, 'stone']);
    stoneLamp(s, x + side * 8.81, 6.419);
    s.flush();
  }
  town.special = place(town, '불국사 두 탑', x, z, lookout(x, 20.966, x, -6, 0.151));
  place(town, '다보탑', x + 5.236, z, lookout(x + 1.453, 7.791, x + 5.236, z, 0.335));
  place(town, '석가탑', x - 5.236, z, lookout(x - 1.472, 7.618, x - 5.236, z, 0.274));
  place(town, '대웅전 앞', x, -10.85, lookout(x, -2.64, x, -12.9, 0.315));
  town.reading = { x: x + 4.17, z: 8.54, code: 'court-gyeongju' };
  town.insights = [
    { x: x + 3.04, z: 0.882, code: 'tower-dabo' },
    { x: x - 3.111, z: 0.992, code: 'tower-seokga' }
  ];
}
export const monumentNotes = {
  ...templeNotes,
  'tower-dabo': [
    '돌사자가 지키는 탑',
    '다보탑 계단을 지키는 사자는 본래 네 마리였다. 지금은 한 마리만 남았지만 이 뜰에서는 옛 기록을 따라 네 방향에 모두 두었다. 돌기둥 사이 빈 곳을 보자. 탑 너머의 하늘이 조금씩 비친다.'
  ],
  'tower-seokga': [
    '지붕돌 아래 다섯 단',
    '석가탑에는 지붕돌마다 아래쪽에 다섯 단의 받침을 깎았다. 맨 위에는 네모난 받침인 노반과 엎은 그릇 모양의 복발, 위로 핀 꽃인 앙화를 두었다. 오늘 보는 더 높은 머리 장식은 1973년에 보완한 모습이다.'
  ],
  mandae: [
    '일곱 칸에 담은 산',
    '만대루에 서면 지붕에 가려 하늘은 한 뼘이 되고 먼 산이 성큼 다가온다. 기둥에서 기둥까지가 한 칸이다. 마루에서 앞뒤로 몇 걸음 옮겨 보며 산의 높이가 어떻게 달라 보이는지 살펴보자.'
  ],
  printing: [
    '종이에 옮겨 온 쇳글',
    '돌이나 쇠에 새긴 글에 종이를 대고 눌러 굴곡을 낸 다음, 먹을 가볍게 두드리면 글씨가 종이 위에 떠오른다. 이를 탁본이라 한다. 오래된 글씨의 획과 모양을 먼 곳으로 전하는 한 방법이었다.'
  ]
};

function scholarHall(s, x, z, w, d, bays, yaw = 0, sign) {
  const b = s.frame(x, z, yaw);
  s.block(0, 0, w + 0.591, d + 0.412);
  s.shadow(0, 0, w + 3.88, d + 3.78, 0.81);
  b.box(0, 0.206, 0, w + 0.596, 0.413, d + 0.581, weathered, 'stone', false);
  b.box(0, 0.431, 0, w + 0.481, 0.093, d + 0.447, '816145', 'boards', false);
  b.box(0, 1.697, -0.354, w, 2.441, d - 0.855, 'dccdb1', 'paper', false);
  const step = w / bays;
  const front = d * 0.5;
  for (let i = 0; i <= bays; i++) {
    const u = -w / 2 + i * step;
    b.box(u, 1.695, front, 0.192, 2.746, 0.202, wood, 'timber', false);
    if (i === bays) break;
    const a = u + step / 2;
    b.panel(a, 1.533, front - 0.761, step - 0.148, 1.889, 'b8ad91', 'screen');
    for (const q of [-1, 0, 1])
      b.box(
        a + q * (step - 0.181) * 0.493,
        1.583,
        front - 0.709,
        0.079,
        2.226,
        0.075,
        '674934',
        'timber',
        false
      );
    for (const h of [0.645, 2.465]) b.box(a, h, front - 0.68, step, 0.088, 0.089, wood, 'timber', false);
  }
  for (const side of both) {
    b.box(0, 2.806, side * front, w + 0.46, 0.299, 0.274, wood, 'timber');
    b.box(0, 2.993, side * (front + 0.134), w + 0.52, 0.091, 0.247, rail, 'timber');
    if (sign) lantern(b, side * w * 0.406, 2.212, front + 0.17, 0.156);
  }
  tiled(b, w + 1.78, d + 1.686, 3.09, sign ? 1.783 : 1.186, !sign);
  if (sign) {
    plaque(b, sign, 0, 2.714, front + 0.253, 2.02, 0.601);
    for (let j = 0; j < 3; j++)
      b.box(
        0,
        (3 - j) * 0.068,
        front + 0.382 + j * 0.299,
        2.056,
        (3 - j) * 0.14,
        0.31,
        granite,
        'stone',
        false
      );
    s.block(0, front + 0.679, 2.11, 0.96);
  }
}
const floor = 1.258,
  center = -0.12,
  edge = 2.291,
  steps = 2.458;
export function mandaeHeight(delta, z) {
  const d = Math.abs(z - center) - edge;
  if (delta < 9.861 && d <= 0) return floor;
  return delta < 1.305 && d > 0 && d < steps ? floor * (1 - d / steps) : 0;
}
function studyTable(s, u, v, h, book = true) {
  const b = s.b;
  s.block(u, v, 1.156, 0.635);
  b.box(u, h + 0.307, v, 1.191, 0.062, 0.596, '815434', 'boards');
  for (const q of both) b.box(u + q * 0.465, h + 0.154, v, 0.091, 0.308, 0.504, '573a2c', 'timber', false);
  if (book) {
    for (const q of both) {
      b.box(u + q * 0.2, h + 0.36, v, 0.385, 0.053, 0.438, 'eed9ab', 'paper', false);
      for (let j = 0; j < 6; j++) {
        const x = u + q * (0.068 + 0.053 * j);
        b.flat(x, h + 0.388, v - 0.035, 0.015, j === 3 ? 0.21 : 0.298, '755e40');
      }
    }
    b.box(u + 0.477, h + 0.365, v, 0.111, 0.053, 0.216, '302c29', 'stone');
  } else {
    for (let i = 0; i < 4; i++) {
      b.box(
        u + 0.108,
        h + 0.386 + i * 0.083,
        v,
        0.597,
        0.081,
        0.453,
        i % 2 ? '796046' : 'b2a07c',
        'paper',
        false
      );
    }
    for (let i = 0; i < 4; i++)
      b.stick([u - 0.401, h + 0.335, v], [u - 0.403 + 0.04 * i, h + 0.683, v + i * 0.03], 0.024, rail, 0.014);
    b.turn(
      u - 0.348,
      h + 0.336,
      v + 0.059,
      [
        [0.102, 0],
        [0.095, 0.199]
      ],
      wood,
      'timber',
      6
    );
  }
}
function nakdong(s, x) {
  const b = s.frame();
  // The bank lies just past the last row of trees. Keep the centre clear
  // to see a ribbon of moving water beneath the taller rocks opposite.
  b.flat(x, -1.08, 22.89, 35.536, 10.12, 'ff00ff', 'white', 0);
  (s.town.pools ??= []).push([x - 16.42, 18.58, x + 16.42, 27.86]);
  b.box(x, -0.564, 18.014, 34.2, 1.142, 0.531, '927859', 'stone', false);
  b.box(x, -0.425, 27.128, 34.15, 2.152, 1.609, '826b53', 'stone', false);
  s.block(x, 20.631, 33.1, 5.291);
  for (let j = -14; j <= 14; j++) {
    const u = x + j * 1.184,
      v = 18.01 + s.rand() * 0.45;
    rock(s, u, -1.186, v, 0.568 + s.rand() * 0.31, 1.033 + s.rand() * 0.39, 'granite', 6);
    if (j % 3 !== 0) grass(s, u, 17.602 + s.rand() * 0.29, 0.271 + s.rand() * 0.579);
  }
  for (let j = -5; j <= 5; j++) {
    const u = x + j * 3.421;
    rock(s, u, -1.996, 28.639, 3.482, 8.74 + sin(j * 4.013) * 2.79 + s.rand() * 2.81, 'peak', 8);
    rock(s, u, -1.536, 26.652, 2.08, 1.763 + s.rand() * 1.429, 'mound', 7);
  }
  // Foliage on the far bank breaks up the hard edge of the stone.
  for (let j = 0; j < 32; j++) {
    const u = x - 16.5 + j * 1.077,
      v = 25.019 + s.rand() * 0.62;
    const y = 0.293 + s.rand() * 1.173;
    rock(s, u, -1.484, v, 0.837 + s.rand() * 0.521, 1.342 + s.rand() * 0.748, 'granite', 7);
    const h = 2.39 + s.rand() * 1.822;
    const c = j % 7 === 1 ? 'c1603e' : j % 5 === 4 ? 'aa8540' : '50563e';
    b.stick([u, -0.462, v], [u - 0.64, y + h * 0.33, v], 0.091, ink, 0.046);
    for (let m = 0; m < 5; m++)
      b.panel(
        u - 0.421 + sin(4.65 * m) * 0.638,
        y + h * m * 0.144,
        v - 0.377,
        0.89 + h * (0.55 - 0.082 * m),
        h * 0.304,
        tint(c, 0.841 + m * 0.103),
        j % 7 === 1 ? 'maple' : 'pine'
      );
  }
  for (const q of both) {
    plant(s, x + q * 10.354, 17.151, 7.69, q > 0 ? 'willow' : 'maple', -0.22 * q);
    s.frame();
    s.block(x + q * 10.354, 17.151, 0.626, 0.627);
    for (let j = 0; j < 8; j++) {
      const u = x + q * (7.02 + j * 1.098),
        z = 17.96 - 1.011 * s.rand();
      rock(s, u, -0.512, z, 0.47 + 0.37 * s.rand(), 0.748 + s.rand() * 0.388, 'mound', 7);
      s.block(u, z, 0.857, 0.84);
    }
  }
  skiff(s.frame(x - 2.956, 22.451, -0.092));
  s.flush();
}
function byeongsan(s, x, place) {
  const { town } = s;
  scholarHall(s, x, -14.153, 11.987, 5.411, 5, 0, '立敎堂');
  for (const q of both) scholarHall(s, x + q * 11.904, -9.284, 6.87, 3.614, 3, (-q * PI) / 2);
  s.flush();
  const b = s.frame(x, center),
    span = 2.72,
    half = 3.5 * span;
  s.shadow(0, 0, 25.64, 9.33, 0.79);
  town.roofShade.push([x, center, half + 0.381, edge, 'timber']);
  b.box(0, floor - 0.144, 0, 2 * half + 0.62, 0.281, edge * 2, '87694b', 'boards');
  for (let j = -3; j <= 3; j++) {
    b.flat(j * span, floor + 0.0017, 0, span - 0.128, edge * 2 - 0.04, j % 2 ? '9e7958' : 'ab8864', 'boards');
  }
  for (let i = -3.5; i <= 3.5; i++) {
    const u = span * i;
    b.box(u, floor - 0.278, 0, 0.211, 0.14, 4.812, ink, 'timber');
    b.box(u, 4.041, 0, 0.221, 0.268, 5.347, wood, 'timber');
    b.box(u, 4.873, 0, 0.163, 0.206, 3.262, wood, 'timber');
    b.box(u, 4.593, 0, 0.186, 1.633, 0.173, wood, 'timber');
    if (Math.abs(i) === 3.5) {
      b.box(u, floor + 0.467, 0, 0.142, 0.118, 4.22, rail, 'timber');
      s.block(u, 0, 0.238, edge * 2);
    }
    for (const q of both) {
      const z = q * 2.104,
        offset = sin(i * 17 + q * 1.61) * 0.104;
      b.turn(
        u,
        0,
        z,
        [
          [0.263, 0],
          [0.226, 0.226]
        ],
        weathered,
        'stone',
        7
      );
      const a = [u, 0.207, z],
        c = [u + offset, 1.053, z + 0.031],
        d = [u, floor, z];
      b.stick(a, c, 0.155, wood, 0.181, 7, 'timber');
      b.stick(c, d, 0.181, wood, 0.152, 7, 'timber');
      b.stick(d, [u - offset, 2.426, z], 0.143, wood, 0.134, 8, 'timber');
      b.stick([u - offset, 2.426, z], [u, 4.11, z], 0.134, wood, 0.121, 8, 'timber');
      b.box(u, 3.89, z, 0.387, 0.215, 0.307, '73553c', 'timber');
      b.box(u, 4.103, z, 0.71, 0.123, 0.264, '846648', 'timber');
      if (i === -0.5 || i === 3.5) continue;
      b.box(u + span / 2, 1.71, z, span, 0.102, 0.109, rail, 'timber');
      for (const r of [0.25, 0.5, 0.75])
        b.box(u + span * r, 1.46, z, 0.056, 0.433, 0.063, wood, 'timber', false);
    }
  }
  for (const q of both) {
    b.box(0, 4.11, 2.102 * q, half * 2 + 0.593, 0.257, 0.281, wood, 'timber');
    b.box(0, 4.264, 2.377 * q, half * 2 + 0.847, 0.149, 0.147, rail, 'timber');
    b.box(0, 1.121, 2.281 * q, half * 2 + 0.481, 0.316, 0.206, wood, 'timber');
    for (const k of both) {
      s.block(k * 5.476, 2.153 * q, 8.484, 0.388);
      // Keep the rim of the stairs solid at the top and open below.
      s.block(k * 1.315, 3.148 * q, 0.12, 1.914);
      b.stick(
        [k * 1.232, 0.155, q * 4.741],
        [k * 1.232, 1.297, q * 2.321],
        0.143,
        weathered,
        0.14,
        4,
        'stone'
      );
    }
    for (let i = 0; i < 8; i++) {
      const h = (floor * (8 - i)) / 8;
      b.box(
        0,
        h / 2,
        (edge + ((i + 0.5) * steps) / 8) * q,
        2.339,
        h,
        0.309,
        i % 2 ? 'a69882' : 'b8ad95',
        'stone',
        false
      );
    }
  }
  studyTable(s, -4.419, 0.735, floor);
  studyTable(s, 6.28, -0.642, floor, false);
  tiled(b, 21.187, 6.544, 4.382, 1.729);
  plaque(b, '晩對樓', 0, 3.917, 2.445, 2.178, 0.673);
  for (const q of both) lantern(b, q * 6.438, 3.391, 2.642, 0.149);
  s.flush();
  nakdong(s, x);
  town.special = place(town, '병산서원', x, center, lookout(x + 0.126, 17.061, x, center, 0.088));
  place(town, '만대루에서 본 산', x, 1.637, lookout(x - 2.721, 0.184, x - 2.357, 18.442, -0.094));
  place(town, '물가의 나룻배', x - 3.397, 17.55, lookout(x - 5.786, 16.913, x - 2.447, 22.435, -0.155));
  place(town, '입교당', x, -12.34, lookout(x + 0.162, -4.88, x, -12.3, 0.071));
  town.reading = { x: x - 3.021, z: 6.42, code: 'court-andong' };
  town.insights = [{ x: x - 4.216, z: 0.61, code: 'mandae' }];
}

// Iron cylinders stand between two granite piers. The third band carries
// a stylised indication of the relief, not a transcription of the text.
function cheongju(s, x, place) {
  const { town } = s;
  const z = -2.42;
  const b = s.frame(x, z);
  s.shadow(0.16, 0.21, 3.98, 2.75, 0.72);
  s.block(0, 0, 1.692, 1.091);
  b.box(0, 0.07, 0, 1.719, 0.146, 1.077, weathered, 'stone', false);
  for (const q of both) {
    const u = q * 0.467;
    b.box(u, 2.042, 0, 0.399, 4.066, 0.709, granite, 'stone', false);
    b.box(u, 4.12, 0, 0.372, 0.103, 0.674, granite, 'stone', false);
    b.box(u, 4.205, 0, 0.327, 0.073, 0.604, weathered, 'stone', false);
    for (const side of both) {
      b.box(u + q * 0.163, 2.068, 0.35 * side, 0.026, 3.943, 0.035, '8d8879', 'stone', false);
      b.box(u, 3.744, side * 0.36, 0.142, 0.193, 0.035, '676253', 'stone', false);
    }
  }
  for (let j = 0; j < 20; j++) {
    const col = ['564837', '494039', '574c40', '46423b', '4d493e'][j % 5];
    b.turn(
      0,
      0.151 + j * 0.655,
      0,
      [
        [0.226, 0],
        [0.226, 0.028, '332e29'],
        [0.214, 0.045],
        [0.214, 0.606],
        [0.224, 0.621],
        [0.224, 0.643, '675847'],
        [0.208, 0.655, '302b23']
      ],
      col,
      'paper',
      12,
      false
    );
  }
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.276;
    const g = s.frame(x, z, a);
    for (let k = 0; k < 13; k++) {
      if (k < 2 && j % 3 === 0) continue;
      const y = 2.054 - k * 0.039;
      const col = (j + k) % 3 ? '8a775f' : '756148';
      g.panel(0, y, 0.219, 0.022, 0.023, col, 'paper');
      g.panel(-0.008, y, 0.22, 0.008, 0.029, '5b4b39', 'paper');
    }
  }
  s.flush();
  for (const q of both) {
    scholarHall(s, x + q * 12.176, -5.831, 12.619, 4.232, 5, (-q * PI) / 2);
    const g = s.frame(x + q * 8.734, -3.221, (-q * PI) / 2);
    for (let j = 0; j < 3; j++) {
      studyTable(s, -j * 1.254, 0, 0.38, j < 2);
      g.box(-j * 1.254, 0.236, 0, 1.249, 0.47, 0.604, '72543a', 'boards', false);
    }
    for (let i = 0; i < 4; i++) {
      const v = 2.231 + 1.026 * i;
      g.box(v, 0.052, 0, 0.811, 0.104, 0.826, weathered, 'stone', false);
      g.turn(
        v,
        0.108,
        0,
        [
          [0.35, 0],
          [0.333, 0.194],
          [0.264, 0.223]
        ],
        granite,
        'stone',
        8
      );
      s.block(v, 0, 0.792, 0.78);
    }
    s.frame();
    lampPost(s, x + q * 7.168, 5.564, 3.071, -q);
    s.flush();
  }
  // Remnants of paving and a row of round foundation stones mark the lost hall.
  const g = s.frame(x, -14.311);
  for (let j = -3; j <= 3; j++) {
    for (let k = -1; k <= 1; k++) {
      if (j === 1 && k === 1) continue;
      const u = j * 2.689,
        v = k * 2.737;
      g.box(u, 0.059, v, 0.832, 0.118, 0.853, '93846d', 'stone', false);
      g.turn(
        u,
        0.108,
        v,
        [
          [0.368, 0],
          [0.346, 0.155],
          [0.254, 0.197]
        ],
        j % 2 ? warm : granite,
        'stone',
        8
      );
      s.block(u, v, 0.794, 0.792);
      s.shadow(u, v, 1.714, 1.736);
    }
  }
  for (let k = 0; k < 24; k++) {
    const u = -9.586 + s.rand() * 19.21,
      v = -3.092 + s.rand() * 6.21;
    g.flat(u, 0.014, v, 0.291 + s.rand() * 0.371, 0.166 + s.rand() * 0.184, 'b19e7c', 'stone');
  }
  s.flush();
  town.special = place(town, '용두사지 철당간', x, z, lookout(x - 2.398, 14.847, x, z, 0.268));
  place(town, '셋째 철통', x, z + 0.46, lookout(x + 0.19, 0.795, x, z, 0.035));
  place(town, '빈 절터', x, -13.786, lookout(x + 2.002, -9.44, x, -13.571, -0.222));
  town.reading = { x: x - 2.338, z: 0.624, code: 'court-cheongju' };
  town.insights = [{ x: x + 8.628, z: -3.253, code: 'printing' }];
}
const builders = { ...templePlans, gyeongju: bulguksa, andong: byeongsan, cheongju };
export function buildYard(s, x, place) {
  builders[s.town.stop.id](s, x, place, stoneLamp);
}
