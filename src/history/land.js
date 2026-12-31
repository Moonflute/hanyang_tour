import { PI, sin, cos } from '../geometry.js';
import { lookout } from '../world/workshop.js';
import { plant, rock, mountainRange } from '../world/terrain.js';
import { thatch } from '../world/structures.js';
import { roof, house } from '../architecture.js';
import { horse } from '../life/rides.js';
import { rank, archer, foot, gun } from './company.js';
import { ease, frac, navy, red, gold, ivory, sides } from './ink.js';
import { ship } from './sea.js';

function earth({ s, world }, snow, water) {
  const b = s.frame(),
    end = water ? -34 : -61;
  for (let j = end; j < 36; j += 9)
    for (let i = -5; i < 5; i++)
      b.flat(
        10 * i + 5,
        -0.008,
        j + 4.5,
        10,
        9,
        snow ? 'faf8eb' : i % 2 ? 'cfb88f' : 'dbc9a9',
        snow ? 'paper' : 'earth'
      );
  for (let i = 0; i < 480; i++) {
    const x = (s.rand() - 0.5) * 50,
      z = 23 - (23 - end) * s.rand();
    b.flat(x, 0.006, z, 0.12 + s.rand() * 0.5, 0.12, '897656', 'shade', 0.67);
  }
  if (water) {
    world.water = [-88, -34];
    world.coast = true;
    b.flat(0, -1.08, -61, 158, 54, 'ff00ff', 'white', 0);
    b.box(0, -0.55, -34, 105, 1.1, 0.35, '766955', 'stone');
  }
  s.flush();
  for (const d of sides)
    for (let i = 0; i < 8; i++) {
      const x = d * (22 + s.rand() * 10),
        z = -31 + i * 8;
      rock(s, x, -0.31, z, 4.7 + s.rand() * 3, 4 + s.rand() * 7);
      plant(s, x - d * 3, z + 2, 6 + s.rand() * 4, 'pine', -0.14 * d);
    }
  s.flush();
  if (!water) mountainRange(s, 'hills', -51);
}
function ladder(b, x) {
  for (const d of sides) b.stick([x + d * 0.39, 0, -3.77], [x + d * 0.39, 5.55, 0.096], 0.069, '604126');
  for (let i = 0; i < 14; i++)
    b.stick(
      [x - 0.41, 0.27 + i * 0.384, -3.58 + i * 0.267],
      [x + 0.41, 0.27 + i * 0.384, -3.58 + i * 0.267],
      0.045,
      'a57944'
    );
}
function fort(trip, old, winter) {
  const { s, world } = trip,
    b = s.frame(),
    h = 4.4;
  // A sloping terreplein connects the alleys and the open fighting platform.
  b.box(0, h * 0.5, 1.79, 47, h, 3.62, old ? 'a48462' : 'bcb1a1', old ? 'earth' : 'stone');
  for (let i = -21; i <= 21; i++) {
    const slot = i % 4 === 0;
    if (old) {
      for (let j = 0; j < 3; j++)
        b.stick(
          [i + j * 0.32, 4.31, 0],
          [i + j * 0.32, 5.13 + s.rand() * 0.24, 0],
          0.124,
          '795434',
          0.084,
          5
        );
    } else {
      const col = winter ? 'e6e3df' : 'd6caba';
      b.box(i, h + 0.34, 0, 0.973, 0.68, 0.53, col, 'stone');
      if (!slot) b.box(i, h + 0.72, 0, 0.99, 0.118, 0.654, winter ? 'f5f4ed' : '525151', 'roof');
      if (i % 3 === 1) b.box(i, h + 0.42, 0.276, 0.178, 0.234, 0.027, '393531');
    }
  }
  for (const d of sides) {
    for (let j = 0; j < 4; j++) {
      const x = (4 + j * 5.15) * d;
      if (j !== 0) b.box(x, 2.19, 7, 5.11, 4.38, 6.8, 'ad9375', 'earth');
    }
    for (let j = 0; j < 16; j++) {
      const v = 3.57 + j * 0.44;
      b.box(d * 5.68, 2.18 - j * 0.135, v, 0.18, 4.36 - j * 0.27, 0.49, '806c55', 'stone');
    }
    for (const i of [-1, 1]) {
      const x = d * 10.6 + i * 2.29;
      for (const z of [0.6, 3.52]) b.stick([x, h, z], [x, h + 2.79, z], 0.166, '843a2a', 0.136, 8);
    }
    b.box(d * 10.6, h + 2.7, 2, 5.31, 0.32, 3.62, '315c54', 'timber');
    for (const i of [-1, 1]) {
      for (const z of [0.6, 3.52])
        b.stick(
          [d * 10.6 + i * 2.29, h + 2.83, z],
          [d * 10.6 + i * 2.29, h + 5.62, z],
          0.12,
          '953f2d',
          0.122,
          8
        );
      b.box(d * 10.6 + i * 2.43, h + 3.26, 2, 0.12, 0.84, 3.4, '764132', 'boards');
    }
    b.box(d * 10.6, h + 3.09, 0.34, 5.02, 0.49, 0.12, '844826', 'boards');
    b.box(d * 10.6, h + 5.58, 2, 5.33, 0.17, 3.62, '315c54');
    s.frame(d * 10.6, 2);
    roof(b, 7.1, 5.35, h + 5.66, 1.93, false, true);
    s.frame();
    world.blocks.push(d < 0 ? [-22, 3.6, -5.52, 10.72] : [5.52, 3.6, 22, 10.72]);
  }
  b.quad([-5.69, h, 3.59], [5.69, h, 3.59], [5.69, 0, 10.62], [-5.69, 0, 10.62], 'b6a794', 'stone');
  for (let j = 0; j < 23; j++)
    b.box(0, h - 0.191 * j, 3.62 + j * 0.305, 11.4, 0.088, 0.09, '817560', 'stone');
  world.elevation = ({ z }) => h * Math.max(0, Math.min(1, (10.62 - z) / 7.03));
  trip.bounds = [-14, 14, 0.72, 23.1];
  s.flush();
  for (const d of sides) {
    thatch(s, d * 7.5, 15, d * PI * 0.5);
    s.frame(d * 7.8, 20, (-d * PI) / 2);
    house(s, 5.27, null, 2.68, 4.2, { simple: true });
    plant(s, 12 * d, 13, 7, 'pine', 0.08 * d);
    s.flush();
  }
  for (let i = -1; i <= 1; i++) {
    s.frame(i * 7.81, 25, PI);
    house(s, 7.45, null, 2.81, 4.23, { simple: true });
    s.flush();
  }
  if (!old) {
    for (const d of sides) {
      const b = s.frame(d * 5.61, 0);
      b.box(0, 5.13, 0.25, 0.61, 0.34, 1.24, '6f452a', 'timber');
      b.stick([0, 5.33, 0.83], [0, 5.43, -0.82], 0.17, '363636', 0.109, 9);
      b.stick([0, 5.424, -0.78], [0, 5.43, -0.86], 0.145, '252423', 0.145, 9);
    }
  }
  if (!winter) for (const x of [-9.12, -4.3, 3.56, 8.5]) ladder(s.frame(), x);
  s.flush();
  // Actors below the wall are separate ranks. A street resident's height
  // comes from the same elevation function as the visitor's feet.
  trip.cast.stage.elevation = world.elevation;
}

export function battle(trip, info) {
  const { s, cast, fx, world } = trip;
  const field = info.kind === 'field',
    ancient = info.year < 1392,
    winter = info.key === 'namhan',
    water = ['busanjin', 'jinju'].includes(info.key);
  const cavalry = info.key === 'gwiju';
  world.haze = winter ? 0.83 : 0.61;
  world.snow = winter;
  earth(trip, winter, water);
  const h = field ? 0 : 4.4;
  if (!field) fort(trip, ancient, winter);
  else {
    trip.bounds = [-16, 16, -10, 11];
    for (let j = -15; j < 16; j++) {
      const b = s.frame(j * 1.1, 7.5 + 0.4 * sin(j));
      b.stick([0, 0, 0], [0.23, 1.21, 0], 0.09, '815d40', 0.012);
      if (j % 4 === 0) plant(s, j, 9, 6, 'pine', -0.14);
    }
    s.flush();
  }
  const attackers = [],
    guards = [],
    riders = [],
    climbers = [],
    boats = [];
  const ranged = ancient || winter ? { ...archer, coat: '8e3929' } : gun;
  for (let j = 0; j < 6; j++) {
    const d = j % 2 ? 1 : -1;
    guards.push([
      rank(trip, field ? 5 : 3, archer, j, 2),
      d * (field ? 3.2 + 5.98 * (j >> 1) : 2.81 + 4 * (j >> 1))
    ]);
  }
  for (let j = 0; j < 12; j++) {
    const row = j >> 1;
    attackers.push([
      rank(
        trip,
        14,
        row % 2 ? { ...foot, enemy: !ancient && !winter } : ranged,
        j,
        row >= 3 ? 0 : row ? 1 : 2
      ),
      (j % 2 ? 1 : -1) * 8.62,
      row,
      j
    ]);
  }
  if (!field && !winter)
    for (const x of [-9.12, -4.3, 3.56, 8.5]) {
      climbers.push([rank(trip, 1, { ...foot, enemy: !ancient && !winter }, x, 2), x]);
    }
  if (field || winter)
    for (let i = 0; i < (cavalry ? 5 : 2); i++) {
      const rider = cast.person(8, 0, 0, PI, 'equestrian', i, 0.97);
      rider.actor.platform = 0.73;
      riders.push([horse(cast), rider]);
    }
  if (water)
    for (let j = -2; j <= 2; j++) {
      const v = ship(cast, info.key === 'jinju' ? 'river' : 'red', true);
      v.position.set(j * 7, -0.17, -42 + cos(j) * 2);
      v.rotation.y = -0.68;
      boats.push(v);
    }
  if (info.key === 'jinju') {
    const b = s.frame();
    for (const d of sides)
      for (let j = 0; j < 9; j++) {
        const x = d * (3.25 + (j % 3) * 0.53),
          z = 13.4 + (j >> 2) * 0.84;
        b.turn(
          x,
          0.03,
          z,
          [
            [0.21, 0],
            [0.29, 0.336],
            [0.25, 0.67],
            [0.14, 0.76]
          ],
          'bb9668',
          'weave',
          6
        );
        b.turn(
          x,
          0.47,
          z,
          [
            [0.294, 0],
            [0.283, 0.031]
          ],
          '63472b',
          'white',
          6
        );
      }
    s.flush();
  }
  const families = [];
  if (!field)
    for (let j = 0; j < 11; j++) {
      const f = cast.person(
        info.key==='dongnae'&&j===0?6:[1, 2, 3, 6, 5, 7][j % 6],
        0,
        0,
        0,
        j % 3 === 1 || (j===0&&info.key==='dongnae') ? 'parent' : undefined,
        info.key==='dongnae'&&j<2?2+j:j,
        j === 4 ? 0.71 : 0.97,
        info.key==='dongnae' && j<2 ? (j===0?5:10):undefined
      );
      f.actor.platform = 0;
      families.push(f);
    }
  const stages = field
    ? ['양 진영의 대치', cavalry ? '기병의 합류' : '보병의 진격', '두 대열이 맞닿다', '들판에 내려앉은 먼지']
    : winter
      ? ['겨울 산성', '포위망', '산등성이의 포연', '긴 겨울밤']
      : ['성 밖의 군기', '성벽을 향한 진격', '성 위의 공방', '연기가 걷히며'];
  if (info.key === 'jinju') stages[3] = '성을 지켜 내다';
  if (cavalry) stages[3] = '물러나는 거란군';
  const views = field
    ? [
        ['전열', lookout(-0.64, 3.47, 1, -12, -0.042)],
        ['옆 언덕', lookout(13.5, 5, -2, -10, -0.23), 4.45],
        [cavalry ? '기병 길목' : '진군로', lookout(-9, -4, 0, -9, -0.035)]
      ]
    : [
        ['성벽 위', lookout(0.24, 1.26, 0, -11, -0.336)],
        ['망루', lookout(10.6, 1.23, 1.5, -12, -0.412), 2.86],
        [info.key === 'jinju' ? '보급 골목' : '피란 골목', lookout(0.94, 21.83, -1, 12, 0.113)],
        ['성벽 아래', lookout(0.1, -5.8, 3.3, 0.4, 0.36), 0]
      ];
  return {
    stages,
    views,
    season:
      winter || cavalry
        ? 'winter'
        : info.key === 'jinju' || info.key === 'hanseong'
          ? 'autumn'
          : field
            ? 'summer'
            : 'spring',
    war: true,
    setView(i) {
      trip.bounds = field
        ? i === 1
          ? [11.4, 15, 4, 6.5]
          : [-16, 16, -10, 11]
        : i === 3
          ? [-16, 16, -8.5, -2]
          : i === 1
            ? [8.55, 12.65, 0.88, 3.37]
            : [-14, 14, 0.72, 23.1];
      if (!field && i === 3) trip.lift = -h;
    },
    animate(t) {
      const limit = ease((t - 28) / 7),
        repelled = info.key === 'jinju' || cavalry;
      const attack = ease((t - 2) / 21) * (repelled ? 1 - 0.63 * limit : 1),
        thrust = field ? 12 : 9;
      for (const [unit, x, row, j] of attackers) {
        const z = (field ? -18 : -15) + thrust * attack - row * (water ? 3 : 4.12) + 0.29 * cos(j);
        unit(
          x + 0.18 * sin(j),
          z,
          0,
          0,
          t,
          Math.sin(PI * attack),
          -0.186 + 0.086 * cos(t * 2 + j),
          row < 4 || trip.dense
        );
        if (row < 4 || trip.dense)
          fx.flag(x + 0.82, 0, z, 3.37 + 0.36 * (row % 3), t + j, red, 1.28, j % 2 ? 1 : -1);
        if (row === 0) {
          for (let k = 0; k < 6; k++) {
            const X = x + (k - 2.5) * 2.29,
              u = frac((t + 0.091 * k + 0.72 * j) / 4.1);
            if (!ancient && !winter && t < 30) {
              fx.flash(X, 1.51, z + 1.35, u * 2, 0.73);
              fx.arc(X, 1.42, z + 0.95, X - 0.42, h + 0.34, 0, u * 9, 0.145, false);
              if (u > 0.126) fx.smoke(X - 0.42, h + 0.53, 0.1, (u - 0.126) * 5, 0.43);
            } else if ((ancient || winter) && t < 30)
              fx.arc(X, 1.53, z + 0.21, X + 0.23, h + 0.6, 0, u * 2.5, 4.51);
          }
        }
      }
      for (const [unit, x] of guards) {
        const z = field ? -4.0 * attack : 1.12;
        unit(x, z, h, PI, t, field ? 0.54 * sin(PI * attack) : 0, -0.17 + 0.092 * cos(4 * t + x));
        if (t < 30)
          for (let i = 0; i < 3; i++) {
            const u = frac(t * 0.524 + 0.33 * i + x * 0.52);
            fx.arc(x + i - 1, h + 1.46, z - 0.4, x * 1.1 + i, 0, -15 + 6 * attack, u, 3.92);
          }
      }
      for (const [climber, x] of climbers) {
        const f = ease((t - 5 - Math.abs(x) * 0.39) / 14);
        climber(x, -4.11 + 2.77 * f, 0.03 + 4 * f, 0, t, 0.91 * sin(PI * f), -0.75, t < 29);
      }
      for (const [j, [mount, rider]] of riders.entries()) {
        const x = -13.5 + j * 4.12 + ease((t - 3) / 18) * 4.82,
          z = -26 + ease((t - 2) / 16) * 21 - (j % 2) * 2.47;
        const gait = 8 * t + j,
          pace = t < 18 ? 1 : 0.04;
        mount(x, z, PI, gait, pace);
        cast.walk(rider, x, z, 0);
        rider.actor.platform = 0.73 + 0.018 * pace * cos(2 * gait) - (field ? 0 : h);
        fx.flag(x + 0.37, 0, z, 3.75, t, navy, 0.85);
      }
      for (const [i, f] of families.entries()) {
        const z = 11.5 + 10.82 * frac(t * 0.099 + i * 0.181);
        cast.walk(f, (i % 2 ? 1 : -1) * (1.1 + 0.38 * (i % 6)), z, 0, t * 6.6 + i, 1);
      }
      for (const d of sides) {
        const lost = !winter && !field && info.key !== 'jinju' && d === 1;
        fx.flag(
          d * 6.2,
          h,
          1.82,
          lost ? 4.38 - 2.33 * sin(PI * limit) : 4.38,
          t,
          lost && limit > 0.5 ? red : d > 0 ? navy : gold,
          1.59,
          d
        );
        fx.flag(d * 12.73, h, 1.45, 3.52, t + 1.2, navy, 1.1, d);
      }
      if (field || winter) {
        for (let j = 0; j < 11; j++)
          fx.mist(
            -16 + j * 3.19,
            0.64 + 0.39 * sin(t + j),
            -17 + attack * 7,
            6,
            2.35,
            winter ? ivory : 0xb29971,
            0.64
          );
      } else if (info.key !== 'jinju') {
        fx.fire(-7.34, 3.3, 14.62, t, 1.35);
        fx.fire(10.71, 0, -9, t + 0.29, 0.84);
      }
      if (!ancient) {
        for (const d of sides) {
          const u = frac((t + d * 0.64) / 5.17);
          if (t < 31) {
            fx.flash(5.61 * d, 5.34, 0.02, u * 2.55, 1.35);
            fx.arc(5.6 * d, 5.37, 0.04, 8.13 * d, 0, -17, u * 4, 2.08, false);
            if (u > 0.25) fx.smoke(d * 8.13, 0.041, -17, (u - 0.25) * 1.86, 1.34, true);
          }
        }
      }
      for (const [i, boat] of boats.entries()) boat.position.y = -0.27 + 0.046 * sin(t + i);
      trip.intensity = 1 - limit;
    }
  };
}
