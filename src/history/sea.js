import { PI, sin, cos } from '../geometry.js';
import { piece, hull } from '../life/roads.js';
import { lookout } from '../world/workshop.js';
import { rock, plant } from '../world/terrain.js';
import { oval } from '../leisure/living.js';
import { ease, frac, red, navy, ivory, gold, sides } from './ink.js';
import { roof } from '../architecture.js';

const oak = '694029',
  dark = '3c302a',
  jade = '205354',
  white = 'f5e3bc',
  brass = 'dfae52';
export function ship(cast, kind, small = false) {
  const dragon = kind === 'turtle',
    foe = kind === 'red' || kind === 'tang',
    old = kind === 'river' || kind === 'tang' || kind === 'lead';
  const w = old ? 2.53 : foe ? 3.09 : 3.71,
    l = old ? 8.7 : foe ? 9 : 10.68,
    crest = foe ? 'ab3426' : jade;
  const model = piece(cast, (b) => {
    hull(b, l, w, -0.24);
    const r = w * 0.423;
    b.box(0, 0.19, 0, r * 2, 0.89, l * 0.768, oak, 'boards');
    b.box(0, 0.672, 0, r * 2.12, 0.119, l * 0.79, 'b4895a', 'boards');
    for (const d of sides) {
      b.box(d * r, 0.45, 0, 0.118, 0.31, l * 0.776, crest, 'weave');
      b.box(d * r, 0.716, 0, 0.141, 0.093, l * 0.774, brass);
      const N = small ? 3 : 6;
      for (let j = -N; j <= N; j++) {
        const z = j * ((l * 0.353) / N);
        b.stick([d * (r - 0.11), 0.032, z], [d * (r + 1.22), -1.09, z + 0.46], 0.046, oak, 0.092, 4);
        if (!old && !foe && j % 2 === 0)
          b.stick([d * r, 0.359, z], [d * (r + 0.41), 0.381, z], 0.136, '373632', 0.102, 6);
        if (!dragon) b.box(d * r, 1.03, z, 0.069, 0.614, 0.071, crest);
      }
      if (!dragon) b.box(d * r, 1.33, 0, 0.093, 0.087, l * 0.75, crest);
      if (!old) for (const y of [-0.241, 0.092]) b.box(d * (r + 0.063), y, 0, 0.13, 0.124, l * 0.737, oak);
    }
    if (dragon) {
      // Arched shell, longitudinal seams and a dragon's head at the prow.
      const p = (u, v) => [u * r * 1.08, 0.81 + 1.14 * (1 - u * u), v];
      for (let i = -6; i < 6; i++) {
        const x = i / 6,
          X = (i + 1) / 6;
        b.quad(p(x, -4.26), p(X, -4.26), p(X, 4.26), p(x, 4.26), i % 2 ? '51635d' : '67716c', 'boards');
        b.stick(p(x, -4.28), p(x, 4.28), 0.038, dark);
        for (let j = -4; j <= 4; j += 2) {
          const a = p(x, j + 0.13 * (i % 2));
          b.stick(a, [a[0] * 1.08, a[1] + 0.274, a[2]], 0.074, '383d40', 0.008);
        }
      }
      b.stick([0, 0.22, -3.78], [0, 1.86, -5.01], 0.38, jade, 0.263, 8);
      oval(b, 0, 1.84, -5.08, 0.492, 0.464, 0.64, '5a6a53', 8);
      b.box(0, 1.76, -5.64, 0.605, 0.26, 0.6, 'b78849');
      b.box(0, 1.59, -5.695, 0.568, 0.074, 0.486, '722319');
      for (const d of sides) {
        b.stick([0.232 * d, 2.09, -5.03], [0.465 * d, 2.61, -4.76], 0.108, brass, 0.016, 6);
        oval(b, 0.346 * d, 1.996, -5.474, 0.119, 0.109, 0.092, 'f7d771', 6);
        oval(b, 0.395 * d, 1.97, -5.541, 0.051, 0.048, 0.057, dark, 4);
        b.stick([0.32 * d, 1.693, -5.71], [0.746 * d, 1.328, -5.86], 0.036, brass, 0.016);
      }
    } else {
      const a = foe ? -1.01 : 1.69,
        h = old ? 5.52 : 7.67;
      if (!foe && !old) {
        for (const d of sides)
          for (const j of [-1, 1]) b.box(d * 0.81, 1.614, a + j * 0.925, 0.093, 1.81, 0.089, '853d2a');
        b.box(0, 2.51, a, 2.34, 0.171, 2.353, jade);
        b.frame(0, a);
        roof(b, 2.84, 2.761, 2.598, 0.718, false, true);
        b.frame();
      }
      b.stick([0, 0.62, a], [0, h, a], 0.118, oak, 0.046, 7);
      for (const d of sides) b.stick([0, h - 0.17, a], [d * r, 0.72, d * l * 0.31], 0.021, '534335');
      if (kind !== 'flagship' && kind !== 'lead') {
        const p = (u, j) => [
          u * (foe ? 1.96 : 1.67) * (1 - j * 0.022),
          h - 0.64 - j * (old ? 0.51 : 0.649),
          a - 0.394 * sin(j * 0.628) + u * 0.411
        ];
        for (let j = 0; j < 5; j++) {
          b.quad(p(-1, j), p(1, j), p(1, j + 1), p(-1, j + 1), j % 2 ? white : 'deccab', 'weave');
          b.stick(p(-1, j), p(1, j), 0.027, oak);
        }
        if (foe) for (const d of sides) b.box(1.14 * d, 1.96, 2.79, 0.058, 2.73, 0.054, '412820');
        if (foe) for (const d of sides) b.panel(d * 1.144, 2.724, 2.84, 0.57, 1.217, 'af4133', 'awning');
      }
      if (!small && !old)
        for (let j = -1; j < 2; j++) {
          b.box(-1.26, 1.151, j * 1.542 - 1, 0.43, 0.36, 0.67, '7e553b', 'boards');
          b.stick([-1.03, 1.386, j * 1.542 - 1], [-1.99, 1.43, j * 1.542 - 1], 0.139, '3b3329', 0.084, 8);
        }
    }
  });
  return model;
}
export function waterBattle(trip, info) {
  const { s, world, cast, fx } = trip;
  const strait = info.key === 'myeongnyang',
    old = info.key === 'gibeol';
  world.water = [-92, 0];
  world.coast = true;
  world.haze = strait ? 0.61 : 0.52;
  const b = s.frame();
  b.flat(0, -1.08, -46, 164, 92, 'ff00ff', 'white', 0);
  b.box(0, 2.52, 10, 43, 7.21, 20, '766349', 'stone');
  b.flat(0, 6.14, 9.889, 43, 19.83, 'bfad82', 'earth');
  for (let i = -10; i < 11; i++) rock(s, i * 2, 1.05, 0.79, 1.61, 4.85, 'granite', 7);
  for (const d of sides) {
    plant(s, 9 * d, 3.41, 8.74, 'pine', 0.19 * d);
    for (let i = 0; i < 17; i++) {
      const v = strait ? 18.3 : 37.6;
      rock(s, d * (v + 5 * sin(i * 0.68)), -1.21, -i * 4, 6.63, 3.62 + 7.76 * s.rand(), 'peak', 8);
    }
  }
  s.flush();
  for (let j = -8; j <= 8; j++) rock(s, j * 5.1, -1.17, -56 - s.rand() * 13, 6.52, s.rand() * 8 + 3, 'peak');
  s.flush();
  const fleet = [];
  function add(kind, x, z, a, scale, back = false) {
    const body = ship(cast, kind, kind !== 'flagship' && kind !== 'turtle' && kind !== 'river');
    body.scale.setScalar(scale);
    fleet.push({ body, kind, x, z, a, scale, back });
  }
  const allies = old ? 'river' : 'panok';
  add(old ? 'lead' : 'flagship', 0, -9.6, 0, 1);
  if (!old && !strait) add('turtle', -5.85, -17.5, -0.4, 0.91);
  for (const d of sides) {
    for (let j = 1; j <= (strait ? 2 : 5); j++)
      add(allies, d * (strait ? 4.96 : 5.5) * j, -10 - j * (strait ? 1.89 : 2.6), d * 0.34, 0.72, j > 3);
  }
  for (let j = 0; j < 16; j++)
    add(
      old ? 'tang' : 'red',
      ((j % 5) - 2) * (strait ? 4.1 : 5.81),
      -34 - 7.6 * Math.floor(j / 5) - sin(j * 4.6) * 0.73,
      PI,
      0.62,
      j > 9
    );
  trip.ships = fleet.length;
  const crew = [
    [-1.11, -2.36],
    [0.94, -1.5],
    [0.98, 2.63],
    [-0.84, 0.73]
  ].map(([x, z], i) => {
    const f = cast.person(8, x, z, PI, i === 1 ? 'drummer' : 'ensign', i, 0.871);
    f.actor.platform = 0.48;
    return { x, z, f };
  });
  const flag = fleet[0].body;
  const victim = fleet.find((f) => f.kind === 'red' || f.kind === 'tang');
  const shooters = fleet.filter((f) => f.a !== PI && f.body !== flag);
  const opponents = fleet.filter((f) => f.a === PI);
  const splinter = piece(cast, (b) => {
    b.stick([0, 0, 0], [0, 4.12, 0], 0.085, oak, 0.046);
    b.panel(0, 2.854, 0, 2.11, 1.54, white, 'weave');
  });
  const locations = [
    ['해안 언덕', lookout(strait ? -2 : 2.75, 1.82, strait ? -1 : -1.59, -20, -0.298), 6.14],
    ['대장선 갑판', lookout(-0.31, -11.49, 1, -24, -0.038), 0.49],
    ['물가 바위', lookout(strait ? 7.61 : -7, 1.36, 0, -17, -0.19), 6.14],
    ['진형 조망', lookout(0, 8.35, 0, -20, -0.504), 16.22]
  ];
  return {
    views: locations,
    war: true,
    season: old ? 'winter' : strait ? 'autumn' : 'summer',
    stages: old
      ? ['금강 하구', '두 수군의 접근', '화살이 오가는 강', '물러가는 돛']
      : strait
        ? ['울돌목의 밀물', '대장선의 분전', '거꾸로 흐르는 물살', '멀어지는 적선']
        : ['견내량에서 유인', '날개를 펴는 판옥선', '포연 속의 학익진', '가라앉는 물결'],
    setView(i) {
      trip.bounds = i === 1 ? [-1.03, 1.09, -12.65, -10.03] : i === 3 ? [-2, 2, 7, 9] : [-11, 11, 0.74, 8.46];
    },
    animate(t) {
      const reach = ease(t / 17),
        retreat = ease((t - 20) / 14),
        tide = 1 - 2 * ease((t - 13) / 9);
      for (let i = 0; i < fleet.length; i++) {
        const { body, kind, x, z, a, scale, back } = fleet[i];
        body.visible = trip.dense || !back;
        if (!body.visible) continue;
        const enemy = a === PI,
          side = Math.sign(x);
        let X = x,
          Z = z,
          yaw = a;
        if (enemy) {
          Z += 12.7 * reach - 16 * retreat;
          X += sin(i * 2.7 + t * 0.29) * (strait ? 0.62 : 1.13);
          yaw += side * (0.051 + 0.92 * retreat) + 0.03 * sin(t + i);
        } else if (i === 1 && kind === 'turtle') {
          X += 3.43 * sin(t * 0.13);
          Z -= 4.65 * sin(t * 0.124);
          yaw = -1.22 + 0.49 * cos(0.31 * t);
        } else if (i) {
          X *= strait ? 1 - 0.14 * reach : 0.79 + 0.21 * reach;
          Z += strait ? 5 - 8 * reach : -Math.abs(x) * (0.451 * reach - 0.37);
          yaw += side * (strait ? 0.67 * reach : reach * 0.82);
        }
        const list = !old && fleet[i] === victim ? ease((t - 19) / 8) : 0;
        const roll = (i ? 1 : 0.36) * sin(t * 1.3 + i) * 0.048 + list * 0.61;
        const heave = sin(t * 1.37 + i * 1.7) * (i ? 0.089 : 0.046);
        body.position.set(X, -1.08 + scale * 0.88 + heave - list * 1.16, Z);
        body.rotation.set(0.012 * sin(t + i), yaw, roll, 'YXZ');
        const mast = kind === 'turtle' ? 0 : enemy ? -1.01 : 1.69;
        if (!list || list < 0.5)
          fx.flag(
            X + sin(yaw) * mast * scale,
            body.position.y,
            Z + cos(yaw) * mast * scale,
            (old ? 5.4 : kind === 'turtle' ? 2.06 : 7.62) * scale,
            t + i,
            enemy ? red : navy,
            scale * 0.836,
            side || 1
          );
        for (const d of sides) {
          for (let j = 0; j < 3; j++) {
            const u = frac(t * 0.552 + j / 3 + i),
              v = scale * d * (0.74 + 1.69 * u),
              w = scale * (3.43 + 1.72 * u);
            const q = X + v * cos(yaw) + w * sin(yaw),
              r = Z + w * cos(yaw) - v * sin(yaw);
            fx.stroke(q, -1.043, r, q + d * 0.78, -1.04, r + 0.62, 0.052, ivory);
          }
        }
      }
      for (const { x, z, f } of crew) {
        cast.walk(f, x, flag.position.z + z, PI + 0.11 * sin(t));
        f.actor.platform = flag.position.y + 0.736 + flag.rotation.z * x - flag.rotation.x * z;
      }
      if (trip.index === 1) trip.lift = flag.position.y + 0.736;
      const damaged = victim.body.position;
      splinter.visible = !old && t > 20 && t < 30;
      splinter.position.set(damaged.x, 0.5 - (t > 25 ? t - 25 : 0), damaged.z + 1);
      splinter.rotation.z = 1.68 * ease((t - 20) / 4);
      for (let i = 0; i < 72; i++) {
        const x = sin(i * 121.71) * (strait ? 13 : 36);
        const z = -1 - 49 * frac(i * 0.713 + (strait ? 0.073 * (t - 2 * Math.max(0, t - 17)) : 0.012 * t));
        fx.stroke(
          x,
          -1.04,
          z,
          x + 0.35,
          -1.036,
          z + (strait ? 2.31 * tide : 0.24),
          0.031,
          i % 4 ? ivory : 0x618182
        );
      }
      for (let j = 0; j < 8; j++) {
        const source = shooters[j % shooters.length].body;
        if (!source.visible) continue;
        const from = source.position;
        const to = opponents[j % 5].body.position;
        const u = frac((t + 0.54 * j) / 5.8);
        if (t > 31) continue;
        if (old) {
          for (let k = 0; k < 5; k++)
            fx.arc(from.x, 1, from.z, to.x + 0.24 * k, 1, to.z, frac(2 * u + 0.16 * k), 4.1);
        } else {
          fx.flash(from.x, 1.13, from.z - 1.43, u * 2.8, 1.11);
          fx.arc(from.x, 1.13, from.z - 1.43, to.x + 0.92, 0, to.z + 2, u * 3.81, 1.63, false);
        }
        if (u > 0.26) fx.spray(to.x + 1.17, to.z + 2.7, (u - 0.26) * 2.64, old ? 0.38 : 1.09);
      }
      if (t > 16 && !old && t < 29) fx.fire(damaged.x, damaged.y + 0.64, damaged.z, t, 0.83);
      trip.intensity = 1 - ease((t - 28) / 7);
    }
  };
}
