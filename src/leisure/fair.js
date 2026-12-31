import { drawActor, residents } from '../world/actors.js';
import { clearAt, lookout } from '../world/workshop.js';
import { clearSegment } from '../routes.js';
import { prop, oval } from './living.js';
import { InkBatch, sin, cos, PI } from '../geometry.js';

export const sights = {
  bridal: ['혼례 가마', '연지빛 휘장과 청사초롱', '길을 비켜 주니 가마 앞뒤로 청사초롱이 흔들린다.'],
  books: ['과거 보러 가는 길', '책 보따리 멘 유생들', '옷깃에 먼지가 가득한 유생들이 글귀를 주고받는다.'],
  rope: ['줄타기', '부채 든 어름사니', '줄을 딛고 서서 부채를 펴니 구경꾼들이 숨을 죽인다.'],
  masks: ['탈춤', '긴 소매를 휘날리며', '두 탈꾼이 긴 소매를 걷어 올리니 장단이 빨라진다.'],
  drums: ['풍물패', '북과 꽹과리', '북을 한 번 둥 치니 고샅 저편에서 꽹과리가 화답한다.'],
  fair: ['장날', '과일과 사기그릇', '오늘은 장 서는 날. 광주리에 햇과일이 소복하다.'],
  tram: ['전차 구경', '종로의 새로운 풍경', '종이 울리니 길가에 서 있던 이들이 전차를 따라 고개를 돌린다.']
};
export const moon = {
  ssireum: [
    '도깨비 씨름',
    '누가 먼저 웃을까',
    '“넘어지면 내기에서 지는 거지?” “아니, 먼저 웃는 쪽이 지는 거야!”'
  ],
  cloud: [
    '구름 탄 전우치',
    '붓끝 같은 구름',
    '“구름이 내 신발을 신었네!” 전우치가 부채 끝으로 하늘에 반원을 그린다.'
  ],
  hermit: ['산신령과 산책', '반딧불을 따라', '“가장 좋은 길은 조금 느린 길이지. 나를 따라오겠나?”']
};
const day = ['bridal', 'books', 'rope', 'masks', 'drums', 'fair'];
export function programmes(stop) {
  if ((stop.key==='busan'&&stop.year===1591) || (stop.year>=1592 && stop.year<=1609) || [1627,1636,1637].includes(stop.year) ||
      (stop.key==='seoul' && (stop.year<=1395 || stop.year===1795 || stop.year===1865 || stop.year===1866))) return [];
  if (stop.year === 1900 && stop.key === 'seoul') return ['tram', 'fair'];
  if (stop.epoch)
    return stop.year >= 1392 && stop.year < 1894 && stop.year !== 1600
      ? stop.year < 1700
        ? ['bridal', 'books', 'fair']
        : day
      : [];
  if (stop.id === 'hanyang') return day;
  return [
    ...new Set([day[stop.number % 5], day[(stop.number + 2) % 5], stop.id === 'bongsan' ? 'masks' : 'fair'])
  ];
}
function plaza(town) {
  const { stop } = town;
  const capital = stop.id === 'hanyang';
  const seeds = stop.key==='seoul'?[19,21,-4,14]:capital ? [-61, -10, 3] : [8, 14, 17, 2, -5, 22];
  const wide = stop.key === 'seoul' && stop.year === 1900;
  if (wide && town.transport?.tram) {
    const z = town.transport.z;
    for (const d of [1, -1])
      for (const x of [0, -2, 2]) {
        if (clearAt(town, x, z + 6 * d, 0.39))
          return { x, z: z + 2.25 * d, sign: d, point: lookout(x, z + 6 * d, x, z, 0.07) };
      }
  }
  for (const radius of [2.05, 1.55, 1.09])
    for (const z of seeds)
      for (const x of [0, -1, 1]) {
        if (!clearAt(town, x, z, radius) || Math.abs(town.elevation({ x, z })) > 0.04) continue;
        for (const d of [1, -1]) {
          const point = lookout(x, z + (capital ? 7.9 : 5.9) * d, x, z, -0.084);
          if (clearAt(town, x, point.z, 0.41) && clearSegment({ x, z }, point, town.blocks, 0.35)) {
            return { x, z, sign: d, point, scale: Math.min(1, radius / 1.94) };
          }
        }
      }
}
export function sedan(b,open=false) {
  const red = 'be3826',
    blue = '306576',
    gold = 'ebbd65';
  for (const i of [-1, 1]) {
    b.box(i * 0.51, 1.193, 0, 0.084, 0.098, 3.92, '663d23', 'timber');
    b.box(0, 1.36, i * 0.59, 1.12, 0.47, 0.076, red, 'boards');
    for (const j of [-1, 1]) {
      b.box(i * 0.51, 1.81, j * 0.56, 0.084, 1.35, 0.078, '772d23');
      b.box(i * 0.49, 1.91, j * 0.417, 0.07, 0.771, 0.245, blue, 'weave');
      b.box(i * 0.51, 1.64, j * 0.414, 0.085, 0.064, 0.252, gold);
      b.turn(
        i * 0.62,
        2.23,
        j * 0.638,
        [
          [0.04, 0],
          [0.077, 0.064],
          [0.016, 0.192]
        ],
        red
      );
    }
    if(open)continue;
    b.box(i * 0.5, 1.73, 0, 0.045, 1.12, 1.2, red, 'weave');
    b.panel(0, 1.929, i * 0.57, 0.964, 0.78, blue, 'screen');
    b.box(i * 0.553, 1.926, 0, 0.02, 0.614, 0.61, gold);
    b.box(i * 0.577, 1.926, 0, 0.02, 0.541, 0.54, 'e39b65', 'screen');
  }
  for (let i = 0; i < 5; i++)
    b.box(
      0,
      2.355 + i * 0.063,
      0,
      1.44 - i * 0.18,
      0.079,
      1.57 - i * 0.19,
      i === 1 ? gold : i === 0 ? red : '332e2a',
      'roof'
    );
  oval(b, 0, 2.76, 0, 0.081, 0.105, 0.081, gold);
}
function garland(b, x, z) {
  b.stick([x, 0, z], [x, 3.16, z], 0.038, '755232');
  for (let j = 0; j < 6; j++) {
    const dx = sin(j * 1.34) * 0.225;
    b.tri(
      [x, 3 - j * 0.2, z],
      [x + dx + 0.35, 2.4 - j * 0.16, z + 0.24],
      [x, 2.79 - j * 0.2, z],
      ['be4020', '408777', 'd1a43b'][j % 3]
    );
  }
}
function decorate(b, key) {
  if (key === 'rope') {
    b.stick([-1.88, 1.57, 0], [1.88, 1.57, 0], 0.028, '805637');
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) b.stick([i * 1.82, 0, j * 0.733], [i * 1.84, 1.74, 0], 0.049, '76532f');
      garland(b, i * 1.83, 0);
    }
  } else if (key === 'fair') {
    for (let i = -1; i <= 1; i++) {
      b.box(i * 0.89, 0.23, 0.17, 0.8, 0.46, 0.68, 'ad814e', 'weave');
      for (let j = 0; j < 12; j++) {
        const x = i * 0.89 + (j % 4) * 0.18 - 0.267,
          z = 0.17 + Math.floor(j / 4) * 0.18 - 0.18;
        if (i === 1)
          b.turn(
            x,
            0.46,
            z,
            [
              [0.046, 0],
              [0.089, 0.139],
              [0.071, 0.144],
              [0.042, 0.012]
            ],
            'b6c3b6'
          );
        else oval(b, x, 0.49, z, 0.088, 0.093, 0.089, i === -1 ? 'c45022' : 'd0a23f', 5);
      }
    }
    for (let i = -1; i <= 1; i += 2) b.stick([1.57 * i, 0, -0.72], [1.57 * i, 2.79, -0.72], 0.047, '4c3628');
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.676;
      b.quad(
        [x - 0.34, 2.77, -0.74],
        [x + 0.34, 2.77, -0.74],
        [x + 0.34, 2.28, 0.43],
        [x - 0.34, 2.28, 0.43],
        j % 2 ? 'd8bf98' : '993c2f',
        'weave'
      );
      b.panel(x, 2.19, 0.43, 0.675, 0.184, j % 2 ? 'd8bf98' : '993c2f', 'weave');
    }
  } else if (key === 'drums' || key === 'masks') {
    for (const i of [-1, 1]) garland(b, i * 1.73, -0.81);
  }
}
function make(painting, town, key, site) {
  const { x, z, sign: d, scale: r = 1 } = site;
  const stage = { stop: town.stop, figures: [], elevation: town.elevation };
  const pieces = [];
  const add = (art, u, v, yaw = 0, job, variant = 0, scale = 1) => {
    const actor = {
      kind: 'extra',
      art,
      x: x + d * r * u,
      z: z + d * r * v,
      heading: yaw + (d < 0 ? PI : 0),
      job,
      variant,
      scale,
      features: (stage.figures.length % 6) + 1,
      cut: key === 'tram' ? 'coat' : undefined,
      night: !!moon[key]
    };
    drawActor({ town: stage, painting, figures: stage.figures }, actor);
    const f = stage.figures.at(-1);
    pieces.push(f.mesh);
    f.mesh.userData.living = () => {};
    f.u = u;
    f.v = v;
    return f;
  };
  const extra = (b, shadow = false) => {
    const m = prop(painting, b, () => {}, shadow);
    pieces.push(m);
    m.position.set(x, town.elevation({ x, z }) + 0.011, z);
    m.rotation.y = d < 0 ? PI : 0;
    m.scale.set(r, 1, r);
    return m;
  };
  const set = new InkBatch();
  let cart, cloud;
  const line = key === 'bridal' || key === 'books';
  if (key === 'bridal') {
    for (const i of [-1, 1]) for (const j of [-1, 1]) add(11, i * 0.729, j * 1.416, 0, null, j === 1 ? 2 : 1);
    for (const j of [-1, 1]) {
      set.stick([j * 0.527, 1.236, j * 1.74], [j * 0.527, 1.985, j * 1.74], 0.017, '603519');
      for (const k of [0, 1])
        set.turn(
          j * 0.527,
          1.715 + k * 0.142,
          j * 1.74,
          [
            [0.116, 0],
            [0.116, 0.137]
          ],
          k ? '244d6c' : 'b43c2c',
          'paper',
          8
        );
    }
    sedan(set);
    cart = extra(set);
  } else if (key === 'books') {
    for (let j = 0; j < 4; j++)
      add(j % 2 ? 14 : 1, 0.48 * (j % 2 ? 1 : -1), 1.24 - 0.818 * j, 0, null, j % 3);
  } else if (key === 'rope') {
    add(3, 0, 0).actor.platform = 1.564;
    add(11, 1.38, 0.827, -2.28);
    add(6, -1.24, 0.917, 2.33);
  } else if (key === 'masks') {
    for (const j of [-1, 1])
      add(8, j * 0.831, 0, -j * 0.51, town.stop.id === 'bongsan' ? 'bongsan' : 'sandae', +(j > 0));
  } else if (key === 'drums') {
    for (let j = -1; j <= 1; j++) {
      add(j ? 11 : 7, j * 1.14, -Math.abs(j) * 0.57, -j * 0.28, 'drummer', j + 1);
      const u = j * 1.05,
        v = 0.365 - Math.abs(j) * 0.57;
      if (j === 1) oval(set, u, 1.13, v, 0.261, 0.261, 0.061, 'd9b163');
      else {
        set.stick([u, 1.08, v - 0.067], [u, 1.08, v + 0.248], 0.291, 'bb4528', 0.293, 12);
        set.stick([u, 1.08, v + 0.247], [u, 1.08, v + 0.261], 0.267, 'eedeba', 0.267, 12);
        for (let a = 0; a < 12; a++)
          set.stick(
            [u + 0.293 * cos((a * PI) / 6), 1.08 + 0.293 * sin((a * PI) / 6), v - 0.06],
            [u + 0.293 * cos((a * PI) / 6), 1.08 + 0.293 * sin((a * PI) / 6), v + 0.25],
            0.014,
            'e6b467'
          );
      }
    }
  } else if (key === 'fair') {
    add(0, -0.69, -0.448);
    add(15, 0.72, -0.411);
    add(6, 1.34, 1.38, -2.82);
  } else if (key === 'ssireum') {
    for (const i of [-1, 1]) add(i < 0 ? 16 : 23, 0.48 * i, 0, -PI * 0.5 * i, 'ssireum', +(i < 0));
    for (let j = 0; j < 28; j++) {
      const a = (j * PI) / 14,
        b = ((j + 0.82) * PI) / 14;
      set.stick(
        [1.65 * cos(a), 0.009, 1.65 * sin(a)],
        [1.65 * cos(b), 0.009, 1.65 * sin(b)],
        0.019,
        'e6c997'
      );
    }
  } else if (key === 'cloud') {
    add(18, 0, 0);
    const vapor = new InkBatch();
    for (let j = 0; j < 9; j++)
      oval(
        vapor,
        0.19 * j - 0.82,
        0.125 * sin(j * 2),
        0.12 * cos(j),
        0.39 - 0.017 * j,
        0.17,
        0.32,
        j % 2 ? 'd5ddcb' : 'a9c4c4'
      );
    cloud = extra(vapor);
  } else if (key === 'hermit') {
    add(17, 0, 0);
    for (let i = 0; i < 19; i++) {
      const x = sin(i * 9.83) * 1.7,
        z = cos(i * 7) * 1.49;
      oval(set, x, 0.29 + (1.58 * (i % 9)) / 9, z, 0.018, 0.022, 0.018, 'fff9af', 4);
    }
  } else if (key === 'tram') {
    add(11, -1.24, 0, 3);
    add(3, 0.911, 0.08, -3);
    add(1, 1.58, 0.31, -2.82, undefined, 2, 0.78);
  }
  decorate(set, key);
  const setLights = !cart && set.count ? extra(set) : null;
  const shadow = new InkBatch();
  shadow.flat(0, 0, 0, line ? 2.6 : 4.33, 0.98 + (line ? 3 : 1.26), '453126', 'shade', 0.39);
  const shade = extra(shadow, true);
  return {
    pieces,
    animate(player, state) {
      const t = state.peopleTime;
      const offset = sin(t * 0.526) * 1.54;
      const dir = cos(t * 0.526);
      const facing = (d < 0 ? PI : 0) + PI * 0.5 * (1 - Math.tanh(7 * dir));
      for (const f of stage.figures) {
        const a = f.actor;
        if (line) {
          f.yaw = facing;
          a.z = z + d * r * (f.v + offset);
          f.mesh.position.z = a.z;
          f.walk = Math.abs(dir);
          f.gait = offset * 6.36 * r * Math.tanh(dir * 14);
        } else if (key === 'rope' && a.art === 3) {
          f.yaw = facing + PI * 0.5;
          a.x = x + d * r * offset * 0.81;
          f.mesh.position.x = a.x;
          f.walk = Math.abs(dir) * 0.76;
          f.gait = offset * 5 * r;
          f.mesh.rotation.z = sin(t * 2.1) * 0.091;
        } else if (key === 'hermit' && state.pathGuide) {
          const guide = state.pathGuide;
          a.x = f.mesh.position.x = guide.x;
          a.z = f.mesh.position.z = guide.z;
          f.yaw = guide.heading;
          f.gait = t * 9.27;
          f.walk = Math.abs(guide.z - z) < 0.031 ? 0 : 0.88;
          shade.position.set(a.x, stage.elevation(a) + 0.025, a.z);
          setLights.position.copy(shade.position);
        } else if (key === 'ssireum') {
          const wave = sin(1.14 * t) * 1.14,
            side = f.u < 0 ? -1 : 1;
          const slip = Math.pow(Math.max(0, sin(t * 1.14) * side), 8);
          f.yaw = wave - side * PI * 0.5;
          a.x = x + side * cos(wave) * 0.458;
          a.z = z - side * sin(wave) * 0.458;
          f.mesh.position.set(a.x, 0, a.z);
          f.mesh.rotation.x = 0.095 - slip * 0.42;
          f.mesh.rotation.z = side * 0.17 * sin(t * 2.28);
          a.platform = 0.089 * slip;
        } else if (key === 'cloud') {
          a.platform = 1.56 + 0.51 * sin(0.94 * t);
          a.x = x + 2.04 * sin(t * 0.63);
          f.mesh.position.x = a.x;
          f.yaw = 0.63 * cos(t * 0.63);
          cloud.position.set(a.x, a.platform - 0.068, z);
          shade.position.x = a.x;
        } else if (key === 'tram') {
          f.yaw = Math.atan2((town.transport?.car.position.x ?? x) - a.x, town.transport.z - a.z);
        }
      }
      if (cart) cart.position.z = z + d * r * offset;
      if (line) shade.position.z = z + d * r * offset;
      residents(stage, player, state, 0, true);
      for (const { mesh } of stage.figures)
        mesh.visible = (mesh.position.x - player.x) ** 2 + (mesh.position.z - player.z) ** 2 > 0.128;
    }
  };
}

// Keep at most one tableau. No actors, textures or poses are allocated in
// distant streets. Unmount between renders, never during scene traversal.
function release(painting, fair) {
  if (!fair.play) return;
  for (const m of fair.play.pieces) {
    painting.scene.remove(m);
    if (m.userData.baseMesh && m.geometry !== m.userData.baseMesh) m.userData.baseMesh.dispose();
    m.geometry.dispose();
  }
  fair.play = null;
}
function stopNight(stop) {
  return stop.epoch ? [] : Object.keys(moon);
}
export function arrange(town) {
  if (town.fair !== undefined) return;
  const keys = programmes(town.stop);
  const site = keys.length && plaza(town);
  town.fair = site ? { site, keys, night: stopNight(town.stop) } : null;
}
export function present(painting, town, player, state) {
  const fair = town.fair;
  if (!fair) return;
  const { site, keys } = fair;
  const near = (site.x - player.x) ** 2 + (site.z - player.z) ** 2;
  const evening = state.pathGuide || state.night >= 0.53;
  const options = evening ? fair.night : keys;
  const shows = options.length && (evening || state.rain < 0.7);
  if (fair.pick && fair.until < state.peopleTime) fair.pick = null;
  const key = state.pathGuide
    ? 'hermit'
    : options.includes(fair.pick)
      ? fair.pick
      : options[(Math.floor(state.peopleTime / 68) + town.stop.number) % options.length];
  if ((near > (fair.play ? 529 : 400) && !state.pathGuide) || !shows) {
    release(painting, fair);
    return;
  }
  if (fair.active !== key || !fair.play || fair.walking !== !!state.pathGuide) {
    fair.walking = !!state.pathGuide;
    release(painting, fair);
    fair.play = make(painting, town, key, site);
    fair.active = key;
  }
  fair.play.animate(player, state);
}
