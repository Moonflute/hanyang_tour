import { PI, TAU, sin, cos, tint } from '../geometry.js';
import { lantern } from '../architecture.js';
import { fir } from '../nature.js';
import { plant } from './terrain.js';
import { plaque } from './lettering.js';
import { paintedHall } from './palace.js';
import { lookout } from './workshop.js';

const both = [-1, 1];
const ash = '71604b',
  light = 'baab92',
  ink = '332e2a',
  wood = '765840',
  stone = 'aca796',
  bronze = '705c35';

export const templePlans = { hapcheon: haein, pyeongchang: woljeong, myohyang: pohyon };
export const templeYards = {
  hapcheon: [
    '해인사 장경판전',
    '藏經板殿',
    '팔만여 장의 고려 대장경판을 지키는 집이다. 앞뒤로 길게 마주 선 두 채가 각각 열다섯 칸, 양옆의 작은 서고가 두 칸씩이다. 남쪽 수다라장의 둥근 문을 지나 안뜰에 서면 네 채가 에워싼 긴 네모가 눈에 들어온다.'
  ],
  pyeongchang: [
    '월정사 팔각구층석탑',
    '月精寺',
    '오대산 전나무 숲 안에 고려 전기의 돌탑이 서 있다. 첫 층 몸돌이 유난히 높고 두 번째부터는 층마다 높이가 거의 같다. 여덟 모서리 끝에 달린 풍경을 따라 눈길을 올리면 금빛 머리 장식이 하늘과 만난다.'
  ],
  myohyang: [
    '묘향산 보현사',
    '普賢寺',
    '묘향산 자락에 고려 때 들어선 절이다. 앞뜰의 구층탑과 안뜰의 십삼층탑 사이에 만세루가 있다. 전쟁과 중건을 여러 차례 겪은 곳이라 이곳에서는 건물 사이를 거니는 맛을 살려 두 뜰의 거리를 줄였다.'
  ]
};

export const templeKeepers = {
  hapcheon: [
    10,
    '살창을 살피는 혜온',
    -3.71,
    -5.11,
    -8.63,
    -4.53,
    '바람이 난 길',
    '이쪽에서 한번 보시고 돌아서 수다라장 뒷벽도 보실까요?',
    '창은 위아래가 서로 다른 크기로 나 있다. 건물 앞쪽에서는 아래 창이 넓고 뒤쪽에서는 위 창이 넓어 마주 보는 두 벽에서 창살의 길이가 뒤바뀐다.',
    '경판 앞에서 부채를 들 일이 없지요. 산바람이 먼저 와 있으니.'
  ],
  pyeongchang: [
    10,
    '마당을 쓸던 소담',
    4.37,
    6.22,
    7.37,
    3.42,
    '눈높이에 놓인 작은 방',
    '탑을 한 바퀴 돌아보셨습니까? 사방으로 방이 하나씩 나 있어요.',
    '첫 층 몸돌의 여덟 면 가운데 네 곳에 부처를 모실 작은 방인 감실을 냈다. 모서리 한 곳을 돌 때마다 감실이 보였다가 사라진다.',
    '마당에 잎이 한 장 남았는데 바람이 벌써 쓸어 주네요.'
  ],
  myohyang: [
    10,
    '누각지기 범운',
    -4.12,
    7.1,
    -8.09,
    6.95,
    '두 뜰 사이에서',
    '저는 만세루 밑에 서서 고개만 돌려 이 탑 저 탑을 번갈아 봅니다.',
    '조선의 산사에는 누각 아래를 지나 법당 앞마당으로 들어가는 곳이 있다. 이를 누하진입이라 한다. 낮은 곳을 지나 높고 환한 곳에 서면 뜰의 크기가 새롭게 다가온다.',
    '한 걸음만 더 옮기세요. 방금까지 없던 꼭대기가 보일 겁니다.'
  ]
};
export const templeNotes = {
  vents: [
    '두 벽의 살창',
    '아래 창이 더 넓은 벽에서 문을 통과해 뒤를 돌아보자. 같은 건물인데 이제 위 창이 더 넓다. 창살 사이로 들어온 바람이 경판과 경판 사이의 좁은 틈까지 지난다.'
  ],
  racks: [
    '나무에 새긴 책',
    '장경판전의 북쪽 건물은 법보전이다. 살창 너머 판가에는 경판을 세워 둔다. 경판 양쪽 끝에 붙인 도톰한 나무인 마구리가 이웃한 판의 글자 면이 맞닿지 않게 한다.'
  ],
  offering: [
    '탑을 마주한 보살',
    '한쪽 무릎을 세우고 두 손을 가슴 높이로 든 돌보살이다. 탑을 바라보며 공양을 올리는 자세다. 보살 곁에 서서 같은 곳을 올려다보다가 탑 쪽으로 옮겨 보살의 표정을 살펴보자.'
  ],
  chimes: [
    '여덟 귀의 풍경',
    '초층의 지붕돌 밑에는 계단처럼 층이 진 받침이 없다. 곡선이 살짝 올라가는 끝마다 작은 풍경이 매달렸다. 탑 가까이에서 잠깐 멈추면 바람이 금속을 건드리는 맑은 소리가 난다.'
  ],
  manse: [
    '만세루 아래',
    '누각의 기둥 하나를 골라 그 곁에 서 보자. 몸을 한쪽으로 기울이는 만큼 뒤편 석탑이 드러난다. 만세루는 두 뜰 사이에서 탑을 가렸다가 다시 보여 준다.'
  ],
  thirteen: [
    '열세 층을 세는 법',
    '대웅전 앞 석탑은 몸돌이 여덟 모다. 지붕돌 한 줄을 골라 아래에서 위로 짚어 가면 열세 번 하늘과 돌이 맞닿는다. 앞뜰의 탑보다 네 층이 더 많다.'
  ]
};

// A plain gabled roof. The tile courses run all the way to both verges.
// Only the underside and the last tile need a profile at walking height.
function gable(b, w, d, h, rise) {
  const ends = Math.ceil(w / 0.331);
  const ridge = (u, t, q) => [u * w * 0.5, h + rise * (1 - t) ** 1.61 + 0.093 * u ** 6, q * t * d * 0.5];
  for (const q of both) {
    for (let j = 0; j < 10; j++) {
      const u = j * 0.2 - 1,
        v = u + 0.2;
      for (let k = 0; k < 5; k++) {
        const a = k * 0.2,
          bound = a + 0.2;
        b.quad(ridge(u, a, q), ridge(v, a, q), ridge(v, bound, q), ridge(u, bound, q), '494642', 'roof');
      }
      b.stick(ridge(u, 1, q), ridge(v, 1, q), 0.137, '352d25', 0.137, 6, 'timber');
      b.stick(ridge(u, 0, q), ridge(v, 0, q), 0.182, '383838', 0.182, 6, 'roof');
    }
    for (let i = 0; i <= ends; i++) {
      const u = (2 * i) / ends - 1;
      const end = ridge(u, 1, q);
      b.stick(ridge(u, 0.61, q), end, 0.052, '65625a', 0.078, 4, 'roof');
      b.stick(
        [end[0], h + 0.014, end[2] - q * 0.849],
        [end[0], end[1] - 0.13, end[2] + q * 0.037],
        0.081,
        '9d7f5b',
        0.084,
        4,
        'timber'
      );
    }
    for (const side of both) {
      for (let j = 0; j < 5; j++) {
        const a = ridge(side, j * 0.2, q),
          c = ridge(side, j * 0.2 + 0.2, q);
        b.stick(a, c, 0.125, 'd0ba9a', 0.132, 5, 'timber');
        b.quad(a, c, [c[0], h - 0.19, c[2]], [a[0], h - 0.19, a[2]], wood, 'boards');
      }
      b.stick(
        ridge(side, 0, q),
        [side * (w * 0.5 + 0.095), h + rise + 0.4, 0],
        0.188,
        '353636',
        0.124,
        6,
        'roof'
      );
    }
  }
  b.box(0, h - 0.248, 0, w - 0.126, 0.161, d - 0.8, '4d3930', 'boards', false);
}

// The central opening is a passage, not a door into the racks. A solid
// partition on either side keeps the wet and dusty path outside the stacks.
function moonDoor(b, d, u) {
  const r = u - 0.11,
    height = 1.893;
  for (const q of both) {
    const arc = (n, k = 0, v = 0) => [
      (r + k) * cos((PI * n) / 20),
      height + (r + k) * sin((PI * n) / 20),
      q * (d + v)
    ];
    for (let j = 0; j < 20; j++) {
      const a = arc(j),
        c = arc(j + 1);
      b.quad([a[0], 3.96, a[2]], [c[0], 3.96, c[2]], c, a, '916c50', 'boards');
      b.quad(
        arc(j, 0, 0.11),
        arc(j + 1, 0, 0.11),
        arc(j + 1, 0.151, 0.11),
        arc(j, 0.151, 0.11),
        '563a29',
        'timber'
      );
      b.stick(a, c, 0.07, ink, 0.07, 4);
      if (q === 1) b.quad(a, c, [c[0], c[1], -d], [a[0], a[1], -d], wood, 'boards');
    }
    b.box(q * (u - 0.017), 1.883, 0, 0.234, 3.766, d * 2, '5c412f', 'boards');
    b.box(q * u, 1.818, d + 0.047, 0.194, 3.636, 0.189, '553825', 'timber');
  }
}

function windowBay(b, u, v, q, a) {
  // Real vertical bars on both elevations. Behind them four rows of
  // bookends share a backing, with lit edges on the faces nearest the yard.
  b.panel(u, 1.889, v - q * 0.819, a + 0.025, 3.159, '2a2520', 'boards');
  for (let l = 0; l < 4; l++) {
    if (q > 0 ? l === 2 : l === 1) continue;
    const y = 0.755 + l * 0.756;
    b.box(u, y - 0.31, v - q * 0.554, a, 0.079, 0.541, '664932', 'timber', false);
    for (let k = 0; k < 11; k++) {
      const x = u + a * ((k + 0.5) / 11 - 0.5);
      b.panel(
        x,
        y + 0.029,
        v - q * 0.423,
        a * 0.076,
        0.523,
        tint('876645', 0.91 + 0.171 * cos(5 * k + l)),
        'boards'
      );
      if (l === 0 || l === 3 || (q > 0 && l === 1)) {
        for (const sign of both)
          b.panel(x, y + 0.033 + sign * 0.195, v - q * 0.418, 0.116, 0.035, 'c69a65', 'timber');
      }
    }
  }
  const low = q === 1 ? 1.963 : 1.204,
    high = q === 1 ? 2.794 : 2.103;
  b.box(u, (low + high) * 0.5, v, a, high - low, 0.087, 'd8c9af', 'paper', false);
  b.box(u, 0.291, v, a, 0.266, 0.12, 'ccbd9e', 'paper', false);
  for (const [base, cap] of [
    [0.429, low],
    [high, 3.515]
  ]) {
    for (const h of [base, cap]) b.box(u, h, v + 0.038 * q, a, 0.116, 0.122, wood, 'timber', false);
    for (let k = 1; k <= 11; k++) {
      const x = u + a * (k / 12 - 0.5);
      const front = v + 0.044 * q;
      b.panel(x, (base + cap) * 0.5, front, 0.052, cap - base, k % 2 ? ash : wood, 'timber');
      b.quad(
        [x, cap, front],
        [x, base, front],
        [x, base, v - 0.054 * q],
        [x, cap, v - 0.054 * q],
        '4e3f31',
        'timber'
      );
    }
    b.box(u, (base + cap) * 0.5, v - 0.035 * q, a, 0.048, 0.057, ash, 'timber', false);
  }
}

function depository(s, x, z, yaw, count, label, pass = false) {
  const b = s.frame(x, z, yaw),
    large = count === 15;
  const r = 1.322,
    a = large ? 1.671 : 2.326,
    edge = large ? 7 * a + r : a;
  const d = large ? 2.146 : 1.141;
  const w = 2 * edge;
  s.shadow(0, 0, w + 5.1, 2 * d + 5.238, 0.885);
  if (pass) {
    moonDoor(b, d, r);
    for (const q of both) {
      const u = q * (r + edge) * 0.5;
      s.block(u, 0, edge - r + 0.309, 2 * d + 0.34);
      b.box(u, 0.102, 0, edge - r + 0.22, 0.204, d * 2 + 0.374, 'a7997c', 'stone', false);
    }
    s.town.roofShade.push([x, z, r, d + 0.79, 'stone']);
  } else {
    s.block(0, 0, w + 0.332, 2 * d + 0.34);
    b.box(0, 0.102, 0, w + 0.31, 0.204, d * 2 + 0.341, 'ad9b85', 'stone', false);
  }
  for (const q of both) {
    const v = d * q;
    b.box(0, 3.758, v, w + 0.514, 0.421, 0.333, '674934', 'timber');
    b.box(0, 3.539, v + 0.041 * q, w + 0.52, 0.077, 0.342, '3f2e23', 'timber');
    for (let k = 0; k <= count; k++) {
      const u = large ? (k < 8 ? -edge + k * a : r + (k - 8) * a) : a * (k - 1);
      b.box(u, 0.263, v, 0.369, 0.275, 0.339, '9f907b', 'stone', false);
      b.stick([u, 0.319, v], [u, 3.914, v], 0.124, '674835', 0.106, 6, 'timber');
      b.box(u, 3.784, v + 0.217 * q, 0.21, 0.221, 0.69, '8c6949', 'timber');
      if (k === count || (large && k === 7)) continue;
      windowBay(b, u + a * 0.5, v, q, a);
    }
    if (large && !pass) {
      b.box(0, 1.966, v, 2.49, 3.51, 0.089, '60452f', 'boards');
      for (let k = -9; k <= 9; k++)
        b.box(k * 0.118, 1.996, v + 0.088 * q, 0.04, 3.016, 0.061, '987453', 'timber', false);
      for (const h of [0.411, 1.53, 2.14, 3.53])
        b.box(0, h, v + 0.093 * q, 2.421, 0.104, 0.071, wood, 'timber');
    }
    b.box(edge * q, 1.898, 0, 0.109, 3.425, 2 * d, 'd7c7a9', 'paper');
    for (const h of [0.422, 2.198, 3.557]) b.box(edge * q, h, 0, 0.251, 0.185, 2 * d, '735238', 'timber');
    if (large) b.box(edge * q, 1.964, 0, 0.268, 3.474, 0.235, wood, 'timber');
  }
  if (label) plaque(b, label, 0, 3.566, d + 0.471, 2.564, 0.712);
  gable(b, w + 1.178, 2 * d + 1.684, 4.119, large ? 1.84 : 1.295);
  s.flush();
}
function haein(s, x, place) {
  const { town } = s;
  depository(s, x, 5.153, 0, 15, '修多羅藏', true);
  depository(s, x, -11.961, 0, 15, '法寶殿');
  for (const q of both) {
    depository(s, x + q * 11.849, -3.455, -q * PI * 0.5, 2);
  }
  const b = s.frame(x, 0);
  // The dusty lane through the door and irregular stepping stones in the court.
  for (let i = 0; i < 16; i++) {
    const z = 10.149 - i * 1.206;
    b.flat(
      0.061 * sin(i * 5),
      0.015,
      z,
      1.893 + 0.229 * cos(3 * i),
      1.172,
      tint('bbaa91', 0.94 + 0.063 * cos(3 * i)),
      'stone'
    );
  }
  for (const q of both)
    for (let i = 0; i < 6; i++)
      b.flat(q * (1.9 + i * 1.369), 0.016, -3.461 + 0.154 * sin(i * 6), 1.264, 1.059, 'baab98', 'stone');
  town.special = place(town, '해인사 장경판전', x, 5.153, lookout(x - 1.068, 20.245, x, 5.153, 0.117));
  place(town, '수다라장 살창', x + 3.866, 7.299, lookout(x + 2.391, 10.532, x + 3.866, 7.299, 0.031));
  place(town, '판전 안뜰', x, -3.416, lookout(x + 7.736, -1.49, x - 2.592, -5.423, 0.067));
  place(town, '법보전 판가', x - 3.828, -9.815, lookout(x - 3.309, -6.798, x - 3.828, -9.815, 0.019));
  town.reading = { x: x - 3.861, z: 9.316, code: 'court-hapcheon' };
  town.insights = [
    { x: x + 3.866, z: 7.651, code: 'vents' },
    { x: x - 3.828, z: -9.467, code: 'racks' }
  ];
}

// An eave starts on a level octagon at the centre, then sweeps up at
// the corner. The fish hangs from the actual raised point of the tile.
function windBell(b, u, y, z, r, full) {
  if (full) {
    b.stick([u, y, z], [u, y - r * 0.87, z], r * 0.093, ink, r * 0.098, 3);
    b.turn(
      u,
      y - r * 1.755,
      z,
      [
        [r * 0.762, 0],
        [r * 0.434, r * 0.947],
        [r * 0.157, r * 1.097]
      ],
      '67543b',
      'white',
      6
    );
    b.stick([u, y - r * 1.7, z], [u, y - r * 2.757, z], r * 0.056, ink, r * 0.058, 3);
    const v = y - r * 2.769;
    b.quad(
      [u - r, v, z],
      [u - r * 0.076, v + r * 0.317, z],
      [u + r * 0.719, v, z],
      [u, v - r * 0.408, z],
      '587563'
    );
    b.tri(
      [u + r * 0.485, v, z],
      [u + r * 1.13, v + r * 0.353, z],
      [u + r * 1.14, v - r * 0.371, z],
      '73846c'
    );
  } else {
    b.stick([u, y, z], [u, y - r * 1.867, z], r * 0.082, '635746', r * 0.559, 4);
    b.tri(
      [u - r * 0.676, y - 2.417 * r, z],
      [u, y - r * 1.682, z],
      [u + r * 0.821, y - r * 2.66, z],
      '655742'
    );
  }
}
function lotusBase(s, x, z, n, r, wol) {
  let b = s.frame(x, z, PI / n);
  const wall = cos(PI / n);
  b.turn(
    0,
    0,
    0,
    [
      [r * 1.022, 0],
      [r * 1.022, 0.181],
      [r * 0.957, 0.221],
      [r * 0.936, 0.267],
      [r * 0.838, 0.302],
      [r * 0.838, 0.787],
      [r * 0.954, 0.812],
      [r * 0.918, 0.967],
      [r * 0.743, 1.04],
      [r * 0.721, 1.404],
      [r * 0.844, 1.476],
      [r * 0.832, 1.607],
      [r * 0.636, 1.639]
    ],
    stone,
    'stone',
    n
  );
  s.shadow(0, 0, r * 3.93, r * 3.362, 0.761);
  // Against the octagon's flat sides, leave the four angled approaches open.
  s.frame(x, z);
  const foot = r * wall * 2;
  for (const [w, d] of [
    [1, 0.424],
    [0.424, 1],
    [0.719, 0.719]
  ])
    s.block(0, 0, foot * w, foot * d);
  if (n === 4) s.block(0, 0, foot, foot);
  for (let i = 0; i < n; i++) {
    b = s.frame(x, z, (TAU * i) / n);
    const v = wall * r * 0.838,
      a = sin(PI / n) * r * 0.838;
    b.box(-a + 0.073, 0.544, v, 0.135, 0.488, 0.076, light, 'stone', false);
    b.box(a * 0.794, 1.204, v * 0.87, 0.095, 0.383, 0.074, 'b3ae9c', 'stone', false);
    b.box(0, 0.563, v - 0.018, a * 1.164, 0.359, 0.047, '938b7a', 'stone', false);
    let p;
    for (let j = 0; j <= 12; j++) {
      const t = (j * PI) / 12;
      const end = [
        a * 0.535 * cos(t),
        0.347 + 0.269 * Math.sqrt(sin(t)) + 0.084 * sin(t * 5) ** 2,
        v + 0.025
      ];
      if (p) b.stick(p, end, 0.036, light, 0.036, 4, 'stone');
      p = end;
    }
    if (!wol) continue;
    for (let k = -1; k <= 1; k++) {
      const u = a * k * 0.497,
        v0 = v * 0.868;
      b.quad(
        [u, 1.081, v0],
        [u - a * 0.196, 1.192, v0 + 0.033],
        [u, 1.387, v0],
        [u + a * 0.196, 1.182, v0 + 0.034],
        'bcb297',
        'stone'
      );
      b.stick([u, 1.076, v0 + 0.033], [u, 1.341, v0 + 0.044], 0.024, 'd2c5a6', 0.006, 4);
    }
  }
}

function spire(b, y, sun, h) {
  const brass = sun ? 'be8b36' : '8d7953';
  b.turn(
    0,
    y,
    0,
    [
      [0.417, 0],
      [0.417, 0.219],
      [0.319, 0.229],
      [0.376, 0.318],
      [0.322, 0.527],
      [0.209, 0.594],
      [0.317, 0.669],
      [0.311, 0.77],
      [0.219, 0.821],
      [0.118, 0.86]
    ],
    stone,
    'stone',
    8
  );
  const f = y + 0.842;
  b.stick([0, f, 0], [0, f + h, 0], 0.128, bronze, 0.046, 8);
  for (let k = 0; k < 5; k++) {
    const u = h * (0.1 + k * 0.132),
      r = 0.47 - k * 0.052;
    b.turn(
      0,
      f + u,
      0,
      [
        [r, 0],
        [r, 0.049],
        [r * 0.49, 0.107]
      ],
      k % 2 ? brass : bronze,
      'white',
      10
    );
  }
  b.turn(
    0,
    f + h * 0.748,
    0,
    [
      [0.063, 0],
      [0.178, h * 0.078],
      [0.105, 0.143 * h],
      [0.151, 0.18 * h],
      [0.016, 0.36 * h]
    ],
    brass,
    'white',
    10
  );
  for (let i = 0; i < 4; i++) {
    const t = i * PI * 0.5;
    let last = [0, f + h * 0.842, 0];
    for (let k = 1; k <= 7; k++) {
      const u = k / 7;
      const r = 0.425 * u + 0.071 * sin(PI * u);
      const p = [sin(t) * r, f + h * (0.843 - u * 0.754), cos(t) * r];
      b.stick(last, p, 0.014, brass, 0.015, 3);
      if (k % 2 === 0)
        b.turn(
          p[0],
          p[1],
          p[2],
          [
            [0.041, 0],
            [0.041, 0.068]
          ],
          brass,
          'white',
          5
        );
      last = p;
    }
  }
}

function tower(s, x, z, n, layers, wol = false) {
  const long = layers === 13;
  const foot = wol ? 2.127 : long ? 1.854 : 2.208;
  lotusBase(s, x, z, n, foot, wol);
  let y = 1.642;
  for (let j = 0; j < layers; j++) {
    const fall = j / (layers - 1),
      outer = (wol ? 1.914 : long ? 1.627 : 2.057) * (1 - fall * (wol ? 0.606 : 0.59));
    const r = outer * (wol ? 0.53 : long ? 0.506 : 0.512);
    const h =
      j === 0
        ? wol
          ? 1.223
          : long
            ? 0.889
            : 1.096
        : (wol ? 0.416 : long ? 0.316 : 0.411) * (1 - (wol ? 0.061 : 0.32) * fall);
    const gap = wol ? 0.422 : long ? 0.296 : 0.352;
    const t = PI / n;
    let b = s.frame(x, z, t);
    b.turn(
      0,
      y,
      0,
      [
        [r * 1.059, 0],
        [r * 1.063, h * 0.126],
        [r, h * 0.174],
        [r, h * 0.937],
        [r * 1.091, h]
      ],
      j % 3 === 1 ? 'c4bcab' : 'b0a997',
      'stone',
      n,
      false
    );
    if (!wol) {
      for (let k = 0; k < 3; k++) {
        const edge = r * (1.035 + 0.121 * k),
          v = y + h + 0.046 * k;
        b.turn(
          0,
          v,
          0,
          [
            [edge, 0],
            [edge, 0.054]
          ],
          '968d7d',
          'stone',
          n,
          false
        );
      }
    }
    const high = y + h + (wol ? 0 : 0.143);
    const bottom = high + gap * 0.16,
      tip = gap * (wol ? 0.423 : 0.251);
    for (let i = 0; i < n; i++) {
      b = s.frame(x, z, (TAU * i) / n);
      const a = sin(t) * r,
        v = cos(t) * r;
      b.box(a * 0.93, y + h * 0.517, v, 0.106 * r, h * 0.819, 0.094 * r, light, 'stone', false);
      if (wol && j === 0 && i % 2 === 0) {
        b.panel(0, y + 0.672, v + 0.012, 0.44, 0.768, '433c34', 'stone');
        for (const q of both)
          b.box(q * 0.244, y + 0.663, v + 0.042, 0.082, 0.802, 0.087, 'c6b797', 'stone', false);
        b.box(0, y + 0.247, v + 0.077, 0.594, 0.113, 0.174, 'c3b694', 'stone');
        b.box(0, y + 1.085, v + 0.084, 0.633, 0.128, 0.186, 'bcb299', 'stone');
        b.panel(0, y + 0.64, v + 0.02, 0.347, 0.646, '755845', 'boards');
        b.box(0, y + 0.659, v + 0.057, 0.022, 0.716, 0.043, 'bfaf93', 'timber');
        for (const k of [-1, 0, 1]) b.box(0, y + 0.659 + 0.241 * k, v + 0.054, 0.393, 0.039, 0.051, 'a2927d');
      }
      const edge = [-1, 0, 1];
      const p = (q, r, height, flair = 0) => [q * r * sin(t), height + Math.abs(q) * flair, r * cos(t)];
      const rim = (q) => p(q, outer, bottom, tip);
      const cap = (q) => p(q, outer, bottom + gap * 0.24, tip);
      for (let k = 0; k < 2; k++) {
        const q = edge[k],
          m = edge[k + 1];
        b.quad(p(q, r, high), p(m, r, high), rim(m), rim(q), '837e75', 'stone');
        b.quad(rim(q), rim(m), cap(m), cap(q), 'bcb39f', 'stone');
        b.quad(cap(q), cap(m), p(m, r * 0.862, high + gap), p(q, r * 0.862, high + gap), 'a49b8e', 'stone');
      }
      if (wol || long) windBell(b, ...rim(1), 0.122 - 0.05 * fall, j < 3);
    }
    s.frame(x, z, t);
    b.turn(
      0,
      high + gap - 0.038,
      0,
      [
        [r * 0.91, 0],
        [r * 0.934, 0.069],
        [r * 0.871, 0.103]
      ],
      light,
      'stone',
      n
    );
    y = high + gap + 0.064;
  }
  spire(s.frame(x, z), y, wol, wol ? 1.926 : 1.321);
  s.flush();
}

// One knee raised, a folded leg under the robe, palms cupped together.
// Robe seams and facial features are low relief on the same stone.
function bodhisattva(s, x, z) {
  const b = s.frame(x, z, PI);
  const skin = 'beb39c',
    shade = '897f6a',
    robe = 'b1a992';
  s.shadow(0, 0, 2.911, 2.078, 0.768);
  s.block(0, 0, 1.619, 1.386);
  b.box(0, 0.105, 0, 1.785, 0.21, 1.474, stone, 'stone', false);
  b.turn(
    0,
    0.189,
    0,
    [
      [0.759, 0],
      [0.793, 0.167],
      [0.688, 0.23],
      [0.676, 0.364],
      [0.765, 0.395],
      [0.735, 0.494]
    ],
    light,
    'stone',
    12
  );
  for (let j = 0; j < 16; j++) {
    const t = (j * TAU) / 16;
    b.turn(
      sin(t) * 0.696,
      0.373,
      cos(t) * 0.696,
      [
        [0.019, 0],
        [0.119, 0.173],
        [0.039, 0.298]
      ],
      stone,
      'stone',
      6
    );
  }
  b.turn(
    0,
    0.659,
    -0.056,
    [
      [0.546, 0],
      [0.532, 0.149],
      [0.38, 0.343],
      [0.27, 0.566],
      [0.296, 0.85],
      [0.187, 0.943],
      [0.139, 1.017]
    ],
    robe,
    'stone',
    16
  );
  b.turn(
    -0.263,
    0.66,
    0.232,
    [
      [0.195, 0],
      [0.189, 0.338],
      [0.174, 0.628],
      [0.106, 0.679],
      [0.068, 0.702]
    ],
    'bdb49e',
    'stone',
    10
  );
  b.stick([0.397, 0.843, 0.169], [0.121, 0.748, 0.424], 0.174, robe, 0.105, 10, 'stone');
  for (let j = 0; j < 7; j++) {
    const y = 0.674 + j * 0.057;
    for (let k = 0; k < 6; k++) {
      const point = (i) => [
        0.468 * cos(0.483 * i),
        y + 0.061 * cos(i * 1.17),
        0.433 * sin(0.483 * i) - 0.084 + 0.127 * j * 0.136
      ];
      b.stick(point(k), point(k + 1), 0.032, 'aea088', 0.034, 4, 'stone');
    }
  }
  for (const q of both) {
    const elbow = [q * 0.328, 1.183, 0.157],
      wrist = [q * 0.086, 1.31, 0.441];
    b.stick([q * 0.185, 1.462, 0.021], elbow, 0.165, robe, 0.129, 9, 'stone');
    b.stick(elbow, wrist, 0.141, skin, 0.078, 8, 'stone');
    b.stick(wrist, [q * 0.041, 1.411, 0.474], 0.078, skin, 0.061, 8, 'stone');
    b.stick([q * 0.201, 1.504, 0.116], [0, 1.202, 0.248], 0.027, shade, 0.018, 6);
  }
  b.turn(
    0,
    1.394,
    0.469,
    [
      [0.114, 0],
      [0.178, 0.091],
      [0.166, 0.104]
    ],
    'a18864',
    'stone',
    12
  );
  b.turn(
    0,
    1.575,
    -0.024,
    [
      [0.103, 0],
      [0.123, 0.122],
      [0.172, 0.179],
      [0.181, 0.328],
      [0.161, 0.482],
      [0.079, 0.504]
    ],
    skin,
    'stone',
    16
  );
  for (const q of both) {
    b.stick([q * 0.174, 1.923, -0.036], [q * 0.166, 1.718, 0.014], 0.052, stone, 0.031, 7);
    b.stick([q * 0.031, 1.886, 0.161], [q * 0.112, 1.881, 0.122], 0.009, shade, 0.005, 5);
    b.stick([q * 0.022, 1.928, 0.162], [q * 0.122, 1.943, 0.107], 0.009, '938a72', 0.011, 5);
    b.stick([0, 1.772, 0.154], [q * 0.041, 1.787, 0.141], 0.008, shade, 0.005, 4);
  }
  b.stick([0, 1.9, 0.146], [0, 1.822, 0.182], 0.013, skin, 0.031, 6);
  b.turn(
    0,
    1.997,
    -0.026,
    [
      [0.195, 0],
      [0.221, 0.066],
      [0.183, 0.131],
      [0.12, 0.176],
      [0.091, 0.271],
      [0.053, 0.303]
    ],
    '938776',
    'stone',
    12
  );
  for (let j = 0; j < 8; j++) {
    const t = (j * TAU) / 8;
    b.turn(
      0.196 * sin(t),
      2.062,
      0.196 * cos(t) - 0.016,
      [
        [0.062, 0],
        [0.067, 0.082],
        [0.012, 0.188]
      ],
      light,
      'stone',
      6
    );
  }
  s.flush();
}

function shrine(s, x, z, w, d, rich) {
  const b = s.frame(x, z);
  b.box(0, 0.31, 0, w + 1.31, 0.62, d + 1.16, '948e80', 'stone', false);
  b.box(0, 0.66, 0, w + 1.453, 0.128, d + 1.313, 'b4ad9f', 'stone', false);
  s.block(0, 0, w + 1.464, d + 1.331);
  s.shadow(0, 0, w + 5.827, d + 7.21, 0.849);
  for (let j = 0; j < 4; j++)
    b.box(
      0,
      0.093 * (4 - j),
      d * 0.5 + 0.813 + j * 0.292,
      3.271,
      0.186 * (4 - j),
      0.313,
      'b3a890',
      'stone',
      false
    );
  s.block(0, d * 0.5 + 1.257, 3.291, 1.207);
  paintedHall(s, x, z, w, d, 0.764, rich ? 4.791 : 4.178, 5, {
    sideBays: 3,
    sign: rich ? '大雄殿' : null,
    roofRise: 2.871,
    rich
  });
  for (const q of both) {
    lantern(b, q * w * 0.39, 3.196, d * 0.5 + 0.461, 0.224);
  }
  s.flush();
}

function woljeong(s, x, place, stoneLamp) {
  const { town } = s,
    z = -3.626;
  shrine(s, x, -15.286, 12.727, 5.386, false);
  tower(s, x, z, 8, 9, true);
  bodhisattva(s, x, 1.002);
  for (const q of both) {
    stoneLamp(s, x + q * 6.27, -1.463);
    for (const [i, k, h] of [
      [9.31, 8.81, 10.232],
      [12.83, -1.426, 13.223],
      [10.349, -8.73, 11.088],
      [12.76, -11.387, 13.73]
    ])
      fir(s, x + q * i, k, h + s.rand(), -0.033 * q);
    s.flush();
  }
  town.special = place(town, '월정사 팔각구층석탑', x, z, lookout(x - 3.483, 18.56, x, z, 0.231));
  place(town, '돌보살의 공양', x, 1.002, lookout(x + 1.452, -1.816, x, 1.002, -0.085));
  place(town, '여덟 귀의 풍경', x + 1.523, z, lookout(x + 6.639, -5.076, x, z, 0.452));
  town.reading = { x: x - 4.726, z: 5.416, code: 'court-pyeongchang' };
  town.insights = [
    { x: x + 0.679, z: 0.111, code: 'offering' },
    { x: x + 2.302, z, code: 'chimes' }
  ];
}

function manse(s, x, z) {
  const b = s.frame(x, z);
  const w = 15.46,
    d = 4.294,
    h = 2.793;
  s.shadow(0, 0, 21.63, 10.381, 0.83);
  b.box(0, h - 0.14, 0, w + 0.832, 0.295, d + 0.852, '614232', 'boards');
  for (const q of both) {
    b.box(0, h - 0.383, q * d * 0.5, w + 0.947, 0.336, 0.294, '954635', 'timber');
    for (let j = 0; j < 6; j++) {
      const u = ((j - 2.5) * w) / 5,
        v = q * d * 0.5;
      b.turn(
        u,
        0,
        v,
        [
          [0.348, 0],
          [0.321, 0.209],
          [0.282, 0.43],
          [0.259, 0.513]
        ],
        '968d7b',
        'stone',
        8
      );
      b.stick([u, 0.428, v], [u, h - 0.379, v], 0.207, '604232', 0.178, 9, 'timber');
      b.box(u, h - 0.574, v, 0.472, 0.212, 0.587, '3e645b', 'timber');
      s.block(u, v, 0.632, 0.64);
      if (j === 1 || j === 4) lantern(b, u + 0.49, h - 0.793, v + q * 0.513, 0.177);
      if (q > 0) b.box(u, h - 0.327, 0, 0.268, 0.402, d + 0.951, '69432f', 'timber');
    }
  }
  paintedHall(s, x, z, w, d, h, 3.311, 5, {
    sideBays: 2,
    sign: '萬歲樓',
    signWidth: 3.27,
    signHeight: 0.871,
    roofRise: 2.726,
    open: true,
    rail: true
  });
  s.town.roofShade.push([x, z, w * 0.5 + 0.54, d * 0.5 + 0.631, 'stone']);
  s.flush();
}
function pohyon(s, x, place, stoneLamp) {
  const { town } = s;
  shrine(s, x, -16.697, 14.611, 5.962, true);
  manse(s, x, 2.011);
  tower(s, x, 10.244, 4, 9);
  tower(s, x, -6.393, 8, 13);
  for (const q of both) {
    stoneLamp(s, x + q * 5.19, -8.379);
    plant(s, x + q * 13.467, -5.819, 8.611, 'pine', q * 0.181);
    plant(s, x + q * 12.392, 4.718, 10.71, 'pine', -q * 0.148);
    s.flush();
  }
  town.special = place(town, '묘향산 보현사', x, 10.244, lookout(x - 6.853, 20.151, x + 0.248, 7.612, 0.212));
  place(town, '만세루', x, 2.011, lookout(x - 2.087, 8.845, x, 2.011, 0.311));
  place(town, '보현사 십삼층탑', x, -6.393, lookout(x - 10.346, -1.424, x, -6.393, 0.342));
  town.reading = { x: x + 3.765, z: 14.371, code: 'court-myohyang' };
  town.insights = [
    { x: x - 1.564, z: 4.766, code: 'manse' },
    { x: x - 2.071, z: -5.976, code: 'thirteen' }
  ];
}
