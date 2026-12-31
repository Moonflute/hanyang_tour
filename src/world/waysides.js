import {forked, ridgeName} from './slopes.js';
import { cos, sin, tint } from '../geometry.js';
import { random } from '../art.js';
import { byId } from './gazetteer.js';
import { leaves } from './lettering.js';
import { rock } from './terrain.js';
import { length, frameFor, world, level, bend, roads } from './connections.js';
import { lookout } from './workshop.js';
import { drawActor } from './actors.js';

const both = [-1, 1];
const post = '65402a',
  rope = 'b8a176',
  scarlet = 'ad4026',
  iron = '443a2e';
const names = [
  ['만길', '두석', '한돌'],
  ['혜담', '원정', '성우'],
  ['덕배', '길상', '봉수'],
  ['난이', '소담', '금옥'],
  ['이 생원', '김 진사', '문 서생'],
  ['억쇠', '삼복', '순돌'],
  ['강 의원', '임 의원', '신 의원'],
  ['장 화원', '백 화원', '오 화원']
];
const quotes = [
  [
    2,
    '봇짐장수',
    '큰길의 이정표',
    '낯선 고개라면 이정표의 앞뒤를 다 보시게. 집으로 가는 길도 적혀 있으니.',
    '여러 갈래 길이 서울로 모였다. 길을 오가며 봇짐을 풀던 장사꾼의 입을 타고, 소식도 물건만큼 멀리 전해졌다.'
  ],
  [
    10,
    '승려',
    '바위 사이 옛길',
    '저 바위 등에 솔 한 포기 보이오? 바람 불 때마다 합장을 했다 풀지요.',
    '영동과 영서 사이에는 큰 산줄기가 놓였다. 골짜기 물을 따라 걷다가 산허리에 이르면 고갯길을 넘어 반대쪽 물길을 만난다.'
  ],
  [
    4,
    '사공',
    '나루로 가는 길',
    '돛이 먼저 보입니까, 키 큰 갈대가 먼저 보입니까? 가을이면 저도 헷갈립니다.',
    '강가의 나루는 짐을 배로 옮겨 싣고 풀어 놓는 곳이었다. 물과 뭍의 길이 닿는 어귀에는 사람을 기다리며 쉴 자리도 생겼다.'
  ],
  [
    3,
    '길손',
    '대숲의 소리',
    '이 부채살에 대숲 소리가 한 가닥 숨어 있다지요. 귀에 대고 한번 부쳐 보시겠어요?',
    '대나무는 속이 비어 가볍고 결을 따라 가늘게 쪼갤 수 있다. 부채의 살도, 바구니와 채반을 엮는 대오리도 이 줄기에서 나온다.'
  ],
  [
    1,
    '영남 선비',
    '재를 넘는 선비',
    '산마루에 닿으면 글 한 줄이 떠오르는데, 내려올 때면 미끄러지지 않으려 다 잊고 말지요.',
    '남쪽에서 도성으로 향하는 사람들은 큰 고개를 넘었다. 유람한 선비들은 길에서 바라본 경치와 만난 이들을 글로 남기기도 했다.'
  ],
  [
    11,
    '농부',
    '볏단과 볏짚',
    '저 볏단 좀 보오. 내 것보다 까치 몫이 더 실하구려.',
    '벼를 베고 나면 단을 묶어 이삭이 잘 마르게 세워 두었다. 낟알을 털고 남은 짚으로 새끼를 꼬고 짚신도 삼았다.'
  ],
  [
    12,
    '약초 캐는 의원',
    '약산과 진달래',
    '꽃을 헤아리다 쉬고, 약초를 고르다 쉬고. 산에 오면 꼭 해보다 늦는구먼.',
    '평안도 영변의 약산은 바위 절벽과 봄 진달래로 이름이 났다. 꽃빛이 번지는 산허리와 벼랑을 떠올려 길을 꾸몄다.'
  ],
  [
    14,
    '북방의 화원',
    '흰 눈과 먹선',
    '흰 눈 한 자락 그려 달라시기에 종이 한쪽을 비워 두었습니다.',
    '수묵으로 설경을 그릴 때에는 바위의 옆면과 소나무 줄기를 짙게 그려, 비워 둔 종이의 흰 부분이 눈처럼 보이게 할 수 있다.'
  ]
];
export const countyRoads = [
  '솔고개와 깃발',
  '바위 능선',
  '나루의 갈대밭',
  '대숲 고개',
  '붉은 고개',
  '볏단 가득한 들',
  '진달래 절벽',
  '눈 쌓인 솔숲'
];

// Small six-sided lights at the wayside share the town's static light field.
export function paperLight(b, x, y, z, r) {
  const [px, pz] = b.world(x, z);
  (b.lamps ??= []).push([px, y + b.base, pz, r]);
  b.stick([x, y + 0.19, z], [x, y + 0.73, z], 0.012, iron);
  b.turn(
    x,
    y - 1.4 * r,
    z,
    [
      [0.6 * r, 0],
      [r, 0.51 * r],
      [r, 2.07 * r],
      [0.61 * r, 2.56 * r]
    ],
    'fff0dc',
    'lantern',
    7
  );
  for (const t of [-1.42, 1.07])
    b.stick([x, y + t * r, z], [x, y + (t + 0.24) * r, z], r * 0.64, iron, r * 0.67, 7);
  b.stick([x, y - 1.39 * r, z], [x, y - 2.58 * r, z], r * 0.086, scarlet, r * 0.186, 4);
}

function standard(b, x, y, z, d, colour) {
  const a = [x, y + 4.91, z];
  b.stick([x, y - 0.17, z], a, 0.092, post, 0.053, 5, 'timber');
  b.stick(a, [x, y + 5.36, z], 0.111, 'ce9c51', 0.018, 5);
  b.stick([x, y + 4.78, z + 0.36 * d], [x, y + 4.78, z - 1.08 * d], 0.047, iron, 0.038);
  const p = (u, f) => [
    x + 0.76 * u + 0.19 * sin(9 * u + 2 * f) * u + 0.04,
    y + 4.7 - 2.87 * u - 0.31 * u * f,
    z - d * (f * 0.736 + 0.19) + 0.15 * u
  ];
  for (let j = 0; j < 5; j++) {
    const a = j / 5,
      c = (j + 1) / 5;
    for (const [l, r, t] of [
      [0, 0.09, iron],
      [0.09, 0.91, colour],
      [0.91, 1, iron]
    ])
      b.quad(p(a, l), p(a, r), p(c, r), p(c, l), t, 'awning');
  }
  for (const t of [0, 0.46, 0.92]) b.tri(p(1, t), p(1, t + 0.081), p(1.26, t + 0.17), scarlet);
}

function keep(b, x, y, z, d, rng) {
  // A tiled parapet steps with the ground. A low signal flag marks its end.
  for (let i = -3; i <= 3; i++) {
    const t = x + i * 2.43,
      h = y + 0.16 * i;
    b.box(t, h + 0.56, z, 2.442, 3.72, 1.97, 'ada592', 'stone', false);
    b.box(t, h + 2.47, z, 2.46, 0.138, 2.024, '373637', 'stone', false);
    b.box(t, h + 2.74, z - d * 0.72, 2.25, 0.49, 0.516, 'c5b9a4', 'stone', false);
    b.box(t, h + 3.02, z - d * 0.72, 2.34, 0.146, 0.671, '434243', 'roof', false);
    for (const k of [-0.46, 0, 0.46]) b.panel(t + k, h + 2.741, z - d * 0.987, 0.134, 0.287, iron, 'white');
  }
  standard(b, x - 2.43, y + 2.185, z, d, rng() < 0.5 ? scarlet : '375773');
}

function blades(b, x, y, z, d, h, colour, rng, reeds) {
  for (let k = 0; k < (reeds ? 3 : 1); k++) {
    const a = x + k * 0.55 - 0.54,
      g = z + d * (k % 2 ? 0.581 : 0);
    const p = reeds ? h * (1 + 0.16 * rng()) : h * 2,
      r = 0.593 + rng() * 0.563;
    const u = r * cos(k * 2.062 + z),
      v = r * sin(k * 2.062 + z);
    const c = reeds ? 'fffee5' : 'ead586';
    leaves(
      b,
      reeds ? 1 : 4,
      [a - u + 0.237, y + p, g - v],
      [a + u + 0.237, y + p, g + v],
      [a + u, y - 0.131, g + v],
      [a - u, y - 0.131, g - v],
      c
    );
    leaves(
      b,
      reeds ? 1 : 4,
      [a - v + 0.145, y + 0.92 * p, g + u],
      [a + v + 0.145, y + 0.92 * p, g - u],
      [a + v, y - 0.096, g - u],
      [a - v, y - 0.096, g + u],
      c
    );
  }
  for (let i = 0; i < (reeds ? 4 : 3); i++) {
    const u = x + rng() * 1.31,
      v = z + (rng() - 0.5) * 0.883;
    const lean = (rng() - 0.5) * 0.77,
      w = rng() * 0.81 * h + 0.41;
    const tip = [u + lean, y + w, v - 0.14 * d];
    b.tri([u - 0.026, y - 0.21, v], [u + 0.018, y - 0.14, v + 0.024], tip, colour);
    for (const side of both) {
      const root = [u + lean * 0.37, y + 0.37 * w, v - 0.04 * d];
      b.tri(
        root,
        [root[0] + 0.07, y + 0.54 * w, v + 0.058],
        [root[0] + side * 0.33, y + 0.84 * w, v + side * 0.18],
        colour
      );
    }
    if (reeds) {
      const a = tip[0],
        t = tip[1],
        g = tip[2],
        f = 0.075 + rng() * 0.191;
      const c = i % 2 ? 'e3c88f' : 'c9ad6c';
      const left = [a + 0.029, t + 0.073, g - 0.032 * d],
        right = [a + 0.071, t + 0.034, g + 0.012 * d];
      b.tri([a - 0.052, t - 0.14, g], left, right, c);
      b.tri(left, right, [a + f, t + 0.23, g - 0.17 * d], i % 2 ? 'f2e1bd' : 'e6d9a8');
      b.tri(
        [a, t - 0.061, g],
        [a + 0.031, t + 0.111, g - 0.08 * d],
        [a + f * 0.61, t + 0.278, g - 0.222 * d],
        c
      );
    }
  }
}

function rice(b, x, y, z, t, rng) {
  for (let i = -1; i < 2; i++) {
    const a = x + i * 1.57,
      w = z + sin(t + i) * 0.43;
    const h = y - 0.12 + 0.137 * rng(),
      r = 0.59 + rng() * 0.29;
    b.turn(
      a,
      h,
      w,
      [
        [r, 0],
        [r * 0.277, 1.13],
        [r * 0.551, 1.51],
        [0.11, 1.57]
      ],
      i ? 'ceac63' : 'c29b4f',
      'weave',
      7
    );
    b.stick([a, h + 1.054, w], [a, h + 1.178, w], 0.29 * r, post, 0.32 * r, 6);
    for (let j = 0; j < 3; j++) {
      const u = cos(j * 1.04) * r * 1.25,
        v = sin(j * 1.04) * r * 1.25;
      leaves(
        b,
        3,
        [a - u, h + 1.884, w - v],
        [a + u, h + 1.884, w + v],
        [a + u, h - 0.036, w + v],
        [a - u, h - 0.036, w - v],
        'fff8df'
      );
    }
    for (let k = 0; k < 4; k++) {
      const j = k * 2.3,
        v = r * sin(j),
        u = r * cos(j);
      b.tri(
        [a + v, h + 0.05, w + u],
        [a + 0.951 * v + 0.127, h - 0.039, w + u * 0.98],
        [a + 0.17 * v, h + 1.39, w + 0.17 * u],
        k % 3 ? 'b78c41' : 'e7c479'
      );
    }
  }
}

export function bamboo(b, x, y, z, d, rng, uphill = false) {
  // On the pass, the path is above the root and the canopy leans
  // uphill. Leave headroom for the walker across the whole curve.
  const h = (uphill ? 6.2 : 5.4) + 3.5 * rng(),
    x1 = x + 0.622 * (rng() - 0.5),
    z1 = z - d * (0.61 + rng() * 1.84);
  const colour = rng() < 0.56 ? '486547' : '6d7c42';
  const stem = (u) => [x + (x1 - x) * u, y + u * h, z + (z1 - z) * u];
  b.stick(stem(-0.09), stem(1), 0.117, colour, 0.042, 4, 'timber');
  for (let j = 2; j < 10; j++) {
    const u = j / 10,
      p = stem(u);
    if (j < 7) {
      const r = 0.13 - 0.074 * u;
      b.tri([p[0] - r, p[1], p[2] - r * d], [p[0] + r, p[1], p[2] - r * d], stem(u + 0.014), 'd8cba3');
    }
    if (j < (uphill ? 6 : 4)) continue;
    const sign = j % 2 ? 1 : -1,
      a = 1.01 + rng() * 0.41;
    const tail = [p[0] + sign * a, p[1] + 0.64, p[2] - a * 0.69 * d];
    b.tri([p[0], p[1] - 0.04, p[2]], p, tail, colour);
    const [tx, ty, tz] = tail,
      w = (0.63 + 0.43 * rng()) * sign;
    const ink = tint(colour, 0.75 + 0.29 * rng());
    leaves(
      b,
      j % 2 ? 0 : 5,
      [tx - 0.21 * w, ty + 0.68, tz - 1.11 * d],
      [tx + 0.5 * w, ty + 0.36, tz + 1.1 * d],
      [tx + 0.14 * w, ty - 0.98, tz + 1.1 * d],
      [tx - 0.19 * w, ty - 1.26, tz - 1.11 * d],
      ink
    );
    for (let k = 0; k < 4; k++) {
      const q = 0.42 + k * 0.176,
        side = k % 2 ? 1 : -1;
      const [l, m, n] = p.map((w, j) => w + (tail[j] - w) * q);
      b.tri(
        [l - 0.082, m, n + 0.104],
        [l + 0.084, m + 0.019, n - 0.116],
        [l + side * (0.41 + 0.43 * rng()), m - 0.24 - 0.427 * rng(), n - 0.91 * rng() * d],
        colour
      );
    }
  }
}

export function blossoms(b, x, y, z, h, rng) {
  const p = [x, y + h * 0.7, z];
  b.stick([x, y - 0.13, z], p, 0.167, '553723', 0.058, 5, 'timber');
  for (let j = 0; j < 6; j++) {
    const a = j * 2.394;
    const u = x + 1.1 * cos(a),
      v = z + 1.27 * sin(a),
      t = y + h * (0.53 + 0.48 * rng());
    b.stick(p, [u, t, v], 0.044, iron, 0.017, 3);
    const c = ['fb92ad', 'eaa3a8', 'd67086', 'dc5381', 'bd5075'][j % 5];
    b.panel(u, t, v, 2.29, 1.35, c, 'maple');
    b.quad(
      [u - 0.46, t + 0.76, v - 0.799],
      [u + 0.55, t + 0.76, v + 0.897],
      [u + 0.55, t - 0.703, v + 0.897],
      [u - 0.46, t - 0.703, v - 0.799],
      c,
      'maple'
    );
    for (let k = 0; k < 5; k++) {
      b.panel(
        u + cos(k * 2.1) * 0.95,
        t + 0.45 * sin(k * 2.1),
        v + 0.218,
        0.174,
        0.155,
        k % 2 ? 'e38ca0' : 'e87899',
        'maple'
      );
    }
  }
}

// The short tilted clusters let the green underside show through the snow.
export function snowPine(b, x, y, z, h, rng, whorls=12) {
  const lean = (rng() - 0.5) * 0.8;
  b.stick([x, y - 0.18, z], [x + lean, y + h, z], 0.184, iron, 0.039, 5, 'timber');
  for (let j = 0; j < whorls; j++) {
    const u = j / whorls,
      angle = j * 2.396 + x * 0.72;
    const r = (1 - u * 0.79) * (0.238 + rng() * 0.102) * h;
    const s = x + lean * (0.25 + u * 0.74);
    const t = y + h * (0.25 + u * 0.74);
    const a = s + r * 0.55 * sin(angle),
      v = z + r * 0.56 * cos(angle),
      f = r * 0.42 + 0.13;
    const mark = (dy, w, c) => {
      // Displace the snow both vertically and outwards. Two coplanar
      // leaf clusters otherwise flicker even when the trunk is still.
      const tip=v + dy*.139;
      leaves(
        b,
        2,
        [a - 0.5 * w, t + dy + f, tip],
        [a + 0.5 * w, t + dy + f, tip],
        [a + 0.5 * w, t + dy - f, tip],
        [a - 0.5 * w, t + dy - f, tip],
        c
      );
      leaves(
        b,
        2,
        [a - 0.17, t + dy + f * 1.1, v - w * 0.52],
        [a + 0.24, t + dy + f * 0.71, v + w * 0.52],
        [a + 0.21, t + dy - f * 0.83, v + w * 0.52],
        [a - 0.19, t + dy - f * 1.07, v - w * 0.52],
        c
      );
    };
    if (j % 2 === 0) b.stick([s, t + 0.15, z], [a, t - 0.09, v], 0.061, iron, 0.018, 3);
    mark(-0.06, r * 1.67, j % 2 ? '354841' : '283d38');
    mark(0.08 + f * 0.2, r * 1.64, tint('fbffff', 0.94 + 0.12 * rng()));
  }
}

// Road-local coordinates keep the landscape identical on both sides of a pass.
export function landscape(s, edge, sector, profile, tree) {
  const rng = random(edge.seed + sector * 571);
  const u0 = 10 + sector * 31;
  const b = s.frame(...frameFor(edge));
  const rockScene = {
    b,
    rand: rng,
    pick: (a) => a[Math.floor(rng() * a.length)],
    town: { snow: profile === 7 }
  };
  const back = sector > 1;
  for (const d of both) {
    const nearTown = sector === 0 || sector === 3;
    const count =
      profile === 3
        ? 11
        : profile === 2
          ? 9
          : profile === 0
            ? 2
            : profile === 1
              ? 3
              : profile === 6
                ? 4
                : profile === 5
                  ? 2
                  : 3;
    for (let k = 0; k < count; k++) {
      const t = u0 + 1.6 + ((k + 0.2 + 0.59 * rng()) * 27.45) / count;
      const x = back ? u0 + 31 - (t - u0) : t;
      if (!nearTown && Math.abs(x - 72) < 15.5) continue;
      const low = level(edge, x),
        v = bend(edge, x);
      const at = (w) => v + d * w;
      const y = low + 0.026;
      switch (profile) {
        case 0:
          if (d === (back ? 1 : -1) && k === 1) {
            if (nearTown) keep(b, x, y + 0.54, at(9.41), d, rng);
            else standard(b, x, y, at(5.42), d, scarlet);
          } else standard(b, x, y, at(5.37 + rng()), d, k ? 'ab6031' : rng() < 0.5 ? 'a73323' : '3f606f');
          break;
        case 1: {
          const r = 2.24 + rng() * 1.81;
          const z = at(6.55 + r);
          rock(rockScene, x, y - 0.32, z, r, 5.46 + rng() * 7.71, 'peak', 5);
          if (k === 1) rock(rockScene, x + 1.431, y - 0.23, at(6.98), 1.74, 3.57, 'granite', 5);
          break;
        }
        case 2:
          blades(b, x, y, at(5.05 + rng()), d, 1.64 + rng() * 0.956, k % 2 ? 'b29248' : '917a45', rng, true);
          if (k % 3 === 0) {
            b.stick([x, y - 0.13, at(5.42)], [x, y + 0.782, at(5.42)], 0.106, post, 0.085, 5);
            b.stick([x + 1.74, y - 0.137, at(5.42)], [x + 1.74, y + 0.672, at(5.42)], 0.078, post, 0.064, 4);
            b.stick([x, y + 0.55, at(5.42)], [x + 1.74, y + 0.432, at(5.42)], 0.039, rope, 0.034, 3);
          }
          break;
        case 3:
          bamboo(b, x, y, at(5.694 + rng() * 1.6), d, rng);
          break;
        case 4: {
          const r = 2.1 + 1.68 * rng();
          rock(rockScene, x, y - 0.24, at(r + 5.68), r, 2.17 + 3.6 * rng(), 'iron', 7);
          if (k === 0) {
            for (let j = 0; j < 3; j++) {
              const xx = x + j * 1.04;
              b.stick([xx, y - 0.22, at(5.411)], [xx, y + 3.743, at(5.411)], 0.055, post, 0.034, 4);
              b.stick(
                [xx - 1.04, y + 2.39, at(5.411)],
                [xx + 1.04, y + 2.39, at(5.411)],
                0.057,
                iron,
                0.048,
                4
              );
              b.panel(xx, y + 2.94, at(5.411), 0.83, 0.954, j ? '8c3025' : '364b5c', 'awning');
            }
          }
          break;
        }
        case 5:
          rice(b, x, y, at(6.18), k, rng);
          for (let j = -1; j <= 1; j++) blades(b, x + j * 0.817, y, at(4.86), d, 0.58, 'ce942d', rng, false);
          if (!k) {
            const z = at(6.783);
            b.stick([x + 3, y - 0.17, z], [x + 3, y + 2.746, z], 0.061, post, 0.041);
            b.stick([x + 1.732, y + 1.811, z], [x + 4.27, y + 1.939, z], 0.053, post, 0.046);
            b.turn(
              x + 3,
              y + 1.081,
              z,
              [
                [0.464, 0],
                [0.245, 0.81],
                [0.143, 0.93]
              ],
              '516872',
              'paper',
              6
            );
            b.turn(
              x + 3,
              y + 2.02,
              z,
              [
                [0.19, 0],
                [0.221, 0.273],
                [0.168, 0.4]
              ],
              'dfb168',
              'weave',
              6
            );
            b.turn(
              x + 3,
              y + 2.392,
              z,
              [
                [0.562, 0],
                [0.001, 0.344]
              ],
              'b78950',
              'weave',
              7
            );
            for (const q of both)
              b.stick(
                [x + 3, y + 1.817, z],
                [x + 3 + q * 0.91, y + 1.862 + q * 0.072, z],
                0.13,
                '536e7e',
                0.232,
                5,
                'paper'
              );
          }
          break;
        case 6:
          blossoms(b, x, y, at(6.18 + rng()), 1.58 + rng() * 1.72, rng);
          break;
        case 7:
          snowPine(b, x, y, at(6.36 + rng()), 4.03 + 4.3 * rng(), rng);
          break;
      }
    }
    // A second run of foliage breaks the pine rhythm behind the principal trees.
    if (profile === 1 || profile === 6 || profile === 7) {
      const x = u0 + (nearTown ? 15 : back ? 18 : 9) + rng() * 3.17,
        g = level(edge, x),
        z = bend(edge, x) + d * 10;
      if (profile === 6) rock(rockScene, x, g - 0.831, z, 3.4, 7.582, 'granite', 5);
      else tree(b, x, g + 0.44, z, 6.32 + rng() * 3.162, profile === 7 ? 'a0aaa6' : '3b534d', rng);
    }
  }
}

export function passers(s) {
  const { town } = s;
  const id = town.stop.id;
  const profile = town.stop.province;
  const [art, name] = quotes[profile];
  const byRoad = (town.wayfarers = []);
  for (const e of town.exits) {
    if (e.water) continue;
    const sign = e.reverse ? -1 : 1;

    const spot = (d, v = 0) => {
      const u = e.reverse ? length - d : d;
      return world(e, u, bend(e, u) + v * sign);
    };
    const rank = byRoad.length;
    const side = sign * (e.index % 2 ? 1 : -1);
    const home = spot(29.14, (forked(e)?.84:1.25) * side),
      end = spot(37.171, (forked(e)?.91:1.213) * side);
    const look = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
    const here = spot(29.43),
      there = spot(36.35);
    const angle = look(home, spot(24.674));
    const a = {
      ...home,
      kind: 'wayfarer',
      art,
      road: e.index,
      from: id,
      to: e.to,
      heading: angle,
      variant: (e.index + profile) % 6,
      name: ([4, 6, 7].includes(profile) ? '' : name + ' ') + names[profile][rank],
      beat: { ...end, heading: look(end, there) },
      home
    };
    const sight = spot(25.624, -0.48 * side);
    const arrival = lookout(sight.x, sight.z, home.x, home.z, -0.071);
    byRoad.push(a);
    town.actors.push(a);
    // A stationary view on the trail, never a moving destination on the village plan.
    if (!rank) town.pass = { arrival, name: countyRoads[profile], x: here.x, z: here.z };
    drawActor(s, a);
  }
}

export function wayStory(actor) {
  const from = byId.get(actor.from),
    to = byId.get(actor.to);
  const [, , title, greeting, detail] = quotes[from.province];
  const now = actor.road % 3;
  const reply = [
    '오는 길에 ' + to.name + ' 장터에 들렀습니다. 짐 맨 위에 ' + to.item + ' 한 꾸러미가 실려 있지요.',
    to.name + '에서 ' + to.landmark + ' 이야기를 들었습니다. 길이 멀어도 한번 찾아가 볼 만해요.',
    from.name +
      '에서 짐을 단단히 묶고 나왔지요. 저 고개 너머 ' +
      to.name +
      ' 장터에서 ' +
      to.item +
      ' 값을 물어보려 합니다.'
  ][now];
  const edge=roads[actor.road];
  if(edge&&forked(edge)) {
    const line={
      falls:'건너편에서 우레 같은 소리가 들려도 놀라지 마세요. 저 폭포가 아주 장사랍니다.',
      pine:'솔잎 냄새가 짙어지거든 정자에서 차 한 잔 하며 바람 소리도 듣고 가시지요.',
      snow:'눈길은 발소리가 퍽 고소하지요. 한 걸음씩 쌀 튀밥을 밟는 것 같소.',
      coast:'올라서면 돛단배가 손톱만 해져요. 나도 저만큼 작게 보일까요?',
      bamboo:'비가 오려나 했더니 대숲을 지나는 바람이었어요.',
      crag:'저도 저 돌탑에 납작한 돌 하나를 더했지요. 오늘 길도 평안하시길.',
      blossom:'길 가다 꽃잎이 하도 내려서 갓 위에 한 됫박은 담아 가요.'
    }[edge.kind];
    return [ridgeName(edge),line,detail,reply];
  }
  return [title, greeting, detail, reply];
}
