import { sin, cos, PI, TAU, tint } from '../geometry.js';
import { wall, lantern, roof } from '../architecture.js';
import { lampPost } from '../river.js';
import { paintedHall, passage } from './palace.js';
import { plaque } from './lettering.js';
import { rock, dryWall, plant } from './terrain.js';
import { historicYards, historicKeepers, buildYard, mandaeHeight } from './monuments.js';
import { lookout } from './workshop.js';

const both = [-1, 1],
  ivory = 'dfd9c5',
  red = '9c4735',
  black = '392f27',
  teal = '42635d',
  ochre = 'cf9757';
export const districts = {
  ...historicYards,
  suwon: [
    '화홍문',
    '華虹門',
    '화성 북쪽 수원천 위에 세운 수문이다. 홍예 일곱 개로 물길을 나누고 그 위에 군사들이 드나드는 누각을 올렸다. 양쪽 둑으로 가서 돌무지개 위로 올라가 보자.'
  ],
  gaeseong: [
    '개성 남대문',
    '南大門',
    '개성 내성의 남쪽 문이다. 큰 돌을 쌓아 만든 홍예 위에 정면 세 칸의 단층 문루를 올렸다. 연복사에 불이 난 뒤 절에 있던 종을 이리로 옮겼다. 처마 아래 왼편에 걸린 종을 찾아보자.'
  ],
  jeonju: [
    '풍남문',
    '豐南門',
    '전라감영이 있던 전주 읍성의 남문이다. 불에 탄 문루를 영조 때 다시 지었다. 아래층의 높은 기둥이 위층까지 뻗어 지붕을 받치고 문 앞에는 방어를 위한 둥근 옹성이 있다.'
  ],
  tongyeong: [
    '세병관',
    '洗兵館',
    '정면 아홉 칸의 넓은 객사다. 통제영에서 임금을 상징하는 전패를 모셨다. 이름에는 은하수의 물로 무기를 깨끗이 씻고 평화를 맞길 바라는 뜻이 담겼다. 마루 안쪽에서 기둥 너머 마당을 내다보자.'
  ],
  pyeongyang: [
    '대동문',
    '大同門',
    '평양성에서 대동강을 향해 나가는 문이다. 반원으로 돌을 짜 맞춘 통로 위에 문루를 두 층으로 올렸다. 강가를 마주 본 널마루의 난간을 찾고 문 아래로 강바람이 들어오는 모습을 떠올려 보자.'
  ],
  jeju: [
    '관덕정',
    '觀德亭',
    '세종 때 제주목사가 군사들을 훈련시키기 위해 지은 정자다. 제주 읍성 안의 넓은 마당에 사람들이 모이는 자리이기도 했다. 깊게 내민 처마 아래에서 마당과 돌담을 바라보자.'
  ],
  gongju: [
    '공북루',
    '拱北樓',
    '공산성 북쪽 금강으로 난 문루다. 조선 후기에 북문 위에 누각을 올렸다. 강에서 성 안으로 들어가는 길과 성 위로 돌아가는 길이 여기에서 만난다.'
  ],
  hamheung: [
    '함흥본궁',
    '咸興本宮',
    '이성계가 왕위에 오르기 전 머무르던 터와 관련된 공간으로, 왕실 조상에게 제향을 올렸다. 문을 지나면 바깥을 가리던 담장 너머로 비로소 뜰이 열린다. 유람을 위해 여러 건물을 한 뜰로 모았다.'
  ]
};
export const hasDistrict = (id) => Object.hasOwn(districts, id);
export const districtNotes = Object.fromEntries(
  Object.entries(districts).map(([id, [name, , text]]) => ['court-' + id, [name, text]])
);
const bound = (t) => Math.min(1, Math.max(0, t));
const axis = 37.84;
export function districtSurface(town) {
  const id = town.stop.id;
  if (!hasDistrict(id)) return;
  const label = districts[id][0];
  const area = town.area,
    level = town.elevation;
  town.area = (p) => (p.x < 21 || p.z >= 23 ? area(p) : label);
  town.elevation = (p) => {
    const { x, z } = p;
    if (x < 21 || z >= 23) return level(p);
    const r = Math.abs(x - axis);
    if (id === 'andong') return mandaeHeight(r, z);
    if (id === 'suwon') {
      if (Math.abs(z + 6.3) < 2.22 && r < 10.31) return 1.488;
      if (r > 10.284 && r < 13.18 && z < -0.695 && z >= -8.52) return 1.488 * bound((-z - 0.695) / 3.49);
    }
    const width = id === 'tongyeong' ? 10.17 : id === 'jeju' ? 6.97 : 0;
    if (width && r < width + 0.25 && Math.abs(z - 1.55) < 4.43) return 0.436;
    if (width && r < 2.24 && z >= 5.98 && z <= 7.36) return 0.436 * bound((7.36 - z) / 1.38);
    return 0;
  };
}

function place(town, name, x, z, p, code) {
  const entry = { name, x, z, arrival: p, district: true };
  if (code) entry.code = code;
  town.places.push(entry);
  return entry;
}

// All seven openings are left hollow down to the stream. Ring stones
// share their spring line with the soffit so the water shows from the side.
export function sluice(s, axis = 37.84) {
  const { town } = s;
  const z = -6.3,
    span = 2.71,
    width = span * 3.5,
    d = 4.291;
  const b = s.frame(axis, z);
  b.flat(0, -1.08, -3.6, 20.592, 26.64, 'ff00ff', 'white', 0);
  (town.pools ??= []).push([axis - 10.286, -23, axis + 10.286, 3.4]);
  for (let j = -3; j <= 3; j++) {
    const x = j * span;
    const r = j === 0 ? 1.194 : 1.054,
      h = -0.583;
    const arch = (k, q, g = 0, t = 0) => [
      x + (r + g) * cos((k * PI) / 13),
      h + (r + g) * sin((k * PI) / 13),
      q * (d / 2 + t)
    ];
    for (let k = 0; k < 13; k++) {
      b.quad(arch(k, 1), arch(k + 1, 1), arch(k + 1, -1), arch(k, -1), '7b7567', 'stone');
      for (const q of both) {
        const p = arch(k, q),
          t = arch(k + 1, q);
        b.quad([p[0], 1.38, p[2]], [t[0], 1.38, p[2]], t, p, 'bcb5a3', 'stone');
        b.quad(
          arch(k, q, 0.278, 0.042),
          arch(k + 0.972, q, 0.278, 0.042),
          arch(k + 0.972, q, 0, 0.042),
          arch(k, q, 0, 0.042),
          tint(ivory, 0.78 + 0.18 * sin(k * 6.78 + j)),
          'paper'
        );
      }
    }
    for (const side of both) {
      const w = span * 0.5 - r;
      b.box(x + side * (r + w * 0.5), 0.118, 0, w + 0.013, 2.518, d, 'b1a993', 'stone', false);
      b.box(x + side * (r + w * 0.5), -0.817, 0, w + 0.11, 0.621, d + 0.11, 'cdc2aa', 'stone', false);
    }
    for (let i = 0; i < 6; i++) {
      const u = x + s.rand() * 1.72 - 0.84;
      b.flat(
        u,
        -1.056,
        2.31 + s.rand() * 2.8,
        0.13 + s.rand() * 0.16,
        0.33 + s.rand() * 0.71,
        'e1ede1',
        'shade',
        0.6
      );
    }
  }
  b.box(0, 1.372, 0, 21.46, 0.229, d + 0.112, 'c4b699', 'stone', false);
  for (const q of both) {
    for (let i = -10; i <= 10; i++) {
      const n = Math.abs(i) > 4;
      if (n) b.box(i, 1.786, q * d * 0.5, 0.93, 0.594, 0.28, 'c9c1a9', 'stone');
      if (n) b.box(i, 2.083, q * d * 0.5, 0.95, 0.091, 0.392, '46413b', 'roof');
    }
    b.box(0, 1.61, q * d * 0.5, 20.91, 0.319, 0.215, 'bdb099', 'stone', false);
    s.block(0, q * d * 0.5, 21.63, 0.222);
    b.box(q * 10.033, 0.069, 0, 1.111, 2.78, d, ivory, 'stone');
    b.box(q * 11.891, 0.715, 0, 3.24, 1.511, d, 'd1c4b1', 'stone');
    s.block(q * 11.94, -2.3, 3.26, 0.33);
    for (let j = 0; j < 10; j++) {
      const h = (10 - j) * 0.1487;
      b.box(q * 11.83, h * 0.5, 2.298 + j * 0.35, 2.987, h, 0.362, ivory, 'stone', false);
    }
    for (const sign of both) {
      const x = q * (11.83 + sign * 1.49);
      b.stick([x, 2.19, 2.16], [x, 0.739, 5.62], 0.063, black, 0.073, 6, 'timber');
      for (let k = 0; k < 6; k++)
        b.box(x, 1.771 - 0.28 * k, 2.16 + 0.69 * k, 0.121, 0.891, 0.131, red, 'timber');
      s.block(x, 3.965, 0.127, 3.672);
    }
    s.block(q * 13.38, 0, 0.241, 4.435);

    b.box(q * 10.404, -0.492, -3.55, 0.217, 1.181, 26.43, '978974', 'stone', false);
    b.box(q * 14.882, 0.971, 0, 3.472, 2.024, 2.36, 'aa9e8d', 'stone');
    for (let j = -1; j <= 1; j++) b.box(q * 14.882 + j, 2.319, 0, 0.844, 0.661, 1.43, ivory, 'stone');
    s.block(q * 14.882, 0, 3.47, 2.49);
  }
  b.box(0, -0.513, 9.798, 21.21, 1.01, 0.343, ivory, 'stone');
  b.box(0, -0.533, -16.77, 21.21, 1.123, 0.261, ivory, 'stone');
  town.blocks.push([axis - 10.29, -23, axis + 10.29, z - 2.1], [axis - 10.29, z + 2.1, axis + 10.29, 3.455]);
  town.crossings.push([axis - 10.29, z - 2.1, axis + 10.29, z + 2.1]);
  paintedHall(s, axis, z, 8.69, 3.362, 1.603, 2.83, 3, {
    sign: '華虹門',
    open: true,
    pass: true,
    sideBays: 2,
    roofRise: 1.891
  });
  for (const q of both) {
    b.box(0, 1.64, q * 1.794, 8.85, 0.316, 0.15, teal);
    for (let k = -2; k <= 2; k++) b.box(k * 1.728, 2.017, q * 1.742, 0.069, 0.63, 0.061, red);
    b.box(0, 2.344, q * 1.77, 8.82, 0.114, 0.146, red);
    lantern(b, q * 3.499, 3.364, 2.238, 0.183);
    for (let k = 0; k < 8; k++)
      b.box(q * (9.643 + 0.147 * k), 0.881, 0, 0.14, 0.736, 4.124, 'aa9c82', 'stone');
  }
  b.box(0, 1.506, 0, 8.921, 0.066, 3.703, '887259', 'boards');
  s.flush();
  for (const q of both) {
    plant(s, axis + q * 11.61, 5.056, 6.913, 'willow', -q * 0.214);
    s.flush();
    s.frame();
    lampPost(s, axis + q * 6.53, 4.355, 3.23, -q);
    for (let j = 0; j < 8; j++) {
      const x = axis + q * (2.306 + j * 0.992);
      rock(s, x, -1.214, 3.044, 0.563, 0.78 + s.rand() * 0.331, 'granite', 6);
    }
    s.flush();
  }
  place(town, '문루 위 물소리', axis + 6, z, lookout(axis + 0.314, z + 0.25, axis, 3.4, -0.16));
  place(town, '일곱 홍예', axis, 3.42, lookout(axis - 0.31, 5.28, axis, z, 0.11));
  town.special = place(town, '화홍문', axis, 11.68, lookout(axis - 1.946, 11.934, axis, z, 0.094));
  town.reading = { x: axis + 3.468, z: 3.86, code: 'court-suwon' };
}

// Keep a clear passage. One storey is used at Kaesong and Gongju,
// two at Jeonju and Pyongyang. The offsets distinguish each skyline.
function townGate(s) {
  const { town } = s,
    id = town.stop.id,
    [name, sign] = districts[id];
  const gongju = id === 'gongju',
    song = id === 'gaeseong',
    py = id === 'pyeongyang',
    jj = id === 'jeonju';
  const H = song ? 4.02 : gongju ? 3.87 : py ? 5.242 : 4.131;
  const z = jj ? -7.6 : -2.25;
  const w = song ? 13.9 : gongju ? 11.73 : py ? 17.23 : 15.84;
  const depth = py ? 6.8 : song ? 5.39 : 5.173;
  const r = py ? 2.038 : 1.71;
  const b = s.frame(axis, z);
  passage(b, 0, r, 0, H, gongju ? 1.39 : py ? 2.337 : 1.734, depth);
  const rockWidth = w / 2 - r;
  const mid = w / 2 - rockWidth / 2;
  for (const d of both) {
    b.box(d * mid, H / 2, 0, rockWidth, H, depth, 'c7bca8', 'stone', false);
    s.block(d * mid, 0, rockWidth + 0.268, depth + 0.08);
    const n = 9;
    for (let j = 0; j < n; j++) {
      const y = ((j + 0.5) * H) / n;
      const t = tint('d9d0bd', 0.73 + s.rand() * 0.23);
      b.box(d * mid, y, depth * 0.5 + 0.012, rockWidth, H / n - 0.021, 0.03, t, 'stone', false);
      for (let k = 1; k < rockWidth; k += 1.24) {
        const x = d * (r + k + (j % 2 ? 0.546 : 0));
        if (Math.abs(x) < w / 2)
          b.box(x, y, depth * 0.5 + 0.033, 0.019, H / n, 0.024, '857b71', 'paper', false);
      }
    }
    for (let j = -6; j <= 6; j++) {
      const y = H + 0.347,
        x = j * (w / 13);
      b.box(x, y, d * depth * 0.5, w / 13 - 0.027, 0.386, 0.251, ivory, 'stone', false);
      b.box(x, y + 0.223, d * depth * 0.5, w / 13, 0.083, 0.292, '5b5656');
    }
  }
  b.box(0, H + 0.055, 0, w + 0.451, 0.201, depth + 0.384, 'd5ccb8', 'paper');
  s.shadow(0, 0, w + 7, depth + 5, 0.73);
  s.shadow(0, 0, 4, depth + 5, 0.82);
  const high = py || jj;
  const short = gongju ? 2.57 : py ? 3.16 : 2.95;
  const color = gongju ? '89503c' : red;
  paintedHall(s, axis, z, w * 0.836, depth - 0.641, H + 0.224, short, high && jj ? 5 : gongju ? 5 : 3, {
    open: true,
    sideBays: py ? 3 : 2,
    rail: true,
    shade: color,
    sign: high ? null : sign,
    roofRise: high ? 1.84 : 2.139,
    signWidth: 3.51
  });
  if (song || py) {
    // The old bell is suspended in the side bay, clear of the main opening.
    const x = -w * 0.284,
      y = H + 0.391;
    b.turn(
      x,
      y,
      0,
      [
        [0.63, 0],
        [0.692, 0.141],
        [0.599, 0.223],
        [0.542, 1.113],
        [0.466, 1.426],
        [0.299, 1.558],
        [0.148, 1.582]
      ],
      '61513a',
      'paper',
      16
    );
    for (const h of [0.071, 0.206, 1.093, 1.34]) {
      const r = 0.668 - 0.097 * h;
      b.turn(
        x,
        y + h,
        0,
        [
          [r, 0],
          [r + 0.042, 0.037],
          [r, 0.086]
        ],
        '957749',
        'paper',
        16
      );
    }
    b.turn(
      x,
      y + 1.478,
      0,
      [
        [0.139, 0],
        [0.27, 0.181],
        [0.163, 0.412],
        [0.067, 0.489],
        [0.071, short - 1.585]
      ],
      black,
      'timber',
      8
    );
    for (let j = 0; j < 10; j++) {
      const a = (TAU * j) / 10;
      b.turn(
        x + sin(a) * 0.549,
        y + 0.549,
        cos(a) * 0.549,
        [
          [0.073, 0],
          [0.149, 0.11],
          [0.026, 0.326]
        ],
        '8c704b',
        'paper',
        6
      );
    }
  }
  if (high)
    paintedHall(s, axis, z, w * (jj ? 0.619 : 0.71), depth - 1.91, H + 0.335 + short, py ? 2.936 : 2.424, 3, {
      sideBays: py ? 3 : 2,
      open: py,
      rail: py,
      sign,
      roofRise: py ? 2.816 : 2.49,
      signWidth: 3.464,
      signHeight: 0.934
    });
  for (const d of both) {
    const front = s.frame(axis, z);
    lantern(front, d * w * 0.278, H + short - 0.867, depth * 0.5 + 0.423, 0.264);
    front.box(d * 0.79, H - 0.561, depth * 0.5 + 0.071, 0.521, 0.729, 0.172, ivory, 'stone');
    const span = 17.75 - w / 2;
    s.frame(axis + (d * (w + span)) / 2, z);
    wall(s, span, H * (py ? 0.658 : 0.794), true);
    s.flush();
    s.frame(axis, z);
  }
  if (jj) {
    // Two curved arms of the barbican wrap the approach to Pungnammun.
    for (const q of both)
      for (let j = 0; j < 12; j++) {
        const a = (j + 0.5) * 0.108;
        const x = axis + q * 8.88 * cos(a),
          t = z + 4.02 + 8.88 * sin(a);
        const g = s.frame(x, t, q * (PI * 0.5 - a));
        g.box(0, 1.136, 0, 1.058, 2.316, 1.313, 'b2a691', 'stone', false);
        g.box(0, 2.578, 0, 0.917, 0.562, 0.694, 'cbbea9', 'stone');
        g.box(0, 2.899, 0, 0.994, 0.115, 0.756, '5b5552', 'roof');
        g.box(0, 2.571, 0.352, 0.109, 0.211, 0.04, black);
        s.block(0, 0, 0.984, 1.331);
      }
  }
  if (py || gongju) {
    s.frame();
    for (let k = -1; k <= 1; k++) {
      const u = axis + k * 6.78;
      for (let j = 0; j < 3; j++)
        rock(s, u + j * 1.751, -0.124, -19.34, 0.874 + s.rand() * 0.88, 0.913 + s.rand() * 0.88);
    }
    for (const q of both) plant(s, axis + q * 8.442, -13.07, 7.422, 'willow', q * 0.22);
  }
  for (const q of both) {
    s.frame();
    lampPost(s, axis + q * (r + 0.995), z + depth * 0.5 + 1.244, 3.42, q);
  }
  town.special = place(
    town,
    name,
    axis,
    z,
    lookout(axis + (py ? 2.119 : -1.17), 15.724, axis, z, high ? 0.236 : 0.164)
  );
  place(town, '성문 안쪽', axis, z - 4.233, lookout(axis - 0.68, z - 5.619, axis, z, 0.231));
  town.reading = { x: axis + 1.951, z: z + depth * 0.5 + 0.611, code: 'court-' + id };
}

// SeByeonggwan and Gwandeokjeong share the broad view through the
// pillars, with different planes, bay counts and interior timbers.
function openHall(s) {
  const { town } = s,
    id = town.stop.id,
    [name, sign] = districts[id];
  const big = id === 'tongyeong',
    x = axis,
    z = 1.55,
    w = big ? 19.41 : 13.014;
  const h = big ? 4.064 : 3.413,
    bays = big ? 9 : 5,
    side = big ? 5 : 4;
  const b = s.frame(x, z);
  b.box(0, 0.134, 0, w + 0.991, 0.254, 8.86, ivory, 'stone', false);
  b.box(0, 0.336, 0, w + 0.848, 0.197, 8.716, big ? '898780' : '967353', big ? 'stone' : 'boards');
  if (big)
    for (let j = -14; j <= 14; j++) {
      b.box(j * 0.672, 0.442, 0, 0.011, 0.004, 8.671, '675e52');
      if (j % 2 === 0) b.box(0, 0.442, j * 0.307, w + 0.847, 0.004, 0.012, '675e52');
    }
  for (let j = 0; j < 3; j++)
    b.box(0, 0.072 + j * 0.072, 5.501 - j * 0.45, 4.355, 0.145 * (j + 1), 0.469, 'cbc1ac', 'stone');
  paintedHall(s, x, z, w, 7.301, 0.469, h, bays, {
    sign,
    sideBays: side,
    open: true,
    pass: true,
    roofRise: big ? 3.16 : 2.718,
    signWidth: big ? 4.717 : 3.72,
    signHeight: big ? 1.31 : 1.001
  });
  for (let j = 0; j <= bays; j++) {
    const u = (j / bays - 0.5) * w;
    b.box(u, h + 0.249, 0, 0.293, 0.361, 8.968, teal, 'timber');
    b.box(u, h + 0.077, 0, 0.124, 0.087, 8.25, red);
    b.box(u, h + 0.732, 0, 0.239, 0.341, 5.52, red, 'timber');
    for (const q of both) {
      b.box(u, h + 0.438, q * 2.273, 0.358, 0.401, 0.461, ochre, 'timber');
      if (Math.abs(u) > w * 0.16 && j % 2 === 0)
        lantern(b, u - Math.sign(u) * 0.408, h - 0.611, q * 4.414, 0.233);
    }
    if (j === 0 || j === bays || !big) continue;
    for (const d of [-1, 0, 1]) {
      if (!d) continue;
      b.turn(
        u,
        0.434,
        d * 1.481,
        [
          [0.271, 0],
          [0.269, 0.171],
          [0.174, 0.284],
          [0.154, h]
        ],
        red,
        'timber',
        8
      );
      b.box(u, h + 0.067, d * 1.481, 0.451, 0.23, 0.664, teal, 'timber');
      s.block(u, d * 1.481, 0.36, 0.36);
    }
  }
  for (let i = -3; i <= 3; i++)
    b.box(0, h + 0.417 + (3 - Math.abs(i)) * 0.23, i * 1.1, w + 0.93, 0.116, 0.142, red, 'timber');
  for (const q of both) {
    s.block(q * (w / 2 + 0.471), 0, 0.117, 8.757);
    s.block(q * (w * 0.25 + 1.32), 4.414, w * 0.5 - 1.69, 0.152);
    s.block(0, -4.404, w + 1.004, 0.14);
    b.box(q * (w * 0.25 + 1.32), 0.476, 4.4, w * 0.5 - 1.69, 0.168, 0.162, 'd7d0bb', 'stone');
    b.box(0, 0.459, -4.412, w + 1.004, 0.111, 0.214, ivory, 'stone');
  }
  s.shadow(0, 0, w + 6, 14.18, 0.82);
  for (const q of both) {
    s.flush();
    plant(s, x + q * (w * 0.5 + 2.743), 5.24, big ? 8.6 : 4.57, big ? 'pine' : 'orange', -q * 0.131);
    dryWall(s, x + q * 10.454, 14.83, 12.33, 0, !big);
    s.flush();
    s.frame(x, z);
    lampPost(s, q * 2.972, 6.172, 2.92, q);
  }
  if (big) {
    const g = s.frame(x, z);
    g.box(0, 0.56, -2.994, 4.861, 0.286, 1.781, 'ae4a37', 'timber');
    g.box(0, 1.326, -3.12, 2.862, 1.381, 0.664, '9f4536', 'boards');
    g.box(0, 2.411, -3.142, 1.053, 0.892, 0.137, black, 'boards');
    for (const q of both) g.box(q * 0.516, 2.411, -3.061, 0.057, 0.923, 0.073, ochre);
    s.block(0, -2.994, 5.031, 1.81);
  }
  town.special = place(town, name, axis, z, lookout(x - (big ? 3.4 : 2.666), 18.74, axis, z, 0.126));
  place(town, '대청 안쪽', axis, z + 1.111, lookout(x + 0.168, z - 0.413, x, 17, 0.016));
  town.reading = { x: axis - 4.362, z: 6.484, code: 'court-' + id };
}

function courtyard(s) {
  const { town } = s;
  const b = s.frame(axis, -9.26);
  b.box(0, 0.197, 0, 13.91, 0.382, 6.432, 'c7beaa', 'stone');
  paintedHall(s, axis, -9.26, 12.587, 5.47, 0.413, 3.731, 5, {
    sign: '咸興本宮',
    sideBays: 3,
    shade: '893f29',
    roofRise: 2.79
  });
  s.block(0, 0, 13.91, 6.462);
  for (let k = 0; k < 3; k++)
    b.box(0, 0.067 * (3 - k), 3.341 + k * 0.354, 3.85, 0.132 * (3 - k), 0.369, 'd0c7b8', 'stone');
  s.block(0, 3.695, 3.86, 1.17);
  for (const q of both) {
    s.flush();
    s.frame(axis + q * 11.518, 5.58);
    wall(s, 13.977, 2.61);
    plant(s, axis + q * 9.261, -7.491, 7.883, 'pine', -q * 0.209);
    plant(s, axis + q * 12.214, -11.64, 10.172, 'pine', q * 0.164);
    dryWall(s, axis + q * 6.831, -0.494, 9.428, PI / 2, false, 0.729);
  }
  s.flush();
  paintedHall(s, axis, 5.58, 9.259, 3.19, 0.053, 3.084, 3, {
    pass: true,
    open: true,
    sideBays: 2,
    roofRise: 1.936
  });
  for (const q of both) {
    s.frame(axis, 5.58);
    for (const n of [1, 3]) {
      s.b.box(q * n * 1.541, 1.372, 0, 0.188, 2.736, 3.256, red, 'boards');
      s.block(q * n * 1.541, 0, 0.192, 3.286);
    }
    lantern(s.b, q * 2.78, 2.219, 2.014, 0.235);
  }
  town.special = place(town, '함흥본궁', axis, -9.26, lookout(axis + 0.17, 3.1, axis, -9.26, 0.144));
  place(town, '본궁 앞뜰', axis, 5.58, lookout(axis - 2.013, 14.499, axis, 5.58, 0.134));
  town.reading = { x: axis + 1.948, z: -4.641, code: 'court-hamheung' };
}

export function district(s) {
  const { town } = s,
    { id } = town.stop;
  if (!hasDistrict(id)) return;
  const mark = s.painting.scene.children.length;
  const sluices = id === 'suwon',
    port = town.water?.[0] < -35;
  const depth = port ? -15.21 : -22.91;
  const [name, sign] = districts[id];
  const g = s.frame();
  const patch = (l, t, r, v, y = 0.003) => {
    for (let x = l; x < r; x += 7.63)
      for (let z = t; z < v; z += 7.63) {
        const w = Math.min(r - x, 7.63),
          h = Math.min(v - z, 7.63);
        g.flat(x + w / 2, y, z + h / 2, w, h, 'f3e4c8', 'earth');
      }
  };
  if (sluices) {
    patch(21.91, -24, axis - 10.281, 22.22);
    patch(axis + 10.281, -24, 58, 22.22);
    patch(axis - 10.281, 3.39, axis + 10.281, 22.22);
  } else patch(21.91, depth - 1.222, 57, id === 'andong' ? 18.086 : 22.4);
  for (let k = 0; k < 303; k++) {
    const x = 22.7 + s.rand() * 31.2,
      z = depth + s.rand() * (21 - depth);
    if (id === 'andong' && z>17.904) continue;
    if (sluices && z < 3.681 && Math.abs(x - axis) < 10.512) continue;
    const w = s.rand() * 0.128;
    g.tri(
      [x, 0.006, z],
      [x + w, 0.007, z - w * 0.32],
      [x + w * 1.58, 0.007, z + w * 0.12],
      k % 2 ? 'b48856' : '847259'
    );
  }
  if (port) {
    g.box(axis, -0.667, depth - 1.22, 34.159, 1.343, 0.259, '8c8065', 'stone', false);
    for (const x of [22, 54.64])
      g.box(x, -0.673, (depth - 8.86) / 2, 0.251, 1.364, -depth - 5.62, '7c7565', 'stone', false);
  }
  const [l, t, r, v] = town.mapBounds;
  town.mapBounds = [l, Math.min(t, depth - 1), 56, v];
  const prior = town.blocks.pop();
  if (prior[0] !== 21.14) throw Error('District needs an east lane');
  town.blocks.push(
    [21.14, -35, 21.654, 1.561],
    [21.14, 5.273, 21.654, 27],
    [21.14, 21.62, 56, 27],
    [54.241, -35, 57, 27],
    [21.13, depth - 2, 56, depth]
  );
  town.extension = { id, x: axis, z: town.special?.z ?? 0, boundary: depth, sign, name };
  districtSurface(town);
  for (const [z, span] of [
    [-7.16, 17.327],
    [13.593, 16.611]
  ]) {
    s.frame(21.46, z, PI / 2);
    wall(s, span, 2.172);
  }
  for (const side of both) {
    const b = s.frame(21.27, 3.41, PI / 2);
    b.box(1.677 * side, 1.468, 0, 0.231, 2.936, 0.249, red, 'timber');
    b.box(0, 2.847, 0, 3.857, 0.309, 0.29, teal, 'timber');
    s.block(1.677 * side, 0, 0.231, 0.241);
  }
  const signB = s.frame(21.26, 3.41, -PI / 2);
  roof(signB, 4.74, 2.588, 3.001, 1.128, false, true);
  plaque(signB, sign, 0, 2.517, 0.319, 1.916, 0.561);
  lantern(signB, -1.438, 2.251, 0.391, 0.184);
  s.flush();
  if (sluices) sluice(s);
  else if (Object.hasOwn(historicYards,id)) buildYard(s,axis,place);
  else if (id === 'jeju' || id === 'tongyeong') openHall(s);
  else if (id === 'hamheung') courtyard(s);
  else townGate(s);
  town.extension.z = sluices ? -6.3 : town.special.z;
  const covered = {
    suwon:[-6.3,4.56,1.83,'timber'],
    jeju:[1.55,7.1,4.4,'timber'],
    tongyeong:[1.55,10.2,4.38,'stone'],
    hamheung:[5.58,4.81,2.26,'stone']
  };
  if (!Object.hasOwn(historicYards,id)) town.roofShade.push([axis,...(covered[id]??[town.special.z,1.98,id==='pyeongyang'?3.37:2.57,'stone'])]);
  s.flush();
  if (id!=='andong') for (let k = -3; k <= 3; k++) {
    s.frame();
    rock(s, axis + k * 4.81, -0.425, 26.94, 3.941 + s.rand() * 1.54, 2.48 + s.rand() * 4.21, 'mound', 7);
  }
  if (!port) {
    for (let k = -2; k <= 2; k++) {
      s.frame();
      rock(s, axis + k * 7.894, -0.44, -31.48, 6.834, 5.67 + s.rand() * 6, 'peak', 7);
    }
  }
  for (let k = -2; k <= 2; k++) {
    s.frame();
    rock(s, 61, -1, -2 + k * 8.3, 6.18, 7.69 + s.rand() * 7, port ? 'mound' : 'peak', 7);
  }
  s.flush();
  for (const q of both) {
    if (id !== 'suwon' && id !== 'andong')
      plant(
        s,
        axis + q * 13.91,
        11.74,
        7.612 + s.rand() * 2.28,
        id === 'jeju' ? 'orange' : id === 'jeonju' ? 'blossom' : 'pine',
        q * 0.211
      );
    if (!port)
      plant(s, axis + q * 9.72, -18.951, 7.16 + s.rand() * 2.92, q === 1 ? 'maple' : 'pine', -q * 0.198);
    s.flush();
  }
  // Tall trees and drystone garden walls close the gap between a
  // village and its hill. Leave the river side open to the water.
  if (id!=='andong') for (const d of both) {
    const k = axis + d * 7.37;
    plant(
      s,
      k,
      22.918,
      6.971 + s.rand() * 2.64,
      id === 'jeju' ? 'orange' : d > 0 ? 'maple' : 'pine',
      -d * 0.109
    );
    s.flush();
    if (port) {
      plant(s, axis + d * 8.61, -9.44, 5.81 + s.rand() * 2.44, id === 'jeju' ? 'orange' : 'pine', -0.179 * d);
      s.flush();
    }
    s.frame();
    for (let j = 0; j < 6; j++) {
      const u = axis + d * (1.36 + 2.71 * j);
      const h = 0.494 + s.rand() * 0.46;
      s.b.box(u, h * 0.5, 21.91, 2.79, h, 0.646, id === 'jeju' ? '5c5042' : '907961', 'stone');
      s.b.box(u, h + 0.067, 21.91, 2.832, 0.13, 0.879, '4e4742', 'roof');
    }
    s.flush();
  }
  const node = town.reading,
    p = s.frame(node.x, node.z);
  p.box(0, 0.51, 0, 0.123, 1.02, 0.123, '794f31', 'timber');
  p.box(0, 1.095, 0, 1.269, 0.482, 0.147, '815e3f', 'boards');
  plaque(p, sign, 0, 1.095, 0.092, 1.171, 0.376);
  s.block(0, 0, 0.22, 0.22);
  s.flush();
  for (const part of s.painting.scene.children.slice(mark)) part.userData.district = true;
}

// The route and a conversation refer to a detail that can be seen from
// the same yard. Coordinates are relative to the axis of the hall.
const keepers = {
  ...historicKeepers,
  suwon: [
    8,
    '물길을 살피는 정길',
    -5.14,
    5.67,
    -9.17,
    5.41,
    '일곱 갈래 물길',
    '한가운데 돌무지개가 조금 더 크지요. 비가 오면 저 밑으로 나뭇가지도 떠내려옵니다.',
    '화홍문은 화성의 북수문이다. 수원천이 성 안으로 흘러들고, 남쪽의 남수문을 거쳐 성 밖으로 나간다.',
    '돌계단이 젖었으니 천천히 오르세요. 눈 감고도 몇 번 물소리가 달라지는지 셀 수 있다오.'
  ],
  gaeseong: [
    8,
    '문지기 순돌',
    -4.1,
    2.45,
    -7.41,
    2.82,
    '성문에 걸린 절의 종',
    '개성에서 길을 잃으면 귀부터 기울이라지요. 절에서 이사 온 종이 저기 있습니다.',
    '연복사종은 고려 때 만들어진 큰 종이다. 절이 불탄 뒤 남대문 문루로 옮겨져 성문을 열고 닫는 시각을 알리는 데 쓰였다.',
    '종소리를 듣고 뛰어오는 이가 있는가 하면, 그때야 장사를 접는 이도 있지요.'
  ],
  jeonju: [
    1,
    '나들이 나온 이 생원',
    -3.19,
    -2.89,
    -4.73,
    1.19,
    '성문을 두른 옹성',
    '항아리처럼 성문을 한번 더 감싸고 있소. 걸음을 멈춰 성벽의 곡선을 보시게.',
    '옹성은 성문을 바깥에서 한 겹 더 보호하는 작은 성이다. 문을 향해 곧바로 다가가는 길을 좁히거나 꺾어 놓는 구실을 한다.',
    '오래 걸어 온 그대 옷자락에 전주 한지 한 장이 어울리겠구려.'
  ],
  tongyeong: [
    8,
    '통제영 군관 여산',
    4.38,
    8.47,
    8.73,
    8.18,
    '마루 뒤편의 전패',
    '저 안에 모신 패 앞에서 임금이 계신 곳을 향해 예를 올립니다.',
    '지방 관아의 객사는 사신과 관원을 맞고, 고을의 관리가 임금에게 예를 올리는 곳이었다. 세병관은 삼도수군통제영의 객사다.',
    '저 끝부터 기둥을 헤아려 보시오. 기둥 사이가 한 칸, 또 한 칸입니다.'
  ],
  pyeongyang: [
    4,
    '나룻배 사공 은돌',
    -4.07,
    3.44,
    -8.47,
    4.71,
    '강으로 난 성문',
    '이 문만 보이면 고삐를 풀 듯 노를 늦춥니다. 강에서 올려다보면 지붕이 첩첩이거든요.',
    '대동문은 평양 내성에서 대동강과 이어지는 중요한 출입구였다. 문루에 올라 바깥을 내다보고 물길의 동정을 살폈다.',
    '해가 지면 노를 묶고 강물이 지붕 하나를 더 만들어 주길 기다린답니다.'
  ],
  jeju: [
    0,
    '과실을 지고 온 유자',
    4.37,
    7.78,
    7.91,
    9.31,
    '관덕정 앞 넓은 마당',
    '귤 한 광주리 놓고 가면 저 깊은 처마 밑이 온통 향긋해지지요.',
    '제주목 관아 앞의 관덕정은 활쏘기 같은 군사 훈련과 여러 행사에 쓰였다. 관아 주위의 큰 마당에는 많은 사람이 모일 수 있었다.',
    '다음 걸음은 돌담 쪽으로 옮겨 보세요. 잎사귀보다 먼저 보이는 게 있답니다.'
  ],
  gongju: [
    14,
    '금강을 그리는 두연',
    -4.11,
    2.58,
    -7.02,
    3.13,
    '강가의 산성',
    '산등성이를 먼저 그리고 나면 성벽을 어디에 놓을지 금세 알겠지요.',
    '공산성은 금강 남쪽의 구릉을 따라 이어진다. 백제의 도읍지였던 웅진을 지키던 성은 후대에도 여러 차례 고쳐 썼다.',
    '그림에 물결을 너무 많이 그렸나 봐요. 성벽 쪽에 앉은 새까지 멀미를 하네.'
  ],
  hamheung: [
    5,
    '옛일을 적는 남 선생',
    3.198,
    -2.9,
    3.187,
    2.28,
    '제향의 뜰',
    '뒤를 돌아보시게. 건너온 문 너머로도 산자락이 남아 있지 않은가.',
    '본궁은 임금이 왕위에 오르기 전에 살았던 곳과 관련이 있다. 함흥본궁에서는 태조의 선대 등을 기리는 의례를 올렸다.',
    '이곳 사람들 이야기도 몇 줄 적어 두었지. 돌담엔 없는 소리와 냄새까지 남기고 싶어서라네.'
  ]
};
export function welcome(s, add) {
  const { town } = s;
  const gate = town.extension;
  if (!gate) return;
  const [art, name, u, z, v, t, ...lines] = keepers[gate.id];
  const look = Math.atan2(-u, gate.z - z);
  add(s, 'neighbour', axis + u, z, art, name, {
    lines,
    venue: gate.name + '에서 만난 사람',
    variant: 1 + (town.stop.number % 5),
    heading: look,
    beat: { x: axis + v, z: t, heading: Math.atan2(-v, gate.z - t) }
  });
  const who =
    gate.id === 'jeju'
      ? 13
      : gate.id === 'hamheung'
        ? 8
        : gate.id === 'gongju'
          ? 3
          : gate.id === 'suwon'
            ? 14
            : gate.id === 'jeonju'
              ? 6
              : 2;
  add(s, 'neighbour', axis + (u > 0 ? -7.96 : 7.96), 12.37, who, null, {
    variant: 1 + ((town.stop.number + 3) % 6),
    heading: -Math.sign(u) * 0.84,
    beat: { x: axis + (u > 0 ? -2.97 : 2.97), z: 11.216, heading: Math.PI }
  });
}
