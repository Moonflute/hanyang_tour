import { PI, sin, cos } from '../geometry.js';
import { lookout } from '../world/workshop.js';
import { plant, mountainRange } from '../world/terrain.js';
import { house } from '../architecture.js';
import { crates, station, timber, shed, hall, stockade } from '../time/craft.js';
import { litter, horse } from '../life/rides.js';
import { piece } from '../life/roads.js';
import { rank, archer, foot } from './company.js';
import { ship } from './sea.js';
import { ease, frac, navy, red, ivory, sides } from './ink.js';

const phases = {
  fords: ['백제의 옛 길', '나루에 닿은 군사', '바뀐 깃발', '신주의 길목'],
  ganghwa: ['강화의 포구', '짐을 부리는 배', '새 도읍으로', '멀어지는 뱃전'],
  gaegyeong: ['궁궐 앞', '파발이 닿다', '교대하는 수문군', '새 왕조의 아침'],
  flight: ['궁문 앞의 짐', '길을 여는 호위', '멀어지는 어가', '남겨진 사람들'],
  reclaim: ['탄 기둥', '돌아온 이웃', '들보를 나르다', '다시 잇는 지붕'],
  letters: ['새 글자의 모양', '먹을 올리고', '종이를 떼어', '글을 나누다'],
  atlas: ['새긴 판목', '한 장씩 찍어', '접고 또 펴서', '산줄기를 잇다'],
  manse: ['선언을 듣는 이들', '첫 만세', '골목에서 한길로', '퍼져 나가는 함성'],
  woo: ['장터의 익살꾼', '들썩이는 독', '허공의 춤사위', '도술은 바람처럼']
};

// These woodblock designs are illustrations, not reproductions of an edition.
function print(b, map) {
  b.box(0, 0, 0, 1.47, 0.014, 0.91, 'fff1c8', 'paper');
  for (const d of sides) {
    b.flat(0, 0.009, d * 0.393, 1.318, 0.015, '644531');
    b.flat(d * 0.651, 0.009, 0, 0.015, 0.79, '644531');
  }
  if (map) {
    for (let k = -2; k <= 2; k++) {
      b.flat(0.214 * k, 0.012, 0, 0.005, 0.72, 'ac8563');
      for (let i = 0; i < 13; i++) {
        const x = 0.21 * k + 0.093 * sin(k + i * 0.54),
          z = i * 0.054 - 0.33;
        b.stick([x, 0.017, z], [x + 0.046, 0.017, z + 0.05], 0.015, '383f35', 0.005);
        b.stick([x, 0.017, z], [x - 0.031, 0.017, z + 0.05], 0.007, '383f35', 0.003);
      }
    }
    for (let i = 0; i < 42; i++)
      b.flat(-0.6 + i * 0.029, 0.018, sin(i * 0.29) * 0.113, 0.035, 0.037, '43677d');
  } else {
    // Sampler of the basic letter shapes. Columns run from right to left.
    const consonants = [
      ['1111', '0001', '0001', '0001'],
      ['1000', '1000', '1000', '1111'],
      ['1111', '1000', '1000', '1111'],
      ['1111', '0001', '1111', '1000', '1111'],
      ['1111', '1001', '1001', '1111'],
      ['1001', '1111', '1001', '1111'],
      ['0110', '1001', '1001', '0110']
    ];
    const vowels = [
      ['100', '111', '100', '100'],
      ['111', '100', '111', '100'],
      ['001', '111', '001', '001'],
      ['111', '001', '111', '001'],
      ['010', '010', '010', '010']
    ];
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 5; i++) {
        const x = 0.499 - j * 0.205,
          z = i * 0.139 - 0.337;
        for (const [letter, dx] of [
          [consonants[(j + i) % 7], 0],
          [vowels[i], 0.083]
        ]) {
          for (let r = 0; r < letter.length; r++)
            for (let c = 0; c < letter[r].length; c++)
              if (letter[r][c] === '1')
                b.flat(x + dx + c * 0.016, 0.012, z + r * 0.021, 0.017, 0.022, '392f2c');
        }
      }
  }
  b.flat(-0.533, 0.02, 0.29, 0.081, 0.067, 'ac3224');
}
export function civic(trip, { key, year }) {
  const { s, fx, cast, world } = trip;
  const river = key === 'fords' || key === 'ganghwa',
    royal = key === 'gaegyeong',
    flight = key === 'flight',
    ruin = key === 'reclaim',
    rally = key === 'manse',
    work = key === 'atlas' || key === 'letters',
    tale = key === 'woo';
  const b = s.frame();
  const edge = river ? -9 : -38;
  for (let z = edge; z < 34; z += 10)
    for (let x = -4; x < 4; x++)
      b.flat(
        x * 11 + 5.5,
        -0.006,
        z + 5,
        11,
        10,
        ruin ? 'b5a58b' : x === 0 || x === -1 ? 'ebdabc' : 'c1b391',
        'earth'
      );
  for (let j = 0; j < 264; j++)
    b.flat(
      s.rand() * 24 - 12,
      0.004,
      edge + s.rand() * (25 - edge),
      s.rand() * 0.16 + 0.03,
      0.054,
      '644833',
      'shade',
      0.54
    );
  if (river) {
    world.water = [-65, -9];
    b.flat(0, -1.08, -37, 150, 56, 'ff00ff', 'white', 0);
    b.box(0, -0.71, -9, 84, 1.38, 0.17, '8f7960', 'stone');
    b.box(0, -0.174, -9, 6, 0.317, 6, '966747', 'boards');
    for (const d of sides)
      for (let i = 0; i < 5; i++)
        b.turn(
          d * 2.92,
          -1.16,
          -7.7 - i,
          [
            [0.13, 0],
            [0.117, 1.6]
          ],
          '503e2e',
          'timber',
          6
        );
    for (const d of sides) crates(b, d * 4.71, -6, 3);
  }
  s.flush();
  mountainRange(s, 'hills', river ? -53 : -36);
  s.flush();
  if (royal || flight || work) hall(s, 0, -14, 16, 4, undefined, 0, royal || flight ? 2 : 1);
  if (rally) {
    hall(s, 0, -20, 10, 3.6);
    const b = s.frame();
    for (const d of sides) {
      for (const z of [-10, 2, 14]) {
        b.stick([5.8 * d, 0, z], [5.8 * d, 7, z], 0.124, '4a352a');
        b.stick([5.8 * d, 6.91, z], [5.8 * d, 6.76, z + 12], 0.029, '333332');
        b.stick([5.8 * d, 6.76, z + 12], [5.8 * d, 6.91, z + 12], 0.029, '333332');
      }
    }
  }
  for (const d of sides) {
    if (river) plant(s, d * 10.3, -7.65, 7, 'willow');
    if (royal || flight) stockade(s, d * 10, -8, 13, 2.72, true);
    for (let i = 0; i < 4; i++) {
      const z = i * 8 - 5;
      if (ruin && i < 2) {
        const b = s.frame(d * 8, z);
        b.box(0, 0.13, 0, 6, 0.27, 6, '766659', 'stone');
        for (let j = 0; j < 7; j++) {
          const a = j * 0.94,
            h = 0.7 + 2.6 * s.rand(),
            x = cos(a) * 2,
            v = sin(a) * 2;
          b.stick([x, 0, v], [x + d * 0.51, h, v - 0.24], 0.15, '493831', 0.091);
          b.stick([x, 0.4, v], [x + 2 * cos(j), 0.49, v + 1.36], 0.139, '413328');
        }
        s.block(0, 0, 6, 6);
        timber(b, 0, 1, 4);
      } else if (tale || river || work) shed(s, d * 9.6, z, (-d * PI) / 2, i === 2, work);
      else {
        s.frame(d * 10.76, z, (-d * PI) / 2);
        house(s, 6.82, null, 2.94, 5, { simple: true });
      }
      plant(s, d * 15.2, z + 0.36, 6 + s.rand() * 4, 'pine');
      s.flush();
    }
    if (!river) plant(s, d * 7, -12, 8, 'pine');
    plant(s, d * 5.9, 21, 7, 'willow');
    s.flush();
  }
  let views = [
    ['큰길', lookout(4.56, 7.9, 0, -4, -0.095)],
    ['길가', lookout(ruin ? -4.16 : -5.46, 1.2, 0, -1, -0.072)],
    ['마중길', lookout(-0.87, 17, 0, 1, -0.052)]
  ];
  if (flight) views[0][1] = lookout(5.31, 6.24, 0, -1, -0.13);
  const actors = [],
    boats = [],
    boatmen = [],
    pages = [],
    pots = [];
  let coach, guard, watch, runner, rider, magician, beam;
  if (river) {
    views = [
      ['나루', lookout(0.07, 1.81, 0, -11, -0.124)],
      ['뱃머리', lookout(-2, -10.6, 0, -16, -0.158)],
      ['짐 내리는 곳', lookout(-4.86, -2.82, 0, -4, -0.18)]
    ];
    for (let i = 0; i < 5; i++) boats.push(ship(cast, 'river', true));
    for (let j = 0; j < 3; j++) {
      const f = cast.person([7, 2, 5][j], 0, 0, 0, 'parent', j, 0.92);
      f.actor.platform = 0.6;
      boatmen.push(f);
    }
    if (key === 'ganghwa') views[0][1] = lookout(-4.94, 3.54, 0, -4.72, -0.036);
  }
  if (royal || flight || key === 'fords') {
    guard = rank(trip, 6, archer, 1, 2);
    watch = rank(trip, 6, foot, 0, 2);
  }
  if (royal) {
    runner = horse(cast);
    rider = cast.person(8, 0, 0, 0, 'equestrian');
    rider.actor.platform = 0.75;
  }
  if (flight || key === 'ganghwa') coach = litter(cast, flight);
  if (work) {
    views = [
      ['인쇄 마당', lookout(0.07, 3.31, 0, -1, -0.136)],
      ['판목 옆', lookout(-1.44, 1.32, -0.31, 0, -0.206)],
      ['건조대', lookout(2.96, -2.51, 0, -5.45, -0.156)]
    ];
    for (let i = -1; i <= 1; i++) {
      const x = i * 3.87;
      station(s, x, 0, i === 0 ? 'print' : 'type', year);
      const b = s.frame(x, 0);
      b.box(0, 0.961, 0, 1.51, 0.193, 0.936, '493633', 'boards');
      pages.push(piece(cast, (b) => print(b, key === 'atlas'), x, 0));
      cast.person(9, x, -0.855, 0, 'print', i + 2);
      cast.person(14, x, -4.53, PI, 'sort', i + 2);
      b.box(0.16, 1.98, -5.68, 3.67, 0.056, 0.068, '785040');
      for (const d of sides) b.box(d * 1.794, 1, -5.68, 0.061, 2, 0.073, '60442e');
      for (const d of sides) {
        const panel = piece(cast, (b) => print(b, key === 'atlas'), x + 0.853 * d, -5.68, 1.484);
        panel.rotation.x = PI * 0.5;
      }
      s.block(0, -5.68, 3.7, 0.23);
    }
  }
  if (ruin) {
    const b = s.frame();
    for (let i = 0; i < 4; i++) {
      const x = (i % 2 ? 1 : -1) * (2.72 + 0.47 * i),
        z = -7.16 - i;
      b.stick([x, 0, z], [x + 0.21, 1.43 + 0.34 * i, z], 0.133, '49322a');
      b.stick([x, 0.1, z], [x - 1.6, 0.24, z + 0.61], 0.146, '49322a');
      crates(b, x, z, 2);
    }
    timber(b, 3, 5, 5);
    timber(b, 2, -5, 4);
    for (const d of sides) b.stick([3.51 * d, 0, -3.7], [3.51 * d, 3.55, -3.7], 0.153, 'ac7746');
    beam = piece(cast, (b) => b.box(0, 0, 0, 7.44, 0.295, 0.33, '92623c', 'timber'));
    views[0][1] = lookout(1.42, 5.72, 0.21, -3.7, -0.056);
  }
  if (tale) {
    magician = cast.person(14, 0, 0, 0, 'bongsan', 2);
    magician.actor.platform = 0;
    for (let i = 0; i < 5; i++)
      pots.push(
        piece(cast, (b) => {
          b.turn(
            0,
            0,
            0,
            [
              [0.183, 0],
              [0.322, 0.39],
              [0.256, 0.63],
              [0.153, 0.69],
              [0.214, 0.72],
              [0.218, 0.784]
            ],
            i % 2 ? '497776' : '6f3822',
            'paper',
            12
          );
          b.turn(
            0,
            0.451,
            0,
            [
              [0.304, 0],
              [0.306, 0.042]
            ],
            'dfc891',
            'weave'
          );
          b.turn(
            0,
            0.781,
            0,
            [
              [0.184, 0],
              [0.173, 0.011]
            ],
            '2e2c26'
          );
        })
      );
    views[0][1] = lookout(0.73, 5.87, 0, 0, 0.027);
  }
  if (rally)
    views = [
      ['선언을 듣다', lookout(0.13, 2.62, 0, -5, -0.018)],
      ['모퉁이', lookout(-4.83, 4, 0, 0, -0.06)],
      ['행렬 앞', lookout(0.3, 15, 0, 0, -0.06)]
    ];
  const n = rally ? (trip.dense ? 37 : 25) : work ? 4 : royal ? 8 : 16;
  for (let i = 0; i < n; i++) {
    actors.push(
      cast.person(
        [1, 3, 6, 2, 5, 12, 7, 14][i % 8],
        0,
        0,
        0,
        rally ? (i % 3 === 0 ? 'march' : 'cheer') : ruin && i < 2 ? 'parent' : undefined,
        i,
        i % 9 === 2 ? 0.77 : 0.97
      )
    );
  }
  s.flush();
  trip.bounds = [-6.5, 6.5, river ? -11.73 : -9.33, 19.32];
  if (river) world.blocks.push([-12, -16, -2.87, -8.86], [2.87, -16, 12, -8.86]);
  return {
    stages: phases[key],
    views,
    war: flight,
    season: river || royal ? 'summer' : work ? 'autumn' : 'spring',
    hour: flight ? 'dawn' : tale ? 'dusk' : 'day',
    animate(t, p) {
      const arrival = ease((t - 2) / 22);
      if (river) {
        for (const [i, m] of boats.entries()) {
          m.position.set(
            i ? 7.7 * (i % 2 ? 1 : -1) * Math.ceil(i / 2) : 0,
            -0.28 + sin(i + t) * 0.042,
            -14 - i * 4 - (1 - arrival) * 7 - ease((t - 24) / 12) * 15
          );
          m.rotation.y = 1.62 + 0.05 * sin(t);
        }
        for (const [j, f] of boatmen.entries()) {
          const deck = boats[0].position;
          cast.walk(f, deck.x - 2.03 + j * 1.58, deck.z, 0);
          f.actor.platform = deck.y + 0.74;
        }
        for (let i = 0; i < 35; i++) {
          const z = -10 - 17 * frac(t * 0.078 + i * 0.623);
          fx.stroke(i - 17, -1.04, z, i - 16, -1.036, z + 0.103, 0.043, ivory);
        }
      }
      if (guard) {
        const q = ease((t - 8) / 12);
        guard(
          flight ? -1.21 : -5 + 5 * q,
          flight ? -3 + t * 0.8 : -5.8,
          0,
          0,
          t,
          flight ? 0.91 : sin(q * PI),
          -0.07
        );
        watch(flight ? 1.16 : 5 * q, flight ? -12 + t * 0.8 : -3.2, 0, 0, t, flight ? 0.91 : sin(q * PI));
        for (const d of sides)
          fx.flag(d * 3.62, 0, -4.45, 3.91 - 2.51 * sin(q * PI), t, q > 0.5 ? navy : red, 1.38, d);
      }
      if (runner) {
        const z = 14 - 16 * ease(t / 12);
        runner(0, z, 0, t * 6.1, t < 12 ? 0.92 : 0);
        cast.walk(rider, 0, z, PI);
      }
      if (coach) coach(0, (flight ? -7.65 : -4.67) + t * 0.8, PI, t * 5.29, 0.83);
      if (flight) {
        fx.mist(-7, 4, -14, 12, 4, 0x685f4d, 0.45);
        trip.intensity = 0.33;
      }
      if (beam) {
        beam.position.set(0, 1.23 + 2.42 * ease((t - 14) / 11), -3.7);
        for (const d of sides) {
          fx.stroke(d * 1.47, beam.position.y, -3.7, d * 1.47, 3.71, -3.7, 0.023, 0x653821, 0.02);
          fx.smoke(d * 8, 0.45, -4, frac(t * 0.152 + d * 0.61), 1.22);
        }
      }
      for (const [i, page] of pages.entries()) {
        const u = frac(t * 0.109 + i * 0.22);
        page.rotation.x = 0.82 * ease((u - 0.32) / 0.31) * (1 - ease((u - 0.76) / 0.22));
        page.position.y = 1.08 + 0.51 * sin(page.rotation.x);
      }
      if (magician) {
        const q = ease((t - 4) / 8) * (1 - ease((t - 26) / 8));
        cast.walk(magician, 0, 0, 0.33 * sin(t));
        magician.actor.platform = q * (0.48 + 0.18 * sin(t * 1.53));
        for (const [i, m] of pots.entries()) {
          const a = (2 * PI * i) / 5 + t * 0.681 * q;
          m.position.set(2.17 * cos(a), 0.03 + q * (1.5 + 0.771 * sin(a + t)), 1.85 * sin(a));
          m.rotation.z = q * 0.44 * sin(a);
          for (let j = 0; j < 7 && q > 0.01; j++)
            fx.mist(
              m.position.x + 0.31 * cos(j),
              m.position.y - 0.17,
              m.position.z + 0.23 * sin(j),
              0.71,
              0.27,
              ivory,
              0.52 * q
            );
        }
      }
      for (const [i, f] of actors.entries()) {
        const d = i % 2 ? 1 : -1;
        if (rally) {
          const row = Math.floor(i / 6),
            x = ((i % 6) - 2.5) * 1.23 + 0.18 * sin(i),
            u = ease((t - 3 - row * 2) / 13),
            v = ease((t - 12 - row) / 20);
          const X = x + d * (1 - u) * (row > 0 ? 3 : 0),
            Z = -4.1 - row * 1.52 + v * 16 + 0.25 * sin(i);
          f.actor.cheer = ease((t - 3 - row) / 2) * (0.75 + 0.24 * cos(2.14 * t + 0.41 * i));
          cast.walk(f, X, Z, -d * 0.9 * sin(PI * u), t * 5.13 + i, Math.min(1, sin(u * PI) + sin(v * PI)));
        } else if (beam && i < 2) cast.walk(f, d * 1.47, -3.23, PI);
        else if (tale || work || royal)
          cast.walk(f, d * (work ? 5.6 : 3.6 + 0.424 * sin(i)), (i >> 1) * 1.5 - 3, -d * 1.4);
        else {
          const z = -4.32 + 25 * frac(t * 0.035 + i * 0.1327);
          cast.walk(f, d * ((flight ? 2.39 : 2.68) + 0.37 * (i % 4)), z, 0, t * 5.7 + i, 0.93);
        }
      }
    }
  };
}
