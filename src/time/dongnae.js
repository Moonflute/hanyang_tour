import { roof, crock, lantern } from '../architecture.js';
import { cos, sin, PI, tint } from '../geometry.js';
import { plaque } from '../world/lettering.js';
import { lookout } from '../world/workshop.js';
import { banner, timber, sides, wood, red } from './craft.js';
import { oval } from '../leisure/living.js';

// A fictional household. No lines are presented as eyewitness testimony.
// The five dates share a threshold, red cloth, two faces and one broken bowl.
const passages = {
  market: [
    '장날',
    '기다리는 밥상',
    '여기 붉은 천 보이시지요? 우리 어머니가 길 잃은 이들 찾아오라고 내거신 겁니다.',
    '장에 올 때마다 이 집에서 한술 뜹니다. 저 흰 사발은 이 빠진 자리가 꼭 내 엄지에 맞아요.',
    '장터와 포구를 잇는 길목에 꾸민 주막이다. 동래 읍성과 부산포는 떨어져 있었다. 여기서는 두 곳을 한 길로 줄여 놓았다.'
  ],
  warning: [
    '전운',
    '문을 닫는 장터',
    '간밤에 부산진에서 소식이 왔어요. 아이는 먼저 보냈는데 막상 보따리를 싸니 놓고 갈 것뿐이네요.',
    '성문에서 물을 날라 달랍니다. 어제 들고 온 생선은 평상이 다 비도록 그대로예요.',
    '1592년 음력 4월 14일 부산진이 함락되고 일본군이 동래로 향했다. 남은 물과 곡식을 싸는 사람들을 상상했다.'
  ],
  battle: [
    '전투와 피란',
    '붉은 천을 거두며',
    '헤어지면 붉은 천을 찾으라고 했어요. 물동이는 그만 두고 어서 뒷길로 가세요.',
    '지금은 수레가 짐입니다. 아이들 손부터 잡아 주세요. 주막집 식구들과 고개 너머에서 만나기로 했지요.',
    '음력 4월 15일 송상현을 비롯한 군민이 동래성을 지켰으나 성은 함락되었다. 성벽 위와 피란 골목은 동래성 전투 현장에서 더 가까이 볼 수 있다.'
  ],
  ash: [
    '함락 뒤',
    '발길이 끊긴 주막',
    '다들 어디로 갔을까요. 여길 찾으면 헛걸음하지 말라고 저 기둥에 천 한 자락 묶어 두었어요.',
    '그 사발 조각을 보니 주막 자리가 맞네요. 고개에 소식을 전하러 갑니다.',
    '전투 직후의 상실을 빈 평상과 부서진 그릇에 담았다. 피란을 떠난 이들의 개별 행적이나 주막의 위치를 알 수 있는 기록은 없다.'
  ],
  return: [
    '재건',
    '다시 올린 들보',
    '아이가 그 천을 보고 우리 집을 찾았답니다. 아직 지붕은 반쪽이지만 오늘부터 밥을 짓지요.',
    '돌아온 뒤로는 나무만 실어 나릅니다. 이 빠진 흰 사발 대신 오늘은 새 그릇을 받았어요.',
    '1598년 전쟁이 끝난 뒤에도 생업을 회복하는 데 오랜 시간이 걸렸다. 비어 있던 집과 장터에 손길이 돌아오는 과정을 그렸다.'
  ]
};
export const household = [
  [1591, '', '장날'],
  [1592, 'warning', '전운'],
  [1592, '', '전투와 피란'],
  [1592, 'ash', '함락 뒤'],
  [1600, '', '재건']
];
export function chapter(stop) {
  if (stop.key !== 'busan') return;
  const y = stop.year;
  return y === 1591
    ? 'market'
    : y === 1592
      ? (stop.phase ?? 'battle')
      : y >= 1599 && y <= 1604
        ? 'return'
        : undefined;
}

function bowl(b, x, h, z, broken) {
  if (!broken)
    b.turn(
      x,
      h,
      z,
      [
        [0.092, 0],
        [0.105, 0.05],
        [0.19, 0.127],
        [0.183, 0.152],
        [0.153, 0.15],
        [0.124, 0.083],
        [0, 0.062]
      ],
      'f1e6cd',
      'paper',
      10
    );
  else
    for (let i = 0; i < 9; i++) {
      const u = x + 0.3 * sin(i * 1.26),
        v = z + 0.21 * cos(i * 1.31);
      b.tri([u, 0.046, v], [u + 0.1, 0.016, v + 0.03], [u + 0.073, 0.029, v + 0.122], 'e8e0c8');
    }
}
function bundle(b, x, h, z, color) {
  oval(b, x, h + 0.23, z, 0.41, 0.26, 0.35, color);
  for (const a of sides) {
    b.stick([x, h + 0.43, z], [x + a * 0.16, h + 0.59, z + 0.066], 0.063, color, 0.101, 5, 'weave');
    b.stick([x, h + 0.48, z], [x + a * 0.34, h + 0.27, z + 0.174], 0.045, 'f2ddb0', 0.063, 5, 'weave');
  }
}
function gate(s, phase) {
  // Frame the existing waterfront. Keep the pier and the path beneath
  // the gate reachable in every phase, including the occupation.
  const b = s.frame(0, -7.49);
  const down = phase === 'ash',
    repair = phase === 'return';
  for (const d of sides) {
    const shade = d === 1 && down ? '5c4d41' : 'aba091';
    for (let i = 0; i < 8; i++) {
      const width = 2.36;
      for (let j = 0; j < 5; j++) {
        if (d > 0 && down && j < 3 && i > j + 3) continue;
        b.box(
          d * (width + j * 0.99 + 0.38 + 0.146 * (i % 2)),
          0.206 + i * 0.412,
          0.05 * sin(i * 2 + j),
          0.984,
          0.403,
          1.11,
          tint(shade, 0.85 + 0.27 * s.rand()),
          'stone'
        );
      }
    }
    s.block(4.81 * d, 0, 5.27, 1.17);
    for (let j = 0; j < 5; j++) {
      if (!(down && d > 0 && j < 3)) b.box(d * (2.89 + j * 0.95), 3.52, 0, 0.73, 0.55, 1.08, shade, 'stone');
    }
    if (!down) {
      for (const k of sides) {
        b.stick([d * 2.14, 0, k * 0.84], [d * 2.14, 5.57, k * 0.84], 0.173, red, 0.159, 8, 'timber');
        b.box(d * 2.14, 5.218, k * 0.84, 0.74, 0.26, 0.45, '316855');
      }
      s.block(d * 2.14, 0, 0.34, 1.83);
      if (!repair) banner(b, d * 3.58, 6.19, 0, d < 0 ? '264864' : '954434', d * 1.71);
    } else {
      b.stick([2.14 * d, 0, 0.84], [2.22 * d, d < 0 ? 4.51 : 1.12, 0.842], 0.186, '493833');
      for (let j = 0; j < 8; j++)
        b.box(d * (2.45 + s.rand() * 1.2), 0.136, 0.94 + s.rand() * 0.7, 0.516, 0.29, 0.32, shade, 'stone');
    }
  }
  if (!down && !repair) {
    b.box(0, 3.21, 0, 5.4, 0.31, 2.79, wood, 'boards');
    b.box(0, 3.73, 0, 5.36, 0.86, 1.87, '83412f', 'timber');
    for (let j = -4; j <= 4; j++) b.box(j * 0.55, 3.72, 0.976, 0.096, 0.84, 0.091, '548279');
    b.box(0, 5.33, 0, 5.73, 0.348, 2.39, '40574b', 'timber');
    roof(b, 7.51, 4.17, 5.61, 1.61, false, true);
    plaque(b, '東萊府', 0, 4.83, 1.183, 1.87, 0.624);
  } else if (repair) {
    for (let j = -2; j < 3; j++) b.box(j * 1.12, 4.01, 0, 0.13, 0.13, 2.81, 'b68c56');
    for (const d of sides) b.box(0, 3.87, d * 0.83, 5.59, 0.21, 0.19, 'ac7a4a', 'timber');
  }
  s.flush();
}

export function inn(s) {
  const { town } = s,
    step = chapter(town.stop);
  if (!step) return;
  const [label, title, keeper, porter, body] = passages[step];
  const lost = step === 'ash',
    warn = step === 'warning',
    hot = step === 'battle',
    repair = step === 'return';
  const b = s.frame(3.99, 1.33);
  const color = lost ? '4a382f' : repair ? 'ac7143' : wood;
  for (const d of sides) {
    for (const q of sides) {
      const x = d * 1.61,
        z = q * 1.39;
      b.stick([x, 0, z], [x, lost && d > 0 ? 0.83 : 3.16, z], 0.091, color, 0.087, 7, 'timber');
      b.turn(
        x,
        0.01,
        z,
        [
          [0.181, 0],
          [0.165, 0.23]
        ],
        '938770',
        'stone',
        6
      );
    }
    if (!lost) b.box(0, 2.91, d * 1.39, 3.91, 0.184, 0.22, color, 'timber');
    b.box(0, 0.286, d * 0.69, 2.96, 0.16, 0.168, color, 'timber');
  }
  s.block(0, 0, 3.45, 3.11);
  if (!lost) {
    for (let i = -4; i <= 4; i++) b.stick([i * 0.42, 3.53, -1.59], [i * 0.42, 3.04, 1.82], 0.07, color);
    if (!repair || warn)
      b.quad(
        [-1.99, 2.97, 1.86],
        [1.99, 2.97, 1.86],
        [1.99, 3.64, -1.78],
        [-1.99, 3.64, -1.78],
        'ae905e',
        'weave'
      );
    else
      for (let i = -3; i < 3; i++)
        b.stick([i * 0.54, 3.58, -1.67], [i * 0.54, 3.11, 0.11], 0.28, 'bf9a53', 0.2, 6, 'weave');
    plaque(b, '주막', 0, 2.621, 1.59, 1.44, 0.59);
    if (!warn && !hot) lantern(b, 1.29, 2.442, 1.57, 0.206);
    for (let j = -4; j <= 4; j++) b.box(0, 0.426, j * 0.193, 3.17, 0.13, 0.181, color, 'boards');
    for (const q of sides) b.box(0.84, 0.205, 0.62 * q, 0.14, 0.43, 0.112, color);
    if (hot || warn) {
      bundle(b, -0.21, 0.5, 0.22, 'b25837');
      bundle(b, 0.61, 0.5, 0.18, '375879');
    } else {
      crock(b, 0.9, 0.478, 0.31, 0.73, 0.305, '804526');
      for (let i = 0; i < 4; i++) bowl(b, -1.16 + 0.4 * i, 0.509, 0.652, false);
    }
  } else {
    for (let i = 0; i < 17; i++)
      b.stick(
        [i * 0.14 - 1.23, 0.07, 1.26],
        [0.37, 0.15 + s.rand() * 0.65, -0.96],
        0.094,
        color,
        0.061,
        5,
        'timber'
      );
    bowl(b, -1.05, 0, 1.14, true);
    b.stick([-1.71, 2.88, 1.39], [1.74, 0.16, 1.39], 0.137, color);
    b.box(0.27, 0.21, 1.31, 1.57, 0.33, 0.51, '493e30', 'boards');
  }
  // A red tie survives on the same post even when the roof is gone.
  const top = lost ? 1.76 : 2.7;
  for (let j = 0; j < 4; j++)
    b.turn(
      -1.61,
      top - j * 0.085,
      1.39,
      [
        [0.113, 0],
        [0.122, 0.091]
      ],
      'c4381d',
      'weave',
      7
    );
  for (const d of sides)
    for (let i = 0; i < 6; i++) {
      const edge = (j, u) => [
        -1.65 + 0.062 * j * d + u,
        top - 0.192 - j * (lost ? 0.114 : 0.209),
        1.53 + 0.13 * sin(j + d)
      ];
      b.quad(
        edge(i, 0),
        edge(i, 0.117),
        edge(i + 1, 0.117),
        edge(i + 1, 0),
        i % 2 ? 'b22319' : 'c23b23',
        'weave'
      );
    }
  if (repair) timber(s.frame(), 3.33, -1.96, 3);
  if (!hot && !lost && !warn) {
    const woodpile = s.frame(-5.51, 5.12);
    for (let j = 0; j < 6; j++)
      crock(woodpile, (j % 3) * 0.53, 0, Math.floor(j / 3) * 0.51, 0.56, 0.247, '7f4c35');
    s.block(0.53, 0.27, 1.6, 1.1);
  }
  s.flush();
  gate(s, step);
  town.inn = { step, label, title, keeper, porter, body, timeline: household };
}

export function family(s, person, point) {
  const { town } = s,
    story = town.inn;
  if (!story) return;
  const { keeper, porter, body, step, title } = story;
  const hot = step === 'battle',
    lost = step === 'ash',
    warn = step === 'warning',
    repair = step === 'return';

  const guest = person('neighbour', '주모 연이', 6, 1.63, 3.83, {
    features: 5,
    variant: 2,
    line: keeper,
    body,
    thread: 'inn',
    heading: 0,
    job: hot || warn ? 'parent' : lost ? 'sew' : 'sort',
    beat: hot
      ? { x: 1.63, z: 17.64, heading: PI }
      : lost
        ? { x: 1.63, z: 8.76 }
        : { x: 1.63, z: 0.26, heading: PI }
  });
  const friend = person('neighbour', '짐꾼 덕배', 2, -1.61, 1.68, {
    features: 10,
    variant: 3,
    line: porter,
    body,
    thread: 'inn',
    parcel: !lost,
    heading: hot ? 0 : 1.48,
    beat: { x: -1.61, z: hot ? 19.3 : warn ? -6.43 : repair ? -4.68 : 10.62 }
  });
  story.guests = [guest, friend];
  story.arrival = lookout(0.85, 6.36, 1.82, 3.48, -0.112);
  town.places.push({ name: '붉은 천 주막 · ' + title, ...story.arrival, arrival: story.arrival });
  if (warn || hot) {
    person('neighbour', '급보를 전하는 군관', 8, -0.79, -4.46, {
      features: 2,
      beat: { x: -0.79, z: 20 },
      line: '부산진에서 급보가 왔습니다. 곡식과 물을 성 안에 모아 주세요.',
      urgent: true
    });
    for (const d of sides)
      person('neighbour', '고개로 향하는 식구', d > 0 ? 0 : 11, d * 0.79, 6.39 + d, {
        features: d > 0 ? 4 : 3,
        parcel: true,
        variant: d > 0 ? 1 : 5,
        beat: { x: d * 0.79, z: 20.48 },
        line: '장에 가셨던 부모님을 기다리는 중입니다. 고갯길에서 만나기로 했어요.',
        urgent: true
      });
  }
  if (repair)
    person('neighbour', '들보를 고치는 목수', 7, 2.7, -1.04, {
      heading: PI,
      platform: 0.001,
      job: 'stone',
      line: '새 널을 잘라 옛 기둥 옆에 덧대는 중이오. 남은 나무는 이웃과 나눠 쓰지요.'
    });
  if (!lost) point('성문으로 이어진 길', 0.33, -1, 0, -7, 0.33, body);
}
