import { InkBatch, cos, sin, PI } from '../geometry.js';
import { oval } from '../leisure/living.js';
import { clearAt, lookout } from '../world/workshop.js';
import { clearSegment } from '../routes.js';
import { moonwalk } from './tales.js';
import { courtyards, exchange } from './courtyard.js';
import { directionAt } from '../audio.js';
import { wayStory } from '../world/waysides.js';
import { ensemble } from './ensemble.js';

const daily = {
  stall: [
    '좌판 여는 모녀',
    '새벽 · 광주리와 보자기',
    '순이',
    '어머니',
    '엄마, 첫 손님은 누구일까?',
    '벌써 왔구나. 네가 첫 손님이지.',
    '한 개만 먼저 맛보면 안 돼요?',
    '저기 깨진 건 우리 둘이 먹자.'
  ],
  rinse: [
    '빨래 널기',
    '한낮 · 방망이 소리',
    '복례',
    '옥분',
    '오늘은 볕이 빨래를 다 하네.',
    '바람도 한몫 보태는데요.',
    '저쪽 끝을 좀 잡아 주겠니?',
    '어머, 저 소매에 나비가 앉았어요.'
  ],
  game: [
    '아이들의 팽이',
    '노을 · 아버지와 한 판',
    '돌이',
    '아버지',
    '아버지, 제 팽이가 더 오래 돌죠?',
    '이 녀석, 발밑에서 해가 지겠다.',
    '그럼 지는 사람이 물 길어 오기예요!',
    '이럴 줄 알았으면 큰 팽이를 깎을걸.'
  ],
  lamp: [
    '등불 아래 바느질',
    '달밤 · 작은 반짇고리',
    '할미',
    '손녀',
    '바늘귀 좀 찾아다오.',
    '달이 올 때까지 잠깐 기다려요.',
    '다시 해 보자. 네 소매가 다 됐단다.',
    '내일 아침에 입고 나가도 돼요?'
  ]
};
export const villageHours = ['dawn', 'day', 'dusk', 'night'];
const names = Object.keys(daily);
export function streetLife(town) {
  if (town.yards !== undefined) return;
  town.yards = [];
  const stop = town.stop;
  if (
    stop.epoch &&
    (stop.year < 1392 ||
      stop.year >= 1910 ||
      (stop.year >= 1592 && stop.year < 1610) ||
      (stop.key === 'busan' && stop.year === 1591) ||
      [1627, 1636, 1637].includes(stop.year) ||
      (stop.year === 1795 && stop.key === 'seoul'))
  )
    return;
  const home = stop.id === 'hanyang';
  // Prefer a threshold or water's edge. Never put a washboard on a bridge.
  const N = home
    ? [
        [2.6, -6],
        [-6.2, -29.3],
        [-2.05, 12],
        [3.7, -46]
      ]
    : [
        [2.4, 6],
        [-3, -5],
        [-2.4, 15],
        [2.2, 21]
      ];
  const candidates = [...N];
  for (const z of [11, 16, 2, 19, 6, -3, -9, 22, 25])
    for (const x of [2.5, -2.5, 0, 5, -5]) candidates.push([x, z]);
  names.forEach((key, j) => {
    for (const [x, z] of [N[j], ...candidates]) {
      if (!clearAt(town, x, z, 1.42) || Math.abs(town.elevation({ x, z })) > 0.02) continue;
      if (town.yards.some((a) => Math.hypot(a.x - x, a.z - z) < 3.3)) continue;
      const plaza = town.fair?.site;
      if (plaza && Math.hypot(x - plaza.x, z - plaza.z) < 3.3) continue;
      for (const d of [1, -1]) {
        const point = lookout(x, z + d * 4.12, x, z, -0.151);
        if (!clearSegment({ x, z }, point, town.blocks, 0.39)) continue;
        const words = [...daily[key]];
        if (!j && stop.item) words[1] = '새벽 · ' + stop.item + ' 장사';
        town.yards.push({ key, x, z, d, point, words, hour: villageHours[j] });
        return;
      }
    }
  });
  town.streetScenes = [...town.yards, ...courtyards(town)];
  for (const site of town.streetScenes) {
    if (site.action) {
      site.kind = 'exchange';
      site.name = site.words[0];
    }
  }
}

function play(scene, town, site) {
  const { x, z, d, key } = site;
  const team = ensemble(scene, town);
  const base = d === 1 ? 0 : PI;
  const actor = (art, u, v, yaw, job, s = 1, variant = 1) =>
    team.person(art, x + d * u, z + d * v, base + yaw, job, variant, s, s < 0.85 ? 4 : 3);
  const put = (b, u = 0, v = 0, h = 0) => {
    const mesh = team.object(b, x + d * u, z + d * v, h);
    mesh.rotation.y = base;
    return mesh;
  };
  const b = new InkBatch();
  let first, second, mobile, cloth;
  const shade = team.shade(x, z, 3.2, 2);
  const p = town.stop.province ?? 0;
  const hue = ['bc713c', '827e52', 'cda259', 'c8613f', '687d77', 'a47f55', '77866c', '886451'][p];
  if (key === 'stall') {
    first = actor(3, -0.95, 0.16, 1.73, 'child', 0.703);
    second = actor(0, 0.45, -0.5, -0.86, 'sort');
    for (const dx of [-0.52, 0.52])
      for (const dz of [-0.23, 0.23]) b.box(dx, 0.3, dz + 0.35, 0.075, 0.55, 0.08, '78513d', 'timber');
    b.box(0, 0.584, 0.35, 1.42, 0.067, 0.76, '856b4d', 'boards');
    b.box(0, 0.63, 0.4, 1.29, 0.033, 0.785, '956648', 'weave');
    for (const q of [-1, 1]) {
      b.turn(
        q * 0.337,
        0.643,
        0.37,
        [
          [0.177, 0],
          [0.242, 0.135],
          [0.254, 0.165],
          [0.232, 0.167],
          [0.164, 0.06]
        ],
        'cca474',
        'weave',
        10
      );
      for (let j = 0; j < 8; j++)
        oval(
          b,
          q * 0.337 + cos(j * 0.91) * 0.135,
          0.786 + j * 0.008,
          0.37 + sin(j * 0.91) * 0.121,
          0.068,
          0.071,
          0.069,
          hue,
          5
        );
    }
    const load = new InkBatch();
    load.box(0, 0, 0, 0.374, 0.072, 0.253, 'd8b38a', 'weave');
    load.box(0, 0.034, 0, 0.07, 0.019, 0.26, '733633');
    mobile = put(load);
  } else if (key === 'rinse') {
    first = actor(6, -0.58, 0.1, 0.59, 'rinse', 0.96);
    second = actor(15, 0.79, 0.09, -0.92, 'sort', 1, 2);
    for (const q of [-1, 1]) b.stick([q * 1.29, 0, -0.78], [q * 1.29, 2.1, -0.78], 0.038, '735033', 0.024);
    b.stick([-1.29, 1.82, -0.78], [1.29, 1.82, -0.78], 0.014, '765432');
    const linen = new InkBatch();
    for (let i = 0; i < 4; i++) {
      const l = -1.19 + i * 0.609;
      const c = ['f6e8d4', '839b9e', 'a25137', 'e6dbb1'][i];
      for (let a = 0; a < 5; a++) {
        const u = l + a * 0.101,
          h = 0.61 + (i % 3) * 0.179;
        linen.quad(
          [u, 0, 0],
          [u + 0.102, 0, 0],
          [u + 0.102, -h, 0.04 * sin(a + 1)],
          [u, -h, 0.04 * sin(a)],
          c,
          'weave'
        );
      }
      linen.box(l + 0.055, 0.011, 0, 0.032, 0.082, 0.073, '8c704d');
    }
    cloth = put(linen, 0, -0.78, 1.829);
    b.turn(
      0,
      0,
      0.52,
      [
        [0.34, 0],
        [0.412, 0.561],
        [0.41, 0.609],
        [0.36, 0.61],
        [0.293, 0.24]
      ],
      'ad8057',
      'boards',
      14
    );
    b.turn(
      0,
      0.532,
      0.52,
      [
        [0.352, 0],
        [0.352, 0.012],
        [0, 0.012]
      ],
      '779ea3',
      'paper',
      14
    );
    b.box(-0.28, 0.631, 0.54, 0.38, 0.096, 0.33, 'ddd6cb', 'weave');
    for (let j = 0; j < 6; j++)
      oval(b, 0.12 * sin(j * 4), 0.56, 0.52 + 0.21 * cos(j * 1.7), 0.052, 0.022, 0.043, 'd6e3d7', 5);
  } else if (key === 'game') {
    first = actor(11, -0.89, 0, 1.61, 'whip', 0.68);
    second = actor(11, 1, -0.19, -1.26, 'parent', 1, 2);
    actor(0, 0.42, -1.03, -0.16, 'child', 0.58, 2);
    const top = new InkBatch();
    top.turn(
      0,
      0,
      0,
      [
        [0.014, 0],
        [0.123, 0.105],
        [0.122, 0.199],
        [0.085, 0.219],
        [0, 0.22]
      ],
      'b96a32',
      'timber',
      9
    );
    top.turn(
      0,
      0.152,
      0,
      [
        [0.124, 0],
        [0.124, 0.042]
      ],
      '983726',
      'paper',
      9
    );
    top.box(0, 0.228, 0, 0.208, 0.014, 0.047, 'f6d786');
    mobile = put(top);
    for (let j = 0; j < 25; j++)
      b.flat(0.65 * sin(j * 0.26), 0.013, 0.17 + 0.465 * cos(j * 0.26), 0.055, 0.039, 'ab936b');
  } else {
    first = actor(15, -0.77, -0.12, 1.08, 'sew');
    second = actor(3, 0.65, -0.06, -1.19, 'child', 0.679);
    b.box(0, 0.61, 0.38, 0.79, 0.075, 0.541, '8a5438', 'boards');
    for (const q of [-1, 1]) b.box(q * 0.31, 0.304, 0.39, 0.053, 0.59, 0.45, '78503c', 'timber');
    b.turn(
      0,
      0.646,
      0.39,
      [
        [0.137, 0],
        [0.06, 0.181],
        [0.109, 0.222],
        [0.1, 0.307],
        [0.03, 0.32]
      ],
      '99652d',
      'paper',
      10
    );
    const light = new InkBatch();
    oval(light, 0, 0.05, 0, 0.047, 0.101, 0.045, 'ffe790', 6);
    mobile = put(light, 0, 0.39, 0.985);
    b.box(-0.22, 0.671, 0.35, 0.225, 0.065, 0.345, 'ccaaa0', 'weave');
  }
  if (b.count) put(b);
  team.animate = (player, state, t) => {
    const phase = t % 28,
      k = Math.floor(phase / 4);
    const delay = phase % 4;
    first.voice = k % 2 === 0 && k < 4 ? delay : 0;
    second.voice = k % 2 && k < 4 ? delay : 0;
    if (key === 'game') {
      const a = t * 1.27;
      mobile.position.set(x + 0.287 * cos(a), 0.01, z + d * 0.18 + 0.213 * sin(a));
      mobile.rotation.y = t * 15;
      mobile.rotation.x = sin(t * 5) * 0.1;
      const u = -0.87 + 0.063 * sin(t * 2);
      team.walk(
        first,
        x + d * u,
        z + d * 0.47 * sin(a),
        base + 1.61 + 0.21 * sin(a),
        sin(a) * 4,
        0.48 * Math.abs(cos(a))
      );
    } else if (key === 'stall') {
      const wave = sin(t * 1.4);
      mobile.position.set(x + 0.186 * d, 0.993 + 0.072 * wave, z + d * (-0.18 + 0.114 * wave));
      mobile.rotation.y = base - 0.58;
    } else if (cloth) cloth.rotation.x = 0.153 + 0.14 * sin(t * 2.17);
    else if (mobile) mobile.scale.y = 0.81 + 0.16 * sin(t * 7.37);
    shade.visible = true;
    team.update(player, state);
  };
  return team;
}
export function visitLife(yard, state) {
  const h = state.night > 0.56 ? 3 : state.dusk > 0.65 ? 2 : state.dawn > 0.4 ? 0 : 1;
  return yard.hour === villageHours[h];
}
function streetWords(town, p, state) {
  const t = state.peopleTime ?? 0;
  if (town.inn?.guests) {
    const i = Math.floor(t / 4) % 6;
    if (i > 1) return null;
    const a = town.inn.guests[i];
    if (a && (p.x - a.x) ** 2 + (p.z - a.z) ** 2 < 20) return [a.name, a.line];
  }
  if (town.history || !state.living || t % 17 > 4.1) return null;
  const near = (a) => a && (a.x - p.x) ** 2 + (a.z - p.z) ** 2 < 14.44;
  const vendor = town.stall;
  if (state.rain > 0.52 || state.night > 0.55) {
    for (const f of town.figures) {
      if (f.detour && !f.detour.returning && near(f.actor)) {
        return [
          f.actor.name,
          state.rain > 0.52 ? '처마 안쪽으로 조금 더 들어오세요.' : '달이 떴네요. 대문에 등을 걸어야겠어요.'
        ];
      }
    }
  } else if (near(vendor) && town.stop.item) {
    return [vendor.name, '오늘은 ' + town.stop.item + ' 구경하고 가세요.'];
  }
  const walker = town.wayfarers?.find(near);
  if (walker) return [walker.name, wayStory(walker)[1]];
  for (const f of town.figures) {
    if (f.nod > 0.27 && near(f.actor)) return [f.actor.name, '어디 다녀오시는 길이세요?'];
  }
  return null;
}
export function everyday(scene, town, player, state, audio) {
  const list = town.streetScenes;
  if (!list?.length) return streetWords(town, player, state);
  const now = state.peopleTime ?? 0;
  const requested = list.find(
    (s) =>
      s.selected > now &&
      Math.hypot(player.x - s.x, player.z - s.z) < 11 &&
      (!state.hour || state.hour === s.hour)
  );
  if (!requested) for (const s of list) if (s.selected > now) s.selected = 0;
  let site = requested,
    distance = Infinity;
  if (!site) {
    for (const s of list) {
      if (!visitLife(s, state)) continue;
      const d = Math.hypot(player.x - s.x, player.z - s.z) - (s.cast ? 1.2 : 0);
      if (d < distance) {
        site = s;
        distance = d;
      }
    }
  }
  const dist = site ? Math.hypot(player.x - site.x, player.z - site.z) : 100;
  const fable = town.nightWalk;
  const byStory =
    fable && state.night >= 0.54 && !requested && Math.hypot(player.x - fable.x, player.z - fable.z) < 7;
  const active = !byStory && site && dist < (site.cast ? 16 : 13) && state.rain < 0.62;
  for (const s of list) {
    if (s.cast && (!active || s !== site)) {
      s.cast.dispose();
      s.cast = null;
      s.helped = null;
      s.lastHit = null;
    }
  }
  town.tableLamp =
    active && site.key === 'lamp' && dist < 8
      ? (site.light ??= [site.x, 1.066, site.z + site.d * 0.39, 0.239])
      : null;
  town.exchange = active && site.action ? site : null;
  if (town.nightWalk) {
    const words = moonwalk(scene, town, player, state, audio, !!requested);
    if (town.nightWalk.cast && town.exchange === town.nightWalk) return words;
  }
  if (!active) return streetWords(town, player, state);
  if (!site.cast) site.start = now;
  const t = now - site.start;
  site.cast ??= site.action ? exchange(scene, town, site) : play(scene, town, site);
  site.cast.animate(player, state, t);
  if (site.key === 'smith' && dist < 10 && audio) {
    const hit = Math.floor(t * 0.72);
    if (hit > 0 && site.lastHit != null && hit !== site.lastHit && state.living)
      audio.effect('mallet', 0.54 * (1 - dist / 11), directionAt(player, site.x, site.z));
    site.lastHit = hit;
  }
  const looking = (site.x - player.x) * sin(player.yaw) - (site.z - player.z) * cos(player.yaw) > dist * 0.54;
  if (dist > 5.68 || !looking) return streetWords(town, player, state);
  if (site.answer && site.helped != null && now - site.helped < 4.3)
    return [site.words[site.key === 'lesson' ? 3 : 2], site.answer];
  const k = Math.floor((t % 28) / 4);
  return k > 3 ? null : [site.words[2 + (k % 2)], site.words[4 + k]];
}

export function calls(node) {
  let last = '';
  return (words) => {
    const text = words?.join('　') || '';
    if (text === last) return;
    last = text;
    node.hidden = !text;
    node.firstElementChild.textContent = words?.[0] || '';
    node.lastElementChild.textContent = words?.[1] || '';
  };
}
