import { PI, TAU, sin, cos, tint } from '../geometry.js';
import { rock, lotus, plant } from './terrain.js';
import { paintedHall } from './palace.js';
import { lantern } from '../architecture.js';
import { plaque } from './lettering.js';
import { lookout } from './workshop.js';
import { lampPost, skiff } from '../river.js';
import { sailboat } from './trades.js';

const both = [-1, 1];
const cedar = '7a4634',
  wood = '976846',
  dark = '46392f',
  lacquer = 'a04431',
  teal = '4d7164',
  slate = '867e70',
  stone = 'd5c9ad';

// metres in the landscape, not measured plans. The remote galleries face
// the viewer across a reach of water. A side path makes the view reversible.
const houses = {
  gangneung: [
    '경포대',
    '鏡浦臺',
    4.12,
    -23.47,
    11.79,
    8.43,
    3.09,
    5,
    5,
    3.43,
    2.93,
    '정면과 옆면이 다섯 칸씩인 누각이다. 경포호가 내려다보이는 언덕 위에 서 있고 마루의 높이가 서로 다르다. 달이 뜨면 하늘과 호수와 바다, 술잔과 임의 눈에까지 다섯 달이 뜬다는 이야기가 전한다.'
  ],
  samcheok: [
    '죽서루',
    '竹西樓',
    -4.28,
    -23.73,
    14.47,
    5.42,
    6.86,
    7,
    3,
    3.26,
    2.107,
    '절벽을 깎아 같은 높이로 만들지 않고 들쭉날쭉한 바위에 맞춰 기둥을 세웠다. 오십천 너머에서 마루 아래를 보자. 받침기둥의 키가 제각각이다. 마루 위에서는 기둥 사이로 강이 한 폭씩 잘려 보인다.'
  ],
  pyeongyang: [
    '부벽루',
    '浮碧樓',
    4.66,
    -22.37,
    12.53,
    5.93,
    4.63,
    5,
    3,
    3.136,
    2.44,
    '대동강가 청류벽 위에 세운 누각이다. 물빛이 짙어지는 날이면 누각이 푸른 강 위에 떠 보인다고 했다. 고려의 이색은 부벽루에서 지난 왕조의 흔적과 여전한 강물을 함께 시에 담았다.'
  ],
  anju: [
    '백상루',
    '百祥樓',
    3.83,
    -24.05,
    15.68,
    6.42,
    3.79,
    7,
    3,
    2.83,
    2.21,
    '청천강을 건너는 길을 내려다보는 안주성의 누각이다. 예부터 관서의 명승으로 꼽혔다. 누각에서 먼 산과 모래톱, 성 아래로 닿는 나룻배까지 시선을 옮겨 보자. 이곳에는 당시의 경치를 상상해 곁채를 붙였다.'
  ],
  namwon: [
    '광한루',
    '廣寒樓',
    -1.32,
    -23.92,
    12.49,
    5.41,
    2.35,
    5,
    3,
    3.29,
    2.217,
    '광한루는 달 속에 있다는 궁전을 떠올리며 붙인 이름이다. 앞쪽 연못의 네 홍예를 건너는 길은 오작교라 한다. 마루에 올라 기둥 사이로 다리와 연못을 보며 춘향과 몽룡이 만난 이야기를 떠올려 보자.'
  ],
  haeju: [
    '부용당',
    '芙蓉堂',
    -7.45,
    -20.55,
    9.23,
    5.48,
    1.74,
    5,
    3,
    2.93,
    1.949,
    '해주의 옛 관아에는 연못과 누정이 있었다. 연꽃을 가리키는 부용에서 당호를 빌렸다. 이곳에서는 연못을 향해 내민 마루에서 넓은 잎과 수면의 빛을 보도록 풍경을 꾸몄다.'
  ]
};

export const hasGallery = (id) => Object.hasOwn(houses, id);
export const galleryNotes = Object.fromEntries(
  Object.entries(houses).map(([id, [name, , , , , , , , , , , note]]) => ['view-' + id, [name, note]])
);
export const moonBridge = { kind: 'ojak', half: 1.61, rise: 0.573, span: 5.45 };
const clamp = (n) => Math.max(0, Math.min(1, n));

export function galleryPlan(id) {
  const row = houses[id];
  if (!row) return;
  const [name, sign, x, z, w, d, h, bays, side, posts, rise] = row;
  const cliff = id === 'samcheok',
    lot = id === 'haeju',
    garden = id === 'namwon',
    remote = !lot && !garden;
  const q = cliff || lot ? -1 : 1;
  const half = w * 0.5 + 0.42,
    edge = x + q * half;
  const steep = cliff || id === 'pyeongyang';
  const path = edge + q * (garden ? 3.3 : lot ? 2.68 : 3.812);
  const step0 = remote ? -8.81 : lot ? -25.13 : -19.061;
  const step1 = lot ? z - 1.42 : z + 1.43;
  return {
    id,
    name,
    sign,
    x,
    z,
    w,
    d,
    h,
    bays,
    side,
    posts,
    rise,
    cliff,
    garden,
    lot,
    remote,
    steep,
    q,
    half,
    edge,
    path,
    step0,
    step1
  };
}

export function gallerySurface(town) {
  const p = town.galleryPlan;
  if (!p) return;
  const { name, x, z, h, d, half, q, edge, path, step0, step1, remote, lot } = p;
  const mark = town.area,
    floor = town.elevation;
  town.area = (a) =>
    Math.abs(a.x - x) < half + 0.52 && Math.abs(a.z - z) < d * 0.5 + 0.45
      ? name
      : Math.abs(a.x - path) < 1.39 && Math.abs(a.z - z) < Math.abs(step0 - z) + 0.4
        ? name + ' 오름길'
        : mark(a);
  town.elevation = (a) => {
    const raised = (a) => (p.id === 'gangneung' ? 0.264 * clamp((Math.abs(a.x - x) - 3.291) / 0.69) : 0);
    if (Math.abs(a.x - x) <= half + 0.04 && Math.abs(a.z - z) < d * 0.5 + 0.41) {
      return h + raised(a);
    }
    if ((a.x - edge) * q >= -0.06 && (a.x - path) * q < 1.302 && Math.abs(a.z - z) <= 1.413)
      return h + (p.id === 'gangneung' ? 0.264 * clamp(1 - Math.abs(a.x - edge) / 1.4) : 0);
    if (
      Math.abs(a.x - path) <= 1.308 &&
      (lot ? a.z >= step0 - 0.091 && a.z < z + 1.37 : a.z <= step0 + 1.992 && a.z > z - 1.36)
    ) {
      const f = clamp((a.z - step0) / (step1 - step0));
      return h * f + (remote ? 0.024 * (1 - f) : 0);
    }
    return floor(a);
  };
}

// Split the impassable river into rectangles around the stairs and the
// floor. This is also what automatic walking and character routes see.
export function sealRiver(town, east = 26) {
  const p = town.galleryPlan;
  if (!p?.remote) {
    town.blocks.push([-26, -90, east, -7]);
    return;
  }
  const { x, z, half, d, path, edge, q } = p;
  const side = path + q * 1.29;
  const diff = edge - q * half * 2;
  const wall = (left, top, right, bottom) =>
    town.blocks.push([Math.min(left, right), top, Math.max(left, right), bottom]);
  const end = q === 1 ? east : -26,
    start = q === 1 ? -26 : east;
  wall(-26, -90, east, z - d * 0.5 - 0.373);
  wall(start, z - d * 0.5 - 0.373, diff, z + d * 0.5 + 0.373);
  wall(edge, z - d * 0.5 - 0.373, end, z - 1.326);
  wall(side, z - 1.326, end, -7);
  wall(edge, z + 1.339, path - q * 1.29, z + d * 0.5 + 0.373);
  wall(start, z + d * 0.5 + 0.373, path - q * 1.29, -7);
}

// Rock faces meet every column at a different height. Narrow ink fissures
// continue from the high shelves to the water line.
function cliffFace(s, p) {
  const { x, z, w, d, h, bays, cliff, steep } = p;
  const b = s.frame(x, z);
  const foot = (u, v, y, rad) => {
    const levels = [-1.263, y * 0.18, y * (0.58 + 0.179 * s.rand()), y - 0.161, y];
    const radii = [rad * 1.347, rad * 1.396, rad * 1.21, rad * 0.787, rad * 0.623];
    let prior;
    const n = 7;
    for (let j = 0; j < levels.length; j++) {
      const row = [];
      const offset = (s.rand() - 0.5) * rad * 0.454;
      for (let k = 0; k < n; k++) {
        const a = ((k + j * 0.064) * TAU) / n;
        const r = radii[j] * (0.832 + s.rand() * 0.357);
        row.push([
          u + sin(a) * r + offset,
          levels[j] + (j === 2 ? 0.5 * (s.rand() - 0.5) : 0),
          v + cos(a) * r * 0.86
        ]);
      }
      for (let k = 0; k < n; k++) {
        const t = (k + 1) % n;
        if (prior) {
          const c = tint(steep ? 'a69f8c' : 'adb08e', 0.791 + 0.141 * cos((k * TAU) / n) + 0.23 * s.rand());
          b.quad(prior[k], prior[t], row[t], row[k], c, steep ? 'paper' : 'earth');
          if (j === 2 || j === 3) {
            const a = row[k],
              g = prior[k];
            b.tri(a, g, [a[0] + 0.053, a[1] - 0.025, a[2] + 0.022], tint(c, 0.57));
            for (let m = 0; m < 3; m++) {
              const f = s.rand() * 0.91;
              const u = a.map((e, j) => e + f * (row[t][j] - e));
              const v = g.map((e, j) => e + Math.max(0, f - 0.11) * (prior[t][j] - e));
              u[2] += 0.017;
              v[2] += 0.024;
              b.tri(
                u,
                v,
                [u[0] + 0.024 + s.rand() * 0.056, u[1] - 0.12, u[2] + 0.031],
                tint(c, 0.56 + 0.3 * s.rand())
              );
            }
          }
        }
        if (j === levels.length - 1) b.tri(row[k], row[t], [u, y, v], tint('b3a991', 1.07));
      }
      prior = row;
    }
  };
  const post = (u, v, y, r) => {
    foot(u, v, y, r);
    b.turn(
      u,
      y - 0.065,
      v,
      [
        [0.246, 0],
        [0.219, 0.124],
        [0.19, 0.152],
        [0.159, h - y + 0.034]
      ],
      cliff ? '684132' : '9c5338',
      'timber',
      8
    );
    b.box(u, h - 0.235, v, 0.519, 0.257, 0.479, wood, 'timber');
  };
  for (let j = 0; j <= bays; j++) {
    const u = w * (j / bays - 0.5);
    for (const side of both) {
      const height = cliff
        ? h - (0.727 + 2.521 * (0.5 + 0.5 * sin(j * 4.772 + side * 0.78)))
        : h - (0.564 + 0.736 * (1 + sin(2.6 * j + side)) * 0.5);
      post(u, side * d * 0.481, height, 1.541);
    }
    if (!cliff || j === 3) post(u, 0, h - (cliff ? 1.614 : 0.78), 1.63);
    else foot(u, 0, h - 1.873, 1.76);
  }
  for (const i of both) {
    b.box(0, h - 0.203, i * d * 0.483, w + 0.758, 0.287, 0.336, cedar, 'timber');
    for (let j = 0; j < 4; j++) {
      const u = i * (w * 0.5 + 1.09 + s.rand() * 3.88);
      rock(s, u, -1.523, -d * 0.51 - j * 0.73, 2.468 + s.rand() * 2, 1.38 + s.rand() * (h * 0.74), 'peak', 7);
    }
  }
  if (p.id === 'anju') {
    const left = -w * 0.5 - 2.257;
    b.box(left, 0.286, -2.11, 5.226, 3.271, 5.43, 'b2ad97', 'stone', false);
    for (const q of both)
      for (const e of both)
        b.box(left + 1.687 * q, 2.746, -2.11 + 1.683 * e, 0.374, 2.218, 0.374, cedar, 'timber');
    paintedHall(s, x + left, z - 2.11, 3.94, 3.79, h - 0.101, 2.394, 2, {
      rich: false,
      open: true,
      rail: true,
      sideBays: 2,
      roofRise: 1.973
    });
  }
  s.flush();
}

function stoneColumns(s, p) {
  const { x, z, w, d, h, bays, lot } = p;
  const b = s.frame(x, z);
  for (let k = 0; k <= bays; k++) {
    for (const q of both) {
      const u = w * (k / bays - 0.5),
        v = q * d * 0.488;
      b.turn(
        u,
        -1.12,
        v,
        [
          [0.347, 0],
          [0.367, 1.18],
          [0.361, 1.33],
          [0.262, 1.47],
          [0.247, h + 0.963]
        ],
        lot ? '99816b' : 'bdb7a6',
        'stone',
        9
      );
      b.box(u, h - 0.21, v, 0.595, 0.204, 0.611, wood, 'timber');
    }
  }
  if (!lot) {
    for (const i of [-1, 1]) {
      b.box(-w * 0.5 - 2.124, h * 0.5 - 1, i * 1.541, 3.917, h + 2, 0.36, 'c6b599', 'stone');
    }
    paintedHall(s, x - w * 0.5 - 2.146, z, 3.758, 3.403, h, 2.411, 2, {
      shade: '904c2f',
      rich: false,
      sideBays: 2,
      roofRise: 2.066
    });
    s.block(0, 0, 4.65, 3.71);
  }
  s.frame(x, z);
  // Rail and pillar collisions leave the upper deck walkable.
  s.shadow(0, 0, w + 4.126, d + 3.663);
  s.flush();
}

function handrail(b, u0, z0, y0, u1, z1, y1, num, col = cedar) {
  for (let i = 0; i <= num; i++) {
    const t = i / num;
    b.box(
      u0 + (u1 - u0) * t,
      y0 + (y1 - y0) * t + 0.37,
      z0 + (z1 - z0) * t,
      0.089,
      0.775,
      0.089,
      col,
      'timber'
    );
  }
  for (const h of [0.271, 0.737]) b.stick([u0, y0 + h, z0], [u1, y1 + h, z1], 0.059, col, 0.06, 6, 'timber');
}

// The stair meets the short side of a gallery. The floor collision is
// hollow in its centre, and the same height profile drives the camera.
function ascent(s, p) {
  const { path, edge, q, h, step0, step1, z, lot, remote, cliff, id } = p;
  const b = s.frame();
  const base = lot || !remote ? 0 : -1.211;
  const n = Math.ceil(h / 0.184);
  const len = (step1 - step0) / n;
  const side = h - 0.1;
  const plank = lot || id === 'gangneung';
  if (remote) {
    b.box(path, -0.564, -7.91, 2.608, 1.173, 1.862, plank ? wood : slate, plank ? 'boards' : 'stone', false);
    for (const dir of both) {
      s.block(path + dir * 1.239, -7.957, 0.118, 1.921);
      handrail(b, path + dir * 1.239, -6.948, 0.012, path + dir * 1.239, step0, 0.026, 3);
    }
  }
  for (let j = 0; j < n; j++) {
    const y = ((j + 1) / n) * h;
    const v = step0 + len * (j + 0.5);
    const tone = tint(plank ? wood : stone, 0.86 + s.rand() * 0.19);
    b.box(
      path,
      (base + y) / 2,
      v,
      2.532,
      y - base,
      Math.abs(len) + 0.007,
      tone,
      plank ? 'boards' : 'stone',
      false
    );
    b.box(
      path,
      y - 0.02,
      v,
      2.567,
      0.04,
      Math.abs(len) + 0.018,
      plank ? 'aa794f' : 'ccbea3',
      plank ? 'boards' : 'paper',
      false
    );
  }
  const l = Math.min(edge, path + q * 1.258),
    r = Math.max(edge, path + q * 1.258);
  b.box(
    (l + r) / 2,
    (h + base) / 2,
    z,
    r - l + 0.081,
    h - base,
    2.864,
    plank ? wood : 'a6a290',
    plank ? 'boards' : 'stone',
    false
  );
  for (const dir of both) {
    const u = path + dir * 1.233;
    handrail(b, u, step0, 0, u, step1, h, Math.ceil(n / 2), plank ? wood : cedar);
    s.block(u, (step1 + step0) * 0.5, 0.124, Math.abs(step1 - step0) + 0.119);
    if (remote) {
      const count = cliff ? 9 : 6;
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count;
        const v = step0 + (step1 - step0) * t;
        const radius = 1.34 + s.rand() * 0.597;
        rock(s, path + dir * 1.86, -1.386, v, radius, 1.17 + side * t * 0.914, 'granite', 6);
      }
    }
    const end = lot ? -dir : dir;
    const v = z + 1.351 * end;
    const right = end === (lot ? -1 : 1) ? path - q * 1.232 : path + q * 1.232;
    handrail(b, edge, v, h, right, v, h, Math.max(4, Math.round(Math.abs(right - edge) / 0.513)));
    s.block((edge + right) * 0.5, v, Math.abs(right - edge) + 0.11, 0.129);
  }
  handrail(b, path + q * 1.232, z - 1.399, h, path + q * 1.232, z + 1.399, h, 5);
  s.block(path + q * 1.232, z, 0.139, 2.835);
  if (id === 'gangneung')
    for (let j = 0; j < 3; j++) {
      const y = 0.088 * (3 - j);
      b.box(edge + q * (0.231 + j * 0.463), h + y * 0.5, z, 0.473, y, 2.633, '9c7552', 'boards');
    }
  for (const [u, v] of [
    [path + q * 1.608, step0 + 0.451],
    [path + q * 1.114, z - 1.349]
  ]) {
    if (v === step0 + 0.451) lampPost(s, u, remote ? -6.211 : v, 2.87, -q, 0.225);
    else {
      b.box(u, h + 1.281, v, 0.124, 2.571, 0.117, cedar);
      lantern(b, u - q * 0.174, h + 2.117, v, 0.197);
    }
  }
  if (remote) {
    const end = Math.min(step1, step0);
    s.town.crossings.push([path - 1.222, end, path + 1.222, -6.91]);
  }
  s.flush();
}

function upper(s, p) {
  const { id, name, sign, x, z, w, d, h, posts, bays, side, rise, half, q, lot, garden, cliff, remote } = p;
  const b = s.frame(x, z);
  const colour = cliff ? '704733' : lot ? '956047' : lacquer;
  const outer = id === 'gangneung';
  b.box(0, h - 0.151, 0, 2 * half, 0.302, d + 0.799, cedar, 'timber');
  // Broad floor boards and darker end joints, legible from the stairs.
  const n = Math.floor(d / 0.311);
  for (let k = 0; k < n; k++) {
    const v = (d + 0.68) * ((k + 0.5) / n - 0.5);
    b.box(
      0,
      h - 0.012,
      v,
      2 * half,
      0.048,
      (d + 0.68) / n - 0.011,
      s.pick(['846347', '997351', '997456', '8b6549']),
      'boards',
      false
    );
  }
  for (const a of both) {
    const v = a * (d * 0.5 + 0.323);
    handrail(b, -half, v, h, half, v, h, Math.floor(w / 0.35), colour);
    s.block(0, v, 2 * half + 0.145, 0.13);
    if (q !== a) {
      handrail(b, a * half, -d * 0.5 - 0.363, h, a * half, d * 0.5 + 0.363, h, Math.floor(d / 0.371), colour);
      s.block(a * half, 0, 0.121, d + 0.688);
    } else
      for (const e of both) {
        const span = d * 0.5 + 0.363 - 1.298;
        const ta = e * (d * 0.5 + 0.363);
        handrail(b, a * half, e * 1.298, h, a * half, ta, h, Math.floor(span / 0.358), colour);
        s.block(a * half, ta - e * span * 0.5, 0.143, span + 0.132);
      }
    if (outer) {
      for (let k = 0; k < 3; k++) {
        const l = 3.27 + k * 0.231;
        const y = 0.088 * (k + 1);
        b.box((a * (l + half)) / 2, h + y - 0.034, 0, half - l, 0.088, d + 0.518, '936844', 'boards');
      }
    }
    b.box(0, h - 0.243, v, w + 0.974, 0.123, 0.147, teal, 'timber');
    b.box(0, h - 0.122, v, w + 0.913, 0.081, 0.148, wood);
    for (let j = 0; j <= bays; j++) {
      b.box((j / bays - 0.5) * w, h - 0.371, v, 0.146, 0.34, 0.188, cedar);
    }
  }
  paintedHall(s, x, z, w, d, h + 0.012, posts, bays, {
    sign,
    sideBays: side,
    open: true,
    pass: true,
    shade: colour,
    rich: !cliff && id !== 'anju',
    roofRise: rise,
    signWidth: cliff ? 3.553 : 3.093,
    signHeight: 0.914
  });
  for (let k = 0; k <= bays; k++) {
    const u = (k / bays - 0.5) * w;
    b.box(u, h + posts - 0.227, 0, 0.237, 0.31, d + 0.464, teal, 'timber');
    b.box(u, h + posts - 0.041, 0, 0.325, 0.241, d + 1.532, colour, 'timber');
    if (k === 0 || k === bays || k === Math.floor(bays / 2)) continue;
    for (const v of both) {
      const a = u + w / (2 * bays);
      if (cliff) {
        // Painted verse boards alternate with space for the landscape.
        const edge = d * 0.5 * v - 0.23 * v;
        b.box(a, h + posts - 0.702, edge, 1.29, 0.551, 0.1, '7e4b31', 'timber');
        b.box(a, h + posts - 0.71, edge - v * 0.057, 1.193, 0.446, 0.038, 'dfc89c', 'paper');
        for (let j = 0; j < 7; j++)
          for (let g = 0; g < 3; g++) {
            const m = a - 0.484 + j * 0.155 + g * 0.011;
            b.box(
              m,
              h + posts - 0.57 - g * 0.114,
              edge - v * 0.086,
              0.03 + s.rand() * 0.048,
              0.068,
              0.013,
              dark
            );
          }
      }
      if ((k === 1 || k === bays - 2) && Math.abs(a) > 2.136)
        lantern(b, a, h + posts - 1.034, v * (d * 0.5 + 0.638), cliff ? 0.147 : 0.201);
    }
  }
  for (let j = -3; j <= 3; j++) {
    b.box(
      0,
      h + posts + 0.232 + (0.479 - 0.127 * Math.abs(j)),
      d * 0.15 * j,
      w + 0.494,
      0.219,
      0.196,
      j % 2 ? wood : teal,
      'timber'
    );
  }
  if (garden || id === 'anju') plaque(b, sign, 0, h + posts - 0.616, -d * 0.5 - 0.586, 2.72, 0.739, true);
  s.flush();
  const place = {
    name: name + ' 누마루',
    x,
    z,
    arrival: lookout(
      x + (lot ? -0.04 : 0.044),
      z + d * 0.5 - 0.814,
      x + (cliff ? 8.472 : lot ? 4.892 : garden ? -4.19 : -6.773),
      -3.644,
      cliff ? -0.435 : lot ? -0.292 : -0.258
    ),
    gallery: true
  };
  s.town.gallery = place;
  s.town.places.push(place);
  const signX = p.path - q * (remote ? 1.92 : 1.69);
  const signZ = remote ? -5.68 : p.step0 + (lot ? -0.326 : 0.071);
  const signpost = s.frame(signX, signZ, lot ? PI : 0);
  signpost.box(0, 0.594, 0, 0.142, 1.198, 0.15, cedar, 'timber');
  plaque(signpost, sign, 0, 1.13, 0.074, 1.316, 0.456);
  s.block(0, 0, 0.191, 0.183);
  s.flush();
  s.town.galleryNote = { x: signX, z: signZ, code: 'view-' + id };
  const view = lookout(
    p.path,
    remote ? -3.408 : p.step0 + (lot ? -1.642 : 1.292),
    p.path - (remote ? 0 : q * 1.709),
    p.z,
    remote ? 0.264 : lot ? 0.261 : 0.202
  );
  s.town.places.push({ name: name + ' 오름길', x: p.path, z: p.step0, arrival: view, gallery: true });
  (s.town.roofShade ??= []).push([x, z, half + 0.423, d / 2 + 1.17, 'timber']);
}

export function gallery(s) {
  const p = s.town.galleryPlan;
  if (!p) return;
  const { id, x, z, remote, q, garden, lot, cliff } = p;
  if (remote) {
    cliffFace(s, p);
    if (id === 'gangneung') {
      for (let i = -2; i <= 2; i++) {
        rock(
          s,
          x + i * 2.279,
          -1.279,
          z + 5.34,
          0.998 + s.rand() * 1.46,
          0.77 + s.rand() * 1.34,
          'granite',
          7
        );
      }
    }
    if (cliff) {
      skiff(s.frame(5.7, -14.73, 0.388));
      for (let k = 0; k < 6; k++) {
        const u = x + 7.62 + 1.027 * k;
        plant(s, u, z - 5.232 - s.rand() * 1.823, 9.57 + s.rand() * 4, 'bamboo', 0.129);
        s.frame();
        rock(s, u, -1.34, z - 4.94, 2.79, 3.64, 'peak', 7);
      }
    } else sailboat(s, -8.31, -16.21, -0.254, id === 'gangneung' ? 0.803 : 1.039);
    s.flush();
    for (let j = 0; j < 6; j++) {
      const u = x + q * (j * 2.6 - 7.04);
      const v = z - p.d * 0.5 - s.rand() * 3.12 - 1.88;
      s.frame();
      rock(s, u, -1.247, v, 4.118, s.rand() * 2.14 + p.h - 0.33, 'mound', 8);
    }
    s.flush();
    for (const dir of both) {
      const u = x + dir * (p.half + 2.033);
      plant(
        s,
        u,
        z - p.d * 0.5 - 2.69,
        p.h + s.rand() * 2.91 + 4.19,
        dir === 1 && id === 'gangneung' ? 'maple' : 'pine',
        dir * 0.161
      );
    }
    s.flush();
  } else stoneColumns(s, p);
  ascent(s, p);
  upper(s, p);
  if (garden || lot) {
    // An island and a few stones give the two ponds different edges.
    const u = lot ? 7.87 : -8.8;
    s.frame();
    for (let i = 0; i < 4; i++)
      rock(s, u - 0.847 + i * 0.681, -1.34, -12.41, 1.62, 1.69 + s.rand() * 0.491, 'granite', 7);
    s.flush();
    plant(s, u, -12.41, 5.663, lot ? 'willow' : 'pine', 0.216);
    s.flush();
    if (lot) {
      for (let j = 0; j < 2; j++) lotus(s, 9.33 + j * 3.277, -9.03, 32);
      const b = s.frame(4.661, -17.85);
      b.box(0, -0.11, 1.646, 2.564, 0.212, 3.351, '8f6d49', 'boards');
      for (const a of both) b.box(a * 1.12, -0.591, 3.049, 0.194, 1.58, 0.216, cedar, 'timber');
    } else {
      const b = s.frame(10.48, -11.81);
      b.turn(
        0,
        -1.32,
        0,
        [
          [1.942, 0],
          [2.437, 0.856],
          [1.883, 1.277],
          [1.361, 1.499]
        ],
        slate,
        'stone',
        8
      );
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6;
        b.box(sin(a), 1.18, cos(a), 0.133, 2.15, 0.133, cedar, 'timber');
      }
      b.turn(
        0,
        2.23,
        0,
        [
          [1.84, 0],
          [1.86, 0.128],
          [1.276, 0.238],
          [0.39, 0.892],
          [0.054, 1.39]
        ],
        '4c4945',
        'roof',
        6
      );
    }
    s.flush();
  }
}

// Four separate vaults below a continuous, walkable stone deck.
export function ojak(s, span) {
  const { half, span: len, rise } = span,
    b = s.b;
  const height = (v) => 0.024 + rise * (1 - (v / len) ** 2);
  const radius = 1.01;
  for (let j = 0; j < 4; j++) {
    const z = (j - 1.5) * 2.363;
    const arch = (k, q, r = radius, gap = 0) => [
      q * (half - 0.02 + gap),
      -0.918 + r * 0.981 * sin((PI * k) / 13),
      z + r * cos((PI * k) / 13)
    ];
    for (let k = 0; k < 13; k++) {
      b.quad(arch(k, 1), arch(k, -1), arch(k + 1, -1), arch(k + 1, 1), '8a806a', 'stone');
      for (const q of both) {
        const a = arch(k, q),
          c = arch(k + 1, q);
        b.quad(a, c, [c[0], height(c[2]) - 0.09, c[2]], [a[0], height(a[2]) - 0.09, a[2]], 'b5a890', 'stone');
        b.quad(
          arch(k, q, radius, 0.021),
          arch(k + 0.969, q, radius, 0.021),
          arch(k + 0.969, q, radius + 0.175, 0.021),
          arch(k, q, radius + 0.175, 0.021),
          tint('d9d0bd', 0.776 + 0.18 * cos(k * 2.13 + j)),
          'paper'
        );
      }
    }
  }
  for (let j = -2; j <= 2; j++) {
    const v = j * 2.363;
    b.box(0, (height(v) - 1.47) / 2, v, half * 2 - 0.04, height(v) + 1.26, 0.387, 'c7b89d', 'stone', false);
    if (Math.abs(j) === 2)
      b.box(0, -0.659, v + Math.sign(v) * 0.336, half * 2 - 0.04, 1.34, 0.65, 'c9b592', 'stone', false);
  }
  const m = 34;
  for (let i = 0; i < m; i++) {
    const t = (2 * len * i) / m - len,
      u = t + (2 * len) / m;
    for (const q of both) {
      const x = half * q;
      b.quad(
        [0, height(t), t],
        [x, height(t), t],
        [x, height(u), u],
        [0, height(u), u],
        tint('daceb4', 0.85 + 0.116 * s.rand()),
        'stone'
      );
      b.quad(
        [x, height(t), t],
        [x, height(u), u],
        [x, height(u) - 0.121, u],
        [x, height(t) - 0.121, t],
        'aca187',
        'stone'
      );
      if (i % 2 === 0) b.stick([0, height(t) + 0.005, t], [x, height(t) + 0.005, t], 0.009, slate, 0.011, 3);
      for (const h of [0.164, 0.576])
        b.stick([x, height(t) + h, t], [x, height(u) + h, u], 0.059, stone, 0.059, 6, 'stone');
      if (i % 3 === 0)
        b.turn(
          x,
          height(t),
          t,
          [
            [0.144, 0],
            [0.106, 0.564],
            [0.151, 0.62],
            [0.088, 0.73]
          ],
          'cfc2a4',
          'stone',
          7
        );
    }
  }
  for (const q of both) {
    s.block(q * half, 0, 0.177, len * 2);
    for (const e of both) lampPost(s, q * (half + 0.333), e * (len + 0.41), 3.035, -q, 0.215);
  }
}
