import { InkBatch, PI, TAU, sin, cos, tint, mix } from '../geometry.js';
import { roof } from '../architecture.js';
import { ease } from './connections.js';
import { leaves, plaque } from './lettering.js';
import { lookout } from './workshop.js';
import { paperLight, bamboo, blossoms } from './waysides.js';
import { rock } from './terrain.js';
import { ring, lionSign, moveLion } from './lion.js';
import { passage, paintedHall } from './palace.js';

// Each cut through the western hedge has two mouths. Hills and water are
// deliberately compressed, like the parallel views on a landscape scroll.
// The ground, camera, footprints, props and wayfinding all use the same slope.
const both = [-1, 1];
const ink = '423a32',
  wood = '795239',
  straw = 'd4ac67',
  reed = '789061',
  red = '9b4533';
const signs = {
  bongsan: lionSign,
  ganghwa: [
    '부근리 고인돌',
    '고인돌',
    0.49,
    [-38.73, 9.52, -42, 1, 0.032],
    '두 장의 받침돌이 큼직한 덮개돌을 떠받친다. 강화 부근리에 있는 청동기 시대 탁자식 고인돌이다. 덮개돌은 길이가 약 6.5m에 이른다. 조선의 길손에게도 이미 아주 오래된 돌이었을 것이다. 들판 너머 바다와 둘레의 풀밭은 유람을 위해 그렸다.',
    14,
    '돌을 그리는 명수',
    '받침돌 사이로 저쪽 풀이 보이십니까?',
    '덮개돌보다 그 아래의 빈자리가 그리기 어렵습니다.'
  ],
  geumgang: [
    '구룡폭포',
    '폭포길',
    0.71,
    [-39.91, 9.423, -41.269, -12, 0.187],
    '외금강 구룡연 골짜기에서는 높은 암벽을 타고 물줄기가 못으로 떨어진다. 골짜기의 어두운 바위와 물보라가 맞닿는 자리를 살펴보자. 이곳에서는 만물상에서 구룡연까지 가는 산길과 폭포의 높이를 줄여 한 폭에 담았다.',
    10,
    '산길을 걷는 지운',
    '바람을 등지고 서시면 작은 물방울이 옷깃에 앉지요.',
    '하루가 멀다 하고 오는데도 같은 물을 두 번 보지 못했다오.'
  ],
  danyang: [
    '단양 석문',
    '석문길',
    2.27,
    [-39.41, 6.18, -43, -5, 0.123],
    '강가에 자연이 낸 돌문이 있다. 석회암 동굴의 천장 일부가 구름다리처럼 남았다고 여겨진다. 도담삼봉과 함께 단양팔경으로 꼽힌다. 돌 사이로 강물이 차오르는 듯한 자리를 찾으면서 좌우로 몇 걸음 움직여 보자.',
    4,
    '강길 뱃사공 용수',
    '강에서는 바위가 다리로 보이는데 여기서 보니 웬 문이군요.',
    '저 너머로 지나가는 돛대가 잠깐씩 액자 안에 들어옵니다.'
  ],
  damyang: [
    '소쇄원 광풍각',
    '소쇄원',
    0,
    [-38.35, 10.21, -43, -1.35, 0.117],
    '소쇄원은 조선 중종 때 양산보가 가꾼 정원이다. 담장 밑을 비워 물을 들이고, 계곡 가까이에 광풍각을 두었다. 정해진 한쪽에서만 보는 정원이 아니다. 마루에 오르면 기둥 사이로 들어오는 대숲과 물길이 달라진다. 이곳은 광풍각과 담장을 가까이 놓은 상상도다.',
    1,
    '시를 읽는 도연',
    '처마 그늘을 걸어 나오셨으니 이번에는 저 마루에 올라 보세요.',
    '방금 다녀간 바람이 대숲 안에 시 한 줄 놓고 갔네요.'
  ],
  dongnae: [
    '동래읍성 북문',
    '북문길',
    0,
    [-40.154, 12.423, -41.27, 2, 0.254],
    '동래읍성은 동래부의 중심지를 둘러쌌다. 북문 바깥에는 문을 한 겹 더 에워싸는 옹성이 있다. 문을 통과한 다음 바깥 벽을 따라 돌아보자. 부산포와 읍성 사이의 거리, 성곽의 높이와 굴곡은 이 유람에 맞게 줄였다.',
    8,
    '북문 수문군 두만',
    '바깥길이 보이지 않는다고 부디 되짚어 나가지 마십시오.',
    '곧게 뻗은 길을 옹성이 한 번 꺾어 놓았지요.'
  ],
  hwangju: [
    '황주 들녘의 물레방아',
    '방앗간',
    0,
    [-39.231, 9.89, -42.786, -0.21, 0.046],
    '물레방아는 수차가 도는 힘으로 곡식을 찧는다. 바퀴와 같이 도는 굴대가 방아채 한쪽을 눌렀다 놓으면 반대쪽 공이가 절구 안으로 떨어진다. 물레를 따라 눈을 옮겨 보자. 황해도의 들녘을 상상해 꾸민 방앗간으로 특정 유적을 옮긴 것은 아니다.',
    11,
    '방앗간지기 덕구',
    '한 번 찧을 때마다 한 줌씩만 넣어야 골고루 찧어집니다.',
    '물은 쉬지 않아도 나는 가끔 쉽니다. 저 소리에 맞춰 한숨 자지요.'
  ],
  yeongbyeon: [
    '약산동대',
    '진달래길',
    4.64,
    [-46.43, 3.77, -31.56, 5.77, -0.183],
    '영변의 약산에 있는 동대는 관서팔경으로 꼽히는 경승이다. 봄철의 진달래를 떠올려 벼랑을 따라 꽃길을 냈다. 서쪽의 오솔길을 한 걸음씩 올라온 뒤 꽃 너머로 고을과 물굽이를 함께 내려다보자. 오르는 길과 지형은 창작했다.',
    12,
    '약초를 살피는 송 선생',
    '꽃이 환하면 발끝을 살피게. 돌부리가 제일 신이 나는 철이라네.',
    '바람이 오는 쪽 꽃부터 먼저 고개를 젓지.'
  ],
  gapsan: [
    '백두산 천지',
    '천지길',
    5.68,
    [-44.52, -4.96, -44, -24, -0.174],
    '높은 봉우리들 가운데 우묵한 칼데라에 물이 담긴 호수다. 북쪽 화구벽이 열린 곳인 달문을 통해 물이 흘러나간다. 이곳에서는 갑산에서 백두산까지의 먼 여정을 눈 덮인 한 굽이로 줄였다. 능선과 물빛, 눈밭은 상상해 그렸다.',
    5,
    '산길을 짚어 주는 한 노인',
    '이만큼 올라와서 하늘을 내려다볼 줄이야.',
    '한동안 발자국이 길을 그려 줄 걸세. 새 눈이 오기 전까지만.'
  ]
};
export const trailNotes = Object.fromEntries(
  Object.entries(signs).map(([id, [title, , , , story]]) => ['trail-' + id, [title, story]])
);
export const hasTrail = (id) => Object.hasOwn(signs, id);
const slope = (x, rise) => rise * ease((-x - 22) / 15);
export function trailSurface(town) {
  const t = town.trail;
  if (!t) return;
  const area = town.area,
    ground = town.elevation;
  const garden = town.stop.id === 'damyang';
  town.area = (p) => (p.x < -22 && p.z < 21.7 ? (p.x < -30 ? t.name : t.path) : area(p));
  town.elevation = (p) => {
    if (p.x >= -21.96 || p.z > 22.3) return ground(p);
    if (garden && Math.abs(p.x + 43) < 3.287) {
      if (Math.abs(p.z + 1.28) < 2.314) return 0.858;
      if (Math.abs(p.x + 43) < 1.476 && p.z > 1.021 && p.z < 2.581) return 0.858 * ease((2.58 - p.z) / 1.56);
    }
    return slope(p.x, t.rise);
  };
}
const H = (s, x) => slope(x, s.town.trail.rise);
function sprig(b, id, x, y, z, h, w, a, col) {
  const u = w * cos(a) * 0.5,
    v = w * sin(a) * 0.5;
  leaves(b, id, [x - u, y + h, z - v], [x + u, y + h, z + v], [x + u, y, z + v], [x - u, y, z - v], col);
}
function tuft(s, x, y, z, h, id = 4, col = 'aea468') {
  const a = s.rand() * PI;
  sprig(s.b, id, x, y - 0.053, z, h, h * 1.6, a, col);
  sprig(s.b, id, x, y - 0.053, z, h * 0.92, h * 1.39, a + 1.56, tint(col, 0.91));
}
function trunk(s, x, z, h, y = H(s, x), shade = '64674c', lean = 0.1) {
  const { b, rand } = s;
  const t = [x + 0.55 * h * lean, y + 0.42 * h, z + 0.04 * h],
    a = [x + h * lean, y + h * 0.952, z];
  b.stick([x, y - 0.277, z], t, h * 0.032, '423830', h * 0.023, 5, 'timber');
  b.stick(t, a, h * 0.023, '403630', h * 0.009, 5, 'timber');
  for (let i = 0; i < 7; i++) {
    const u = i * 2.79,
      k = i / 7,
      w = (0.272 - 0.199 * k) * h;
    const branch = [mix(t[0], a[0], k) + w * sin(u), mix(t[1], a[1], k), mix(t[2], a[2], k) + w * cos(u)];
    b.stick(
      [mix(t[0], a[0], k), branch[1] - 0.067 * h, mix(t[2], a[2], k)],
      branch,
      h * 0.014,
      ink,
      h * 0.004,
      3
    );
    for (let j = 0; j < 2; j++) {
      const c = tint(shade, 0.84 + 0.28 * rand()),
        v = u + j * 1.571;
      const [p, q, r] = branch;
      sprig(b, 2, p, q - h * 0.084, r, h * 0.226, h * (0.624 - 0.25 * k), v, c);
    }
  }
}
function shoreRock(s, x, z, r, h) {
  rock(s, x, H(s, x) - 0.166, z, r, h, 'granite', 6);
}
function meadow(s, block) {
  const { town, rand } = s;
  const { rise } = town.trail;
  const snow = town.snow;
  const col = snow ? 'f8f2e5' : town.stop.id === 'yeongbyeon' ? 'e4d0b0' : 'e4d3aa';
  let b = s.frame();
  const x0 = -21.973;
  for (let j = 0; j < 35; j++) {
    const x = x0 - j;
    for (let t = -7; t < 24; t += 5) {
      const u = slope(x, rise) + 0.007,
        v = slope(x - 1, rise) + 0.007;
      b.quad(
        [x - 1, v, t],
        [x, u, t],
        [x, u, t + 5],
        [x - 1, v, t + 5],
        tint(col, 0.98 + 0.032 * rand()),
        snow ? 'paper' : 'earth'
      );
    }
  }
  for (let k = 0; k < 710; k++) {
    const x = -22 - rand() * 33,
      z = -6.86 + rand() * 27;
    const y = H(s, x) + 0.026;
    const w = 0.022 + rand() * 0.129;
    b.tri(
      [x - w, y, z],
      [x + w, y, z],
      [x, y + 0.024 * rand(), z + 0.671 * w],
      s.pick(snow ? ['9d9e97', 'c7c6c4'] : ['a99770', 'ab9470', '887c6a', '908669'])
    );
  }
  // A long, narrow footpath curves from the market to the scene and
  // returns below the eaves. Its slope is tessellated at one metre.
  for (const d of both) {
    let previous;
    for (let i = 0; i <= 33; i++) {
      const x = -21 - i;
      const z = (d === -1 ? 3.15 : 14.24) + d * (0.624 * sin(i * 0.324) + 0.41 * sin(i * 0.62));
      const y = H(s, x) + 0.041;
      const w = 0.936 + rand() * 0.31;
      const L = [x, y, z - w],
        R = [x, y, z + w];
      if (previous)
        b.quad(previous[0], L, R, previous[1], snow ? 'dedcdb' : 'e2ba82', snow ? 'paper' : 'earth');
      previous = [L, R];
      if (i > 1)
        for (const side of both) {
          const z1 = z + (1.41 + rand() * 0.88) * side;
          if (!block(x, z1)) tuft(s, x, y - 0.083, z1, 0.31 + rand() * 0.36, 4, snow ? 'c4b59b' : '847737');
        }
    }
  }
  s.flush();
  b = s.frame();
  for (let j = 0; j < 26; j++) {
    const x = -22 - j * 1.43;
    const y = H(s, x);
    b.box(x, y * 0.5 - 0.633, -6.947, 1.455, y + 1.265, 0.247, '91836b', 'stone');
    if (j % 2 && (!snow || x < -52 || x > -36))
      rock(s, x, -1.15, -7.653, 0.916 + rand() * 0.8, 1.3 + y * 1.07, 'granite', 7);
  }
  if (!town.water) {
    b.flat(-53, -1.08, -27.02, 62, 40.125, 'ff00ff', 'white', 0);
    (town.pools ??= []).push([-84, -46, -21.91, -7]);
  }
  // Hide the seam of the compact diorama in a wooded ridge.
  for (let j = 0; j < 9; j++) {
    const x = -25 - j * 4.1;
    const level = H(s, x);
    rock(s, x, level - 0.417, 21 + rand() * 2, 2.7 + rand() * 1.583, 1.58 + rand() * 2.04, 'mound', 6);
    if (j % 2 || !snow) trunk(s, x, 21, 4.2 + rand() * 4, level, snow ? 'd0d0d2' : '545a43', -0.18);
  }
  for (let j = 0; j < 8; j++) {
    const z = -6.21 + j * 3.55;
    rock(s, -57.01, rise - 0.837, z, 3.186 + rand() * 1.403, 3.1 + rand() * 4.32, snow ? 'peak' : 'mound', 7);
    if (j % 2) trunk(s, -55, z, 5.41 + rand() * 3, rise, snow ? 'bdc1c7' : '52563f', 0.22);
  }
  s.flush();
}

// Fractured slabs are built as ruled faces between weathered outlines.
// They work in silhouette and from beneath a lintel or stone arch.
function slab(s, x, y, z, w, h, d, shear = 0, c = 'aaa18d') {
  const { b, rand } = s;
  const corners = [
    [-0.5, -0.33],
    [-0.26, -0.482],
    [0.314, -0.477],
    [0.505, -0.28],
    [0.474, 0.286],
    [0.323, 0.51],
    [-0.347, 0.469],
    [-0.503, 0.193]
  ];
  let prev;
  for (const [j, scale] of [0.856, 1, 0.981, 0.823].entries()) {
    const ring = corners.map(([u, v]) => {
      const q = (0.94 + rand() * 0.095) * scale;
      return [x + u * w * q, y + h * ([0, 0.188, 0.81, 1][j] + rand() * 0.106 + u * shear), z + v * d * q];
    });
    for (let k = 0; k < ring.length; k++) {
      const n = (k + 1) % ring.length;
      if (prev) {
        b.quad(
          prev[k],
          prev[n],
          ring[n],
          ring[k],
          tint(c, (j === 1 ? 0.56 : j === 2 ? 0.85 : 1.03) + rand() * 0.15),
          'stone'
        );
        for (let i = 0; i < 3; i++) {
          const t = rand() * 0.93;
          const edge = (a, f) => a[k].map((v, k2) => mix(v, a[n][k2], f));
          const u = edge(ring, t),
            v = edge(prev, Math.max(0, t - 0.093)),
            p = edge(ring, t + 0.043);
          for (const vtx of [u, v, p]) {
            vtx[2] = z + (vtx[2] - z) * 1.008;
            vtx[0] = x + (vtx[0] - x) * 1.008;
          }
          b.tri(u, v, p, tint(c, 0.49 + rand() * 0.17));
        }
      } else b.tri([x, y + 0.012, z], ring[n], ring[k], tint(c, 0.633));
      if (j === 3) b.tri([x, y + h * 1.148, z], ring[k], ring[n], tint(c, 1.08 + rand() * 0.16));
    }
    prev = ring;
  }
}
function dolmen(s) {
  const b = s.frame(-42, 1, 0.21, 0.49);
  const y = 1.813;
  for (const d of both) {
    slab(s, 1.662 * d, -0.14, 0, 0.991, 2.032, 3.54, d * -0.28, '8e8c7e');
    s.block(1.662 * d, 0, 0.89, 3.326);
  }
  slab(s, 0.041, y, 0.162, 6.72, 1.208, 5.209, 0.158, 'a49c8d');
  s.shadows.flat(0, 0.515, 0, 9.84, 7.9, '463426', 'shade', 0.604);
  for (let i = 0; i < 55; i++) {
    const a = TAU * s.rand(),
      u = 2.47 + 1.3 * s.rand();
    tuft(s, 1.24 * u * cos(a), -0.05, u * sin(a), 0.31 + 0.43 * s.rand(), 4, 'b28e50');
  }
  s.frame();
  for (let j = 0; j < 31; j++) {
    const x = -53 + s.rand() * 28,
      z = 11 + s.rand() * 7;
    if (j % 3) tuft(s, x, H(s, x), z, 1.26 + s.rand() * 0.3, 1, 'c6a94f');
    else shoreRock(s, x, z, 0.55 + s.rand(), 0.51 + s.rand() * 0.61);
  }
  for (const d of both)
    for (let i = 0; i < 5; i++) {
      const x = -42 + d * (8.14 + s.rand() * 3);
      const z = -6 + i * 3.48;
      if (i % 2) {
        trunk(s, x, z, 4 + s.rand() * 2.7, H(s, x), '627058', -0.126 * d);
        s.block(x, z, 0.656, 0.556);
      }
      for (let k = 0; k < 16; k++)
        tuft(s, x + s.rand() * 3 - 1.5, H(s, x), z + s.rand() * 2, 0.913 + s.rand() * 0.395, 1, 'b18b3b');
    }
  for (let i = 0; i < 8; i++)
    rock(s, -64 + i * 8, -1.967, -33 + s.rand() * 5, 5.5 + s.rand() * 4, 4 + s.rand() * 4, 'mound', 10);
}
function stoneWindow(s) {
  const b = s.frame();
  const cx = -43.42,
    y = H(s, cx);
  for (const d of both) {
    const x = cx + 6.27 * d;
    rock(s, x, y - 1.14, -4.317, 3.629, 9.312, 'peak', 13);
    rock(s, x + 2.41 * d, y - 0.816, -3.57, 2.26, 6.644, 'granite', 8);
    s.block(x, -4.161, 5.958, 5.746);
    s.block(x + d * 3.096, -4.13, 2.3, 3.99);
    trunk(s, x + 0.64 * d, -3.9, 4.837, y + 6.703, '445536', -0.273 * d);
    trunk(s, x + 2.13 * d, -3.88, 3.63, y + 4.456, '444b37', 0.317 * d);
    shoreRock(s, x, 1.039, 1.068, 0.832);
  }
  // A rough limestone vault, real opening to the river under the rock.
  let prev;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24,
      u = 2 * t - 1,
      X = cx + 5.772 * u;
    const B = y + 2.026 + 2.614 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.17 * sin(i * 0.94) + s.rand() * 0.134;
    const T = y + 5.681 + 0.24 * cos(i * 0.491) + 1.779 * u * u + s.rand() * 0.32;
    const z = -4.417 + 0.35 * u + 0.31 * sin(i * 0.3);
    const d = 1.334 + 0.611 * u * u + s.rand() * 0.257;
    const points = [
      [X, B, z - d],
      [X, B - 0.081, z + d],
      [X, B + 0.41, z + d + 0.143],
      [X, T - 0.293, z + d * 0.95],
      [X, T, z + d * 0.674],
      [X, T + 0.115, z - d * 0.743],
      [X, T - 0.307, z - d]
    ];
    if (prev)
      for (let j = 0; j < 7; j++) {
        const next = (j + 1) % 7;
        const c = ['59554d', '797369', 'a59d87', 'b4ad98', 'c2b999', '928e7a', '848173'][j];
        b.quad(prev[j], prev[next], points[next], points[j], tint(c, 0.91 + 0.154 * s.rand()), 'stone');
        if (j === 2 || j === 3) {
          const v = prev[next].slice(),
            w = prev[j].slice();
          v[2] += 0.018;
          w[2] += 0.012;
          b.tri(v, w, [w[0] + 0.088, w[1], w[2]], tint(c, 0.455));
        }
      }
    if (i % 2) tuft(s, X, T - 0.06, z, 1.02 * s.rand() + 0.38, 4, '70663a');
    prev = points;
  }
  for (let j = 0; j < 6; j++)
    rock(s, -69 + 9 * j, -2.19, -37 + s.rand() * 2, 7.714, 5 + 3.682 * sin(j * 0.94) ** 2, 'granite', 10);
  // A small boat framed by the opening
  const boat = s.frame(-48.21, -21.6, -0.54, -1.08);
  for (const d of both)
    boat.quad(
      [-2.863, 0.784, 0],
      [2.251, 0.612, 0],
      [1.732, 0.014, d * 0.52],
      [-1.74, 0.014, d * 0.56],
      '715342',
      'timber'
    );
  boat.stick([0, 0.27, 0], [0, 4.113, 0], 0.052, ink, 0.034);
  for (let i = 0; i < 7; i++) {
    const v = 3.903 - 0.421 * i;
    const p = 0.13 * sin(i * 0.472);
    boat.quad(
      [-1.19, v, p],
      [0.646, v, p],
      [0.649, v - 0.417, p + 0.038],
      [-1.195, v - 0.417, p + 0.038],
      'f1dcb0',
      'paper'
    );
    boat.stick([-1.28, v, p + 0.061], [0.718, v, p + 0.061], 0.019, wood, 0.015);
  }
}
function waterfall(s) {
  const b = s.frame(),
    x = -41.71;
  // Cut a cleft down the inked cliff. White streamers are animated in
  // local coordinates so the water still meets the same pool in reflection.
  for (const d of both) {
    for (let i = 0; i < 6; i++) {
      const u = x + d * (5.41 + i * 2.68);
      rock(s, u, -2.28, -15.42 + 3.32 * cos(i), 4.148, 17.11 + 4.306 * cos(i * 1.37), 'peak', 8);
      if (i % 2) trunk(s, u, -11.714, 3.148, 4.28, '444638', -d * 0.384);
    }
    rock(s, x + d * 4.36, -1.52, -10.331, 2.403, 9.36, 'peak', 7);
    rock(s, x + d * 6.383, -1.55, -7.365, 2.114, 4.11, 'granite', 7);
    for (let j = 0; j < 3; j++)
      shoreRock(s, x + d * (4.427 + s.rand() * 1.18), -5.41 + 0.957 * j, 0.719, 1.07);
  }
  rock(s, x, -2.63, -16.41, 4.04, 16.48, 'peak', 9);
  b.box(x, 5.348, -13.39, 3.432, 13.516, 1.97, '767469', 'stone');
  const wet = (k, t) => [
    x + (k - 0.5) * (1.325 + t * 0.918) + 0.096 * sin(t * 4.248),
    12.06 - t * 13.14,
    -12.38 + 2.961 * t + 0.619 * sin(t * PI) + 0.267 * cos(k * 9)
  ];
  for (let k = 0; k < 7; k++)
    for (let i = 0; i < 9; i++) {
      const t = i / 9,
        q = (i + 1) / 9;
      b.quad(
        wet(k / 7, t),
        wet((k + 1) / 7, t),
        wet((k + 1) / 7, q),
        wet(k / 7, q),
        k % 3 ? 'dee9de' : 'a5c5c3',
        'paper'
      );
    }
  for (let i = 0; i < 45; i++) {
    const v = s.rand(),
      t = 0.19 + 0.807 * s.rand();
    const q = wet(v, t);
    b.tri(
      [q[0], q[1], q[2] + 0.41],
      [q[0] + 0.047, q[1], q[2] + 0.41],
      [q[0] + 0.142, q[1] - 1.334, q[2] + 0.636],
      'fffdeb'
    );
  }
  // Broken strokes of foam at the base of the plume.
  for (let i = 0; i < 62; i++) {
    const a = TAU * s.rand(),
      r = s.rand() * 2.11;
    const u = x + cos(a) * r,
      v = -9.44 + sin(a) * r * 0.847,
      h = -0.28 - 0.329 * r;
    b.tri(
      [u - 0.71, h - 0.637, v - 0.459],
      [u + 0.356, h - 0.516, v + 0.324],
      [u, h + s.rand() * 0.24, v],
      i % 2 ? 'e2eee8' : 'f6f7ee'
    );
  }
  s.town.cascade = [x, 12.06, -12.38];
}
function crater(s) {
  const b = s.frame();
  // Thin ledges and radial spurs form the inside of the caldera.
  // Water leaves the basin through a notch on the north rim.
  let last;
  const paint = ['50575f', '5b6266', '747b79', 'ebebe5', '6b7173', 'f6f4eb', 'd3d8dd', '828790'];
  for (let j = 0; j <= 146; j++) {
    const a = -0.69 + ((PI + 1.429) * j) / 146;
    const cut = ease((Math.abs(a - 1.73) - 0.035) / 0.137);
    const radius = 1 + 0.062 * cos(5 * a) + 0.051 * sin(11 * a) + 0.031 * s.rand();
    const az = a + 0.011 * s.rand();
    const rise =
      -0.472 +
      cut * (7.169 + 1.721 * sin(a * 6.227) + 1.107 * cos(a * 14.6) + 2.48 * s.rand() + 0.92 * sin(a * 32));
    const edge = [];
    const rings = [
      [0.812, -2.104],
      [0.897 + s.rand() * 0.021, rise * (0.27 + s.rand() * 0.142)],
      [0.926 + 0.036 * s.rand(), rise * (0.492 + 0.152 * s.rand())],
      [0.988, rise * (0.71 + s.rand() * 0.134)],
      [1.026, rise * 0.867],
      [1.037, rise],
      [1.184, 0.141 + rise * 0.86],
      [1.413, rise * 0.35],
      [1.72, -1.812]
    ];
    for (const [k, [r, h]] of rings.entries()) {
      const q = r * radius * (0.985 + 0.032 * s.rand());
      edge.push([-44 + 24.48 * q * cos(az + 0.014 * sin(k * 0.8)), h, -22.54 - 16.46 * q * sin(az)]);
    }
    if (last)
      for (let i = 0; i < edge.length - 1; i++) {
        const c = paint[i];
        b.quad(
          last[i],
          edge[i],
          edge[i + 1],
          last[i + 1],
          tint(c, 0.83 + 0.23 * cos(3 * a) + s.rand() * 0.279),
          i >= 3 ? 'paper' : 'stone'
        );
        if (i < 4) {
          const A = last[i],
            B = last[i + 1],
            D = edge[i + 1];
          const lighter = s.rand() > 0.79;
          const yaw = -0.032;
          const offset = (p) => [p[0] + cos(az) * yaw, p[1] + 0.032, p[2] - sin(az) * yaw];
          const q = s.rand();
          const piece = (t) => A.map((n, k) => mix(n, B[k], t));
          const low = piece(q * 0.6),
            high = piece(q * 0.4 + 0.6);
          const w = lighter ? 0.244 : 0.149;
          b.tri(
            offset(low),
            offset(high),
            offset(high.map((n, k) => n + w * (D[k] - B[k]))),
            lighter ? 'd2d2ca' : '4a5157'
          );
        }
      }
    last = edge;
  }
  for (let j = 0; j < 11; j++) rock(s, -74 + j * 5.18, -3, -53, 7.319, 9 + s.rand() * 8.5, 'peak', 8);
  for (const d of both) {
    for (let i = 0; i < 6; i++) {
      const x = -44 + d * (6.88 + s.rand() * 4.025);
      const r = 1.31 + s.rand() * 0.82;
      shoreRock(s, x, 9 - i * 2, r, 1.27 + s.rand() * 0.771);
      s.block(x, 9 - i * 2, 1.855 * r, 1.601 * r);
      if (i < 2) trunk(s, x, 9 - i * 2, 4.249, H(s, x) + 0.39, 'b1b0ae', -0.22 * d);
    }
  }
  for (let i = 0; i < 25; i++) {
    const x = -55 + i * 1.25;
    const r = Math.abs(x + 44);
    rock(
      s,
      x,
      -1.183,
      -7.637,
      0.86 + s.rand() * 0.796,
      6.31 + s.rand() * (r > 5 ? 1.39 : 0.39),
      'granite',
      6
    );
  }
}

function garden(s) {
  const { town } = s;
  const cx = -43,
    cz = -1.28;
  const b = s.frame(cx, cz);
  // The small enclosed room shares the veranda floor. A narrow stone
  // stair reaches the front, the rest of the rail stops a sudden drop.
  b.box(0, 0.26, 0, 6.66, 0.52, 4.76, 'b2a48c', 'stone');
  for (let j = -5; j <= 5; j++) b.box(0, 0.686, j * 0.417, 6.62, 0.342, 0.409, 'a36d45', 'boards');
  for (const d of both) {
    for (let i = -3; i <= 3; i += 2) {
      const x = i * 1.019;
      b.turn(
        x,
        0.86,
        d * 2.05,
        [
          [0.157, 0],
          [0.134, 0.19],
          [0.111, 2.39]
        ],
        '725341',
        'timber',
        8
      );
      s.block(x, d * 2.05, 0.239, 0.228);
      b.box(x, 3.109, d * 2.05, 0.236, 0.264, 1.01, wood, 'timber');
    }
    b.box(d * 3.177, 1.12, 0, 0.11, 0.548, 4.212, wood, 'boards');
    s.block(d * 3.164, 0, 0.112, 4.65);
    b.box(d * 2.154, 1.162, 2.187, 2.28, 0.601, 0.123, '8c6046', 'boards');
    s.block(d * 2.154, 2.184, 2.281, 0.158);
    b.box(0, 3.21, d * 2.116, 6.814, 0.257, 0.271, '765440', 'timber');
    b.box(d * 3.026, 3.21, 0, 0.254, 0.267, 4.674, '664632', 'timber');
    for (let j = -9; j <= 9; j++)
      b.stick([j * 0.371, 3.29, d * 1.37], [j * 0.4, 3.286, d * 3.04], 0.071, '624330', 0.063, 5);
    paperLight(b, d * 2.501, 2.518, 2.148, 0.199);
  }
  s.block(0, -2.16, 6.446, 0.192);
  for (let j = 0; j < 5; j++)
    b.box(0, 0.0858 * (j + 1), 3.694 - j * 0.312, 2.133, 0.1716 * (j + 1), 0.314, 'b3aa93', 'stone');
  b.box(0, 1.927, -0.513, 2.026, 2.212, 2.271, '916548', 'timber');
  b.panel(0, 1.926, 0.644, 1.788, 1.923, 'e0bd89', 'screen');
  for (let k = -1; k <= 1; k++) b.box(0.88 * k, 1.904, 0.688, 0.062, 2.083, 0.075, wood, 'timber');
  s.block(0, -0.513, 2.046, 2.358);
  b.box(0, 1.09, -2.237, 6.46, 0.512, 0.127, '765340', 'boards');
  town.roofShade.push([cx, cz, 3.81, 2.739, 'timber']);
  plaque(b, '光風閣', 0, 3.021, 2.488, 1.804, 0.573);
  roof(b, 8.128, 6.13, 3.322, 1.573, false, true);
  s.flush();
  const q = s.frame();
  // Two stepping stones span the water threaded through the garden wall.
  for (let i = 0; i < 20; i++) {
    const z = -7 + i * 1.092,
      u = -36.685 + 0.547 * sin(z * 0.792);
    q.flat(u, 0.062, z, 2.753, 1.142, '759993', 'paper');
    for (let j = 0; j < 6; j++) {
      const w = 0.13 + s.rand() * 0.064;
      q.flat(u + s.rand() * 2.031 - 1.013, 0.078, z + s.rand() * 0.943 - 0.46, w, 0.026, 'ece3c5');
    }
    for (const d of both)
      rock(s, u + d * 1.397, -0.053, z, 0.316 + s.rand() * 0.323, 0.19 + s.rand() * 0.321, 'granite', 5);
  }
  for (const z of [3.287, 10.07]) {
    for (let j = -2; j <= 2; j++) q.box(-36.71 + j * 0.818, 0.107, z, 0.857, 0.253, 1.68, 'b7a788', 'stone');
  }
  for (const [z1, z2] of [
    [-7, 2.491],
    [4.18, 9.261],
    [10.882, 14.14]
  ])
    town.blocks.push([-37.9, z1, -35.623, z2]);
  for (const d of both) {
    const p = s.frame(-37.12 + d * 4.633, -2.52);
    p.box(0, 0.914, 0, 6.71, 1.817, 0.38, 'ceb996', 'stone');
    p.box(0, 1.65, 0, 6.79, 0.388, 0.425, 'd5c8a0', 'paper');
    s.block(0, 0, 6.891, 0.46);
  }
  const l = s.frame(-37.12, -2.52);
  l.box(0, 1.37, 0, 2.87, 0.923, 0.421, 'd5c8a0', 'paper');
  l.box(0, 1.932, 0, 15.9, 0.198, 0.718, '5b5551', 'roof');
  l.box(0, 2.06, 0, 15.9, 0.12, 0.321, '46423e', 'roof');
  for (let i = 0; i < 42; i++)
    l.stick([i * 0.382 - 7.826, 1.99, -0.34], [i * 0.382 - 7.826, 1.99, 0.35], 0.059, ink, 0.067, 4);
  s.frame();
  for (const d of both)
    for (let i = 0; i < 14; i++) {
      const x = -41.07 + d * (8.814 + s.rand() * 3),
        z = -6 + i * 1.41;
      bamboo(l, x, 0, z, d, s.rand);
      if (i % 2) tuft(s, x, 0, z, 0.57, 0, '417048');
    }
  for (let j = 0; j < 5; j++) trunk(s, -42 + j * 4, -6.23, 5.33 + s.rand() * 2.841, 0, '626e49', 0.23);
}
function wallGate(s) {
  const h = 4.303,
    cx = -41.27,
    cz = 2;
  const b = s.frame(cx, cz);
  const w = 2.02,
    d = 4.26;
  passage(b, 0, w, 0, h, 1.673, d);
  for (const sign of both) {
    b.box(sign * (w + 4.741), h * 0.5, 0, 9.486, h, d, 'b8ad92', 'stone');
    s.block(sign * (w + 4.621), 0, 9.663, 4.31);
    for (let row = 0; row < 9; row++)
      for (let i = 0; i < 7; i++) {
        const u = sign * (w + 0.696 + i * 1.354);
        b.box(
          u,
          (h * (row + 0.5)) / 9,
          2.165,
          1.337,
          h / 9 - 0.013,
          0.12,
          tint('d4c19f', 0.73 + s.rand() * 0.223),
          'stone',
          false
        );
      }
    for (let k = 0; k < 6; k++) {
      const x = sign * (4.02 + 1.353 * k);
      b.box(x, h + 0.453, 0, 1.099, 0.91, 4.587, 'b2a78f', 'stone');
      b.box(x, h + 0.946, 0, 1.18, 0.106, 4.748, '57514a', 'roof');
    }
    for (let j = 0; j < 2; j++) {
      const x = sign * (4.728 + 4.829 * j);
      b.stick([x, h, 0], [x, h + 4.381, 0], 0.069, wood);
      const a = sign * (j === 0 ? 1 : -1);
      const Q = (k, f) => [x + k * sign, h + 4.384 - f + 0.126 * sin(2.87 * k), 0.247 * sin(k * 3.8)];
      for (let k = 0; k < 6; k++) {
        const u = k * 0.31,
          v = u + 0.31;
        b.quad(
          Q(u, 0),
          Q(v, 0),
          Q(v, 1.299 - 0.17 * v),
          Q(u, 1.299 - 0.17 * u),
          a < 0 ? 'a54431' : '466d7b',
          'awning'
        );
      }
    }
    paperLight(b, sign * 2.31, 3.608, 2.417, 0.218);
  }
  paintedHall(s, cx, cz, 8.021, 3.649, h + 0.1, 2.817, 3, {
    open: true,
    rich: true,
    sign: '北門',
    roofRise: 1.912
  });
  const wall = s.frame(cx, cz);
  // A rounded projection guards the landward side. Leave one end open.
  const p = (a, r, y) => [r * cos(a), y, r * sin(a)];
  for (let i = 0; i < 16; i++) {
    const t = 0.544 + i * 0.1598,
      u = t + 0.1598;
    for (const r of [11.883, 12.712]) {
      for (let row = 0; row < 8; row++) {
        const y = row * 0.331;
        wall.quad(
          p(t, r, y),
          p(u - 0.001, r, y),
          p(u - 0.001, r, y + 0.322),
          p(t, r, y + 0.322),
          tint('cdbfa1', 0.83 + s.rand() * 0.2),
          'stone'
        );
      }
    }
    wall.quad(p(t, 11.877, 2.65), p(u, 11.877, 2.65), p(u, 12.72, 2.65), p(t, 12.72, 2.65), ink, 'roof');
    const [x, , z] = p((t + u) * 0.5, 12.262, 0);
    s.block(x, z, 2.17, 2.17);
    if (i % 2) {
      wall.box(x, 2.883, z, 0.913, 0.5, 0.897, 'beae8b', 'stone');
      wall.box(x, 3.193, z, 0.997, 0.121, 1, '625a52', 'roof');
    }
  }
  for (const q of both)
    for (let j = 0; j < 3; j++) {
      const x = cx + q * (11.71 + j * 2.43);
      rock(s, x, -0.521, 2, 2.169, 4.877, 'mound', 6);
      trunk(s, x, 2, 4.736, 3.59, '5b6246', q * -0.31);
      s.block(x, 2, 3.61, 3.62);
    }
  s.town.roofShade.push([cx, cz, 2.21, 2.01, 'stone']);
}
function flowerHill(s) {
  const b = s.frame();
  const { rand } = s;
  for (let i = 0; i < 34; i++) {
    const x = -22.34 - i * 0.904;
    const z = (i % 2 === 0 ? -5.71 : 18.063) + 1.067 * sin(1.866 * i);
    if (x < -44.1 || x > -37.18) blossoms(b, x, H(s, x), z, 2.16 + rand() * 1.298, rand);
    else tuft(s, x, H(s, x), z, 0.946, 0, '8f5c2e');
    tuft(s, x, H(s, x), z + 1.044, 0.709, 4, '895660');
    if (i % 3 === 0 && (x < -44.1 || x > -37.18))
      trunk(s, x, z + 1.247, 5 + 2.44 * rand(), H(s, x), '635848', 0.245);
  }
  for (let i = 0; i < 12; i++) {
    const x = -27 - i * 2.201,
      z = 8.294 + sin(i * 1.366);
    rock(s, x, H(s, x) - 0.385, z, 1.426, 1.023, 'granite', 6);
    blossoms(b, x, H(s, x), z, 1.328 + rand(), rand);
    s.block(x, z, 1.622, 1.591);
  }
  for (let j = 0; j < 12; j++) {
    const x = -29 - j * 2.39;
    rock(s, x, -1.23, -6.419, 2.214, H(s, x) + 1.921, 'peak', 7);
  }
  for (let j = 0; j < 10; j++) {
    const x = -44.33 + 1.574 * j;
    const z = (j % 2 === 0 ? -0.422 : 6.883) + 0.62 * rand();
    blossoms(b, x, H(s, x) - 0.39, z, 0.908 + rand() * 0.453, rand);
    s.block(x, z, 0.674, 0.494);
    for (let k = 0; k < 5; k++)
      tuft(s, x + rand() * 2 - 0.96, H(s, x), z + 0.812 * rand(), 1.2 + rand() * 0.553, 4, 'b25b68');
  }
  for (let j = 0; j < 6; j++) blossoms(b, -52 + rand() * 3, 4.62, j * 2.614, 2.774 + rand() * 2, rand);
  const slab = s.frame(-51.67, 1.13, PI * 0.28, 4.64);
  slab.box(0, 1.257, 0, 1.061, 2.514, 0.733, '817669', 'stone');
  slab.box(0, 2.57, 0, 1.347, 0.129, 0.877, '483e36', 'stone');
  plaque(slab, '藥山東臺', 0, 1.743, 0.393, 0.961, 0.284);
  s.block(0, 0, 1.12, 0.86);
}

// Use local pivots for the working waterwheel and its trip hammer. The
// worker serialises only labels and axes, never transforms or callbacks.
function motion(s, b, kind, x, y, z) {
  const part = s.painting.add(b);
  part.userData.machine = { kind, x, y, z };
  animateTrail(part, 0);
}
const wheelRate = 0.538;
const falling = 0.843;
const beats = (time) => (time * wheelRate * 4) / TAU;
export function hammerFalls(from, to) {
  return Math.floor(beats(to) - falling) > Math.floor(beats(from) - falling);
}
export function animateTrail(mesh, time, response) {
  const { kind, x, y, z } = mesh.userData.machine;
  if (kind.startsWith('lion-')) return moveLion(mesh, time, response);
  mesh.position.set(x, y, z);
  const angle = time * wheelRate;
  if (kind === 'wheel') mesh.rotation.z = -angle;
  if (kind === 'hammer') {
    const stroke = beats(time) % 1;
    const lift =
      stroke < 0.67
        ? ease(stroke / 0.67)
        : stroke < falling
          ? 1 - ease((stroke - 0.67) / (falling - 0.67))
          : 0.036 * sin(((stroke - falling) * PI) / (1 - falling));
    mesh.rotation.z = lift * 0.263;
  }
  if (kind.startsWith('spray')) {
    const i = +kind.at(-1);
    const t = (time * 0.648 + i * 0.33333) % 1;
    const v = t * t;
    mesh.position.y -= v * 13.11;
    mesh.position.z += v * 2.96 + 0.616 * sin(v * PI);
    mesh.scale.y = 0.51 + v * 0.86;
  }
}
function mill(s) {
  const b = s.frame(-44.51, 0);
  const cx = -44.51;
  // Wooden trough and plank supports
  for (const d of both) {
    b.box(-3.448, 3.768, d * 0.537, 6.826, 0.532, 0.109, wood, 'boards');
    for (const u of [-6.296, -2.974]) b.box(u, 1.765, d * 0.527, 0.191, 3.53, 0.197, wood, 'timber');
    b.box(0, 0.976, 0.82 * d, 0.261, 1.952, 0.19, wood, 'timber');
    for (const e of both)
      b.stick([e * 0.94, 0.023, d * 0.841], [0, 1.91, d * 0.841], 0.093, '63422a', 0.078, 5, 'timber');
  }
  b.box(-3.448, 3.537, 0, 6.826, 0.123, 1.09, '543b2a', 'timber');
  b.flat(-3.44, 3.696, 0, 6.833, 0.902, '739489', 'paper');
  b.box(-3.94, 0.035, 0, 12.521, 0.11, 1.741, '64837f', 'paper');
  for (let j = 0; j < 25; j++) {
    const x = -0.816 + s.rand() * 1.085;
    const z = s.rand() * 1.023 - 0.501;
    b.tri([x, 3.728, z], [x + 0.161, 3.739, z], [0.13 + s.rand() * 1.473, 2.54, z + 0.126], 'e4e5d7');
  }
  for (let j = 0; j < 38; j++) {
    const u = 1.86 - s.rand() * 12,
      z = s.rand() * 1.513 - 0.756;
    b.flat(u, 0.113, z, 0.13 + s.rand() * 0.314, 0.031, 'd6ddc8');
    shoreRock(s, u, z < 0 ? -1.12 : 1.12, 0.294, 0.33);
  }
  const w = new InkBatch();
  const v = (a, r, z) => [r * cos(a), r * sin(a), z];
  for (let j = 0; j < 24; j++) {
    const a = (j * TAU) / 24,
      t = ((j + 1) * TAU) / 24;
    for (const d of both) {
      const z = 0.449 * d;
      w.stick(v(a, 1.603, z), v(t, 1.603, z), 0.089, '6c4221', 0.089, 5, 'timber');
      w.stick(v(a, 1.274, z), v(t, 1.274, z), 0.074, '513621', 0.074, 5, 'timber');
      if (j % 2 === 0) w.stick([0, 0, z], v(a, 1.61, z), 0.092, wood, 0.072, 5, 'timber');
      w.quad(
        v(a, 1.667, z),
        v(t, 1.667, z),
        v(t, 1.237, z),
        v(a, 1.237, z),
        tint('a57542', 0.76 + 0.21 * s.rand()),
        'boards'
      );
      w.stick(v(a, 1.433, z), v(a, 1.433, d * 0.521), 0.032, ink, 0.044, 5);
    }
    w.quad(
      v(a, 1.699, -0.47),
      v(a, 1.699, 0.47),
      v(a + 0.073, 1.237, 0.47),
      v(a + 0.073, 1.237, -0.47),
      '8d5d2e',
      'boards'
    );
    w.stick(v(a, 1.714, -0.468), v(a, 1.714, 0.468), 0.044, ink, 0.04, 4);
  }
  w.stick([0, 0, -1.13], [0, 0, 1.44], 0.181, '56331e', 0.177, 10, 'timber');
  for (let j = 0; j < 4; j++) {
    w.stick([0, 0, 1.24], v((j * PI) / 2, 0.581, 1.24), 0.077, ink, 0.089, 4, 'timber');
  }
  motion(s, w, 'wheel', cx, 1.901, 0);
  const lever = new InkBatch();
  lever.box(0.368, 0, 0, 3.862, 0.249, 0.248, '915836', 'timber');
  lever.box(2.116, -0.547, 0, 0.236, 1.251, 0.241, ink, 'timber');
  lever.stick([2.115, -1.167, 0], [2.115, -1.379, 0], 0.192, '5b4830', 0.181, 7);
  motion(s, lever, 'hammer', cx + 1.529, 1.586, 1.251);
  b.stick([1.529, 1.488, 0.806], [1.529, 1.488, 1.778], 0.11, '513724', 0.117, 7);
  for (const z of [0.927, 1.622]) b.box(1.529, 0.707, z, 0.251, 1.414, 0.22, wood, 'timber');
  b.turn(
    3.648,
    0,
    1.238,
    [
      [0.411, 0],
      [0.473, 0.487],
      [0.416, 0.59],
      [0.291, 0.606],
      [0.234, 0.372]
    ],
    'a09e89',
    'stone',
    11,
    false
  );
  for (let i = 0; i < 34; i++)
    b.flat(3.607 + s.rand() * 0.243 - 0.116, 0.413, 1.224 + s.rand() * 0.272 - 0.154, 0.063, 0.053, 'edd49c');
  for (const d of both)
    for (const i of [1, 5.19]) {
      b.box(i, 1.52, -0.307 + d * 2.481, 0.221, 3.04, 0.237, '845234', 'timber');
    }
  b.box(3.02, 2.933, 2.21, 4.932, 0.241, 0.321, wood, 'timber');
  b.box(3.02, 1.43, -2.738, 4.201, 2.86, 0.227, '96724c', 'boards');
  paperLight(b, 4.626, 2.316, 2.009, 0.227);
  s.block(1.97, -0.19, 7.05, 5.324);
  s.block(-4.476, 0, 6.034, 1.781);
  s.frame(cx + 3.48, -0.24);
  roof(b, 6.102, 6.211, 3.146, 1.342, false, true);
  s.frame();
  for (let k = 0; k < 12; k++) {
    const x = -38 + s.rand() * 11.236;
    for (let z = -5; z < 17; z += 0.582) {
      if ((z > 1.47 && z < 5.04) || (z > 11.47 && z < 16.71)) continue;
      tuft(s, x, 0, z, 0.69 + s.rand() * 0.471, 3, 'd6a233');
    }
  }
  for (let i = 0; i < 6; i++) trunk(s, -54 + i * 5, -5.92, 6.3 + s.rand() * 3.521);
}
function mist(s) {
  const [x, y, z] = s.town.cascade;
  for (let k = 0; k < 3; k++) {
    const b = new InkBatch();
    for (let j = 0; j < 51; j++) {
      const u = (s.rand() - 0.51) * 2.627;
      const v = -s.rand() * 2.618;
      const a = 0.103 + 0.23 * s.rand();
      const w = 0.016 + 0.074 * s.rand();
      b.tri([u, v, a], [u + w, v, a], [u * 1.031, v - 0.377 - s.rand() * 1.416, a + 0.217], 'fffdf4');
    }
    motion(s, b, 'spray' + k, x, y, z + 0.32);
  }
}
function waymark(s, x, z, heading, text, level = 0) {
  const b = s.frame(x, z, heading, level);
  b.box(0, 0.872, 0, 0.122, 1.744, 0.124, '785232', 'timber');
  b.box(0, 1.786, 0, 1.572, 0.081, 0.326, '362f27', 'timber');
  plaque(b, text, 0, 1.438, 0.042, 1.369, 0.447);
  plaque(b, '마을로', 0, 1.438, -0.043, 1.37, 0.447, true);
  s.block(0, 0, 0.37, 0.242);
}
export function trails(s) {
  const { town } = s;
  const id = town.stop.id;
  if (!hasTrail(id)) return;
  s.flush();
  const [name, path, rise, view] = signs[id];
  const west = town.blocks.find((p) => p[0] === -26 && p[2] === -21.14);
  if (!west) throw new Error('Missing west lane in ' + id);
  west[3] = 1.321;
  town.blocks.push(
    [-26, 4.891, -21.14, 12.539],
    [-26, 15.952, -21.14, 27],
    [-58, 19.727, -21.14, 27],
    [-58, -12, -53.92, 21.61],
    [-54.14, -12, -21.17, -6.721]
  );
  town.mapBounds[0] = -56;
  const arrival = lookout(...view);
  town.trail = { name, path, rise, x: arrival.x, z: arrival.z, arrival, district: true };
  town.places.push(town.trail);
  trailSurface(town);
  meadow(
    s,
    (x, z) =>
      (id === 'damyang' && Math.abs(x + 36.7) < 1.894) ||
      (id === 'bongsan' && x < -36 && x > -51 && z < 14 && z > -2)
  );
  const body = {
    bongsan: (s) => ring(s, trunk, motion),
    ganghwa: dolmen,
    geumgang: waterfall,
    danyang: stoneWindow,
    damyang: garden,
    dongnae: wallGate,
    hwangju: mill,
    yeongbyeon: flowerHill,
    gapsan: crater
  };
  body[id](s);
  s.flush();
  if (town.cascade) mist(s);
  for (const z of [4.849, 12.456]) waymark(s, -21.632, z, PI * 0.5, path);
  const ax = arrival.x + sin(arrival.yaw) * 3.606,
    az = arrival.z - cos(arrival.yaw) * 3.606;
  const code = 'trail-' + id;
  town.trailNote = { x: ax, z: az, code };
  s.flush();
}
export function fellow(s, add) {
  const { town } = s;
  // The Bongsan dancers already greet visitors on the market stage.
  if (!town.trail || town.stop.id === 'bongsan') return;
  const [name, , , , detail, art, who, voice, reply] = signs[town.stop.id];
  const x = town.stop.id === 'dongnae' ? -33.67 : -29.79;
  const z = 9.2;
  add(s, 'neighbour', x, z, art, who, {
    venue: name + '에서 만난 사람',
    lines: [name, voice, detail, reply],
    beat: { x: x - 0.11, z: 5.521 },
    variant: 2 + (town.stop.number % 5)
  });
}
