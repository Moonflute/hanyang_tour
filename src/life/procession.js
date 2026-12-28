// The journey is compressed along a single axis. Every participant shares
// one distance clock, including on slower paper displays and chapter jumps.
import { PI, cos, sin, tint } from '../geometry.js';
import { wall } from '../architecture.js';
import { plant, rock } from '../world/terrain.js';
import { lookout } from '../world/workshop.js';
import { passage, passageGate, paintedHall } from '../world/palace.js';
import { oval } from '../leisure/living.js';
import { horse, litter } from './rides.js';
import { route, hamlet, piece, hull, post } from './roads.js';

const blue = '205075',
  jade = '286661',
  red = 'ac3022',
  gold = 'edb955',
  ivory = 'f6e6c7';
export function banner(b, c, side = 1, h = 3.83) {
  const pole = '462921';
  b.stick([0, 0.31, 0], [0, h + 0.19, 0], 0.024, pole, 0.016, 6);
  oval(b, 0, h + 0.16, 0, 0.063, 0.096, 0.063, gold);
  b.stick([0, h, 0], [side * 0.749, h, 0.315], 0.024, gold);
  const dot = (u, y) => [
    side * (u * 0.68 + 0.084 * sin(y * 4)),
    h - y,
    u * 0.32 + 0.144 * sin(y * 5) + y * 0.17
  ];
  for (let i = 0; i < 8; i++) {
    const v = 0.17 * i;
    for (const [lo, hi, ink] of [
      [0, 0.102, gold],
      [0.102, 0.898, c],
      [0.898, 1, gold]
    ]) {
      b.quad(
        dot(lo, v),
        dot(hi, v),
        dot(hi, v + 0.17),
        dot(lo, v + 0.17),
        tint(i === 0 || i === 7 ? gold : ink, 0.94 + cos(i) * 0.081),
        'weave'
      );
    }
  }
  for (let i = 0; i < 6; i++) b.tri(dot(i / 6, 1.36), dot((i + 1) / 6, 1.36), dot((i + 0.5) / 6, 1.61), red);
  for (const d of [-1, 1]) {
    const p = dot(0.51, 0.69);
    for (let j = 0; j < 4; j++) {
      const point = (i) => [
        p[0] + side * 0.214 * sin(i * 0.7854),
        p[1] + 0.228 * cos(i * 0.7854),
        p[2] + 0.094 * sin(i * 0.7854) + d * 0.079
      ];
      b.tri([p[0], p[1], p[2] + d * 0.079], point(j * 2), point(j * 2 + 2), ivory);
    }
  }
}
function crossing(s) {
  // Boats lie across the deck, with their bows visible on either side.
  for (let i = 0; i < 12; i++) {
    const z = -29.5 - i * 3;
    hull(s.frame(0, z, PI * 0.5), 13.8, 2.51, -0.63);
    const b = s.frame(0, z);
    for (const d of [-1, 1]) {
      b.box(d * 2.92, -0.229, 0, 0.43, 0.367, 3, '634331', 'timber');
      b.box(d * 3.37, 0.532, 0, 0.104, 1.308, 0.094, red, 'timber');
      b.box(d * 3.37, 0.931, 0, 0.076, 0.078, 3, red);
      b.box(d * 3.37, 0.601, 0, 0.085, 0.059, 3, '472c20');
      oval(b, 3.37 * d, 1.204, 0, 0.093, 0.116, 0.093, gold);
      for (const q of [-1, 1]) b.stick([d * 3.39, 0.591, 0], [d * 3.39, 0.936, q * 1.5], 0.018, 'bd8652');
      if ((i + (d === 1 ? 1 : 0)) % 3 === 0)
        banner(s.frame(d * 3.366, z), [red, jade, gold, blue][i % 4], d, 3.391);
      s.frame(0, z);
    }
    for (let j = 0; j < 6; j++)
      b.box(0, -0.098, -1.25 + j * 0.5, 7.03, 0.196, 0.496, j % 2 ? 'ad7750' : 'a57656', 'boards');
    b.flat(0, 0.009, 0, 1.943, 3, 'be9165', 'weave');
    for (const d of [-1, 1]) b.flat(0.91 * d, 0.012, 0, 0.045, 3, red);
    if (i % 4 === 3) s.flush();
  }
  for (const d of [-1, 1]) for (const z of [-26.5, -65.5]) post(s, 3.89 * d, z, -d);
  s.flush();
}

// North gate of the new fortress. Leave the wall works open at both ends.
function rampart(s) {
  const z = -119;
  const b = s.frame(0, z);
  passage(b, 0, 3.12, 0, 5.89, 2.107, 5.3);
  for (const d of [-1, 1]) {
    b.box(6.812 * d, 2.945, 0, 7.41, 5.89, 5.31, 'c5bcab', 'stone');
    s.block(d * 6.74, 0, 7.67, 5.33);
    for (let j = 0; j < 10; j++) {
      b.box(6.8 * d, 0.56 * j + 0.34, 2.681, 7.41, 0.018, 0.024, '9b9489');
      for (let a = 0; a < 4; a++)
        b.box(d * (3.85 + 1.79 * a + 0.691 * (j % 2)), 0.56 * j + 0.62, 2.679, 0.023, 0.56, 0.023, '978e83');
    }
    for (let i = 0; i < 11; i++) {
      b.box((0.5 + i) * d, 6.082, 2.555, 0.935, 0.513, 0.398, 'd4c7b1', 'stone');
      b.box((0.5 + i) * d, 6.36, 2.555, 0.996, 0.116, 0.491, '635755', 'roof');
      if (i % 3 !== 0) b.box((0.5 + i) * d, 6.12, 2.761, 0.144, 0.194, 0.024, '5a5042');
    }
    for (let i = 0; i < 5; i++) {
      const u = (10.89 + 1.62 * i) * d,
        a = 5.69 - 0.56 * i;
      b.box(u, a / 2, 0, 1.58, a, 4.25, 'afa798', 'stone');
      b.stick([u, 0, 3.29], [u, 7, 3.29], 0.064, '71462d');
      b.stick([u, 0, 3.23], [u - 1.62 * d, 4.39, 3.23], 0.046, '765232');
    }
    for (const y of [1.19, 2.92, 4.65, 6.38])
      b.box(13.928 * d, y, 3.31, 7.88, 0.107, 0.67, '805737', 'boards');
    for (let i = 0; i < 6; i++)
      b.box(d * (5.43 + (i % 3)), 0.292 + 0.568 * (i > 2), 6.43, 0.968, 0.56, 0.968, 'beb4a1', 'stone');
    s.block(6.44 * d, 6.43, 3.12, 1.11);
  }
  b.box(0, 5.89, 0, 21.5, 0.21, 5.68, 'b3a694', 'stone');
  paintedHall(s, 0, z, 15.75, 4.73, 5.99, 2.96, 5, { rail: true, roofRise: 1.83 });
  paintedHall(s, 0, z, 13.56, 3.82, 9.047, 2.46, 5, { sign: '長安門', roofRise: 2.39 });
  s.flush();
  passageGate(s, 0, -149, '新豐樓', true);
  for (const d of [-1, 1]) {
    s.frame(12.12 * d, -149);
    wall(s, 14.31, 3.22);
    plant(s, d * 6.44, -137, 7.24, 'pine');
  }
  s.flush();
}
function build(s) {
  passageGate(s, 0, 23, '敦化門', true);
  for (const z of [13.44, 5.46, -2.52, -10.5, -18.5])
    hamlet(s, z, 7.49, z === -2.52 ? ['紙', '魚'] : ['布', null]);
  crossing(s);
  hamlet(s, -74, 7.6, ['酒', null]);
  hamlet(s, -82);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = -88.9 - 4 * i;
      rock(s, d * 10.4, -0.74, z, 4.36, 2 + s.rand() * 3.6);
      plant(s, d * 6.32, z, 5.9 + s.rand() * 3.6, 'pine', d * 0.12);
    }
    for (const z of [9, -7, -21, -79, -112, -129]) post(s, d * 5.16, z, -d);
    s.flush();
  }
  rampart(s);
}

function company(cast) {
  const horseman = cast.person(8, 0, 0, PI, 'equestrian', 0, 0.973);
  const mount = horse(cast),
    coach = litter(cast, true);
  const ranks = [];
  for (const [row, job] of [
    [-13, 'ensign'],
    [-10.9, 'horn'],
    [-9.3, 'drummer'],
    [-7.8, 'ensign'],
    [-3.8, null],
    [3.8, null],
    [5.62, 'ensign'],
    [7.4, null]
  ]) {
    for (const d of [-1, 1]) {
      const x = d * (row === -3.8 || row === 3.8 ? 1.428 : 0.89);
      const actor = cast.person(8, x, row, PI, job, ranks.length % 3, 0.945);
      let tool;
      if (job === 'ensign')
        tool = piece(cast, (b) =>
          banner(b, [blue, red, gold, jade][(row < -9 ? 0 : row < 0 ? 2 : 1) + (d === 1 ? 1 : 0)], d)
        );
      if (job === 'horn')
        tool = piece(cast, (b) => {
          b.stick([0, 1.444, 0], [0, 1.541, -0.704], 0.019, 'd1a450', 0.052, 8);
          b.stick([0, 1.541, -0.704], [0, 1.571, -0.951], 0.052, gold, 0.154, 10);
          oval(b, 0, 1.571, -0.949, 0.138, 0.138, 0.015, '5a3c1e');
        });
      if (job === 'drummer')
        tool = piece(cast, (b) => {
          b.stick([-0.325, 1.012, 0], [0.325, 1.012, 0], 0.227, red, 0.227, 12);
          for (const i of [-1, 1]) {
            b.stick([0.321 * i, 1.012, 0], [0.355 * i, 1.012, 0], 0.218, ivory, 0.203, 12);
            b.stick([0.211 * i, 1.209, 0], [0.182 * i, 1.35, 0.394], 0.027, '312225');
          }
        });
      ranks.push({ x, row, job, actor, tool });
    }
  }
  return (z, t, moving) => {
    coach(0, z, 0, t, moving);
    mount(0, z - 5.78, 0, t, moving);
    cast.walk(horseman, 0, z - 5.78, PI);
    horseman.actor.platform = 0.731 + 0.018 * moving * cos(2 * t);
    for (const { x, row, job, actor, tool } of ranks) {
      cast.walk(actor, x, z + row, PI, t + row * 0.183, moving);
      if (tool) {
        tool.position.set(
          x + (job === 'ensign' ? 0.248 : 0),
          0.012 * cos(t * 2) * moving,
          z + row - (job === 'drummer' ? 0.429 : 0.134)
        );
        if (job === 'ensign') tool.rotation.z = 0.052 * sin(t * 0.57 + x);
      }
    }
  };
}
function witnesses(cast) {
  const people = [];
  for (const [z, n] of [
    [-5, 14],
    [-24, 8],
    [-69, 6],
    [-78, 6],
    [-110, 9],
    [-137, 9]
  ]) {
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1,
        child = i % 6 === 2;
      const x = side * (4.03 + 0.212 * (i % 4)),
        v = z + 1.06 * (Math.floor(i / 2) - n / 4);
      const f = cast.person(
        [3, 5, 7, 6, 2, 1, 11, 0, 4, 14][i % 10],
        x,
        v,
        -side * 1.53,
        child ? 'child' : 'parent',
        i % 4,
        child ? 0.635 : 1
      );
      people.push({ f, x, v, side });
    }
  }
  return (z) => {
    for (const { f, x, v, side } of people) {
      const step = Math.min(1, Math.max(0, (z - v - 10) * 0.128));
      cast.walk(
        f,
        x + side * 1.381 * step,
        v,
        -side * 1.57 + side * 0.211 * sin(v),
        step * 7,
        step > 0 && step < 1 ? 0.85 : 0
      );
    }
  };
}
const spots = [
  ['한양 출발', 3.7, 3.19, -15, 0.084],
  ['노량 배다리', -46, 2.85, -54, 0.063],
  ['시흥행궁 길목', -73, -3.2, -81, 0.056],
  ['수원 장안문', -103, 3.47, -94, 0.212],
  ['행궁 앞 도착', -133, -3.4, -126, 0.098]
];
const pauses = [
  '창덕궁을 나온 행렬입니다. 금빛 나발과 북을 든 취타대 뒤로 깃발과 가마가 이어집니다.',
  '한강을 건너려고 배를 나란히 묶고 그 위에 판자를 깔았습니다. 난간 너머로 뱃머리가 보입니다.',
  '첫날은 시흥행궁에서 묵었습니다. 이튿날 안양을 지나 지지대고개를 넘어 수원으로 나아갑니다.',
  '장안문은 이미 섰지만 성 전체가 완성된 때는 이듬해인 1796년입니다. 성벽 끝의 나무 비계를 찾아보세요.',
  '정조는 현륭원을 찾고 화성행궁 봉수당에서 어머니의 회갑 잔치를 열었습니다.'
];
export function procession(painting) {
  const trip = route(painting, 'hwaseong', 1795, -146, 19, 6.44, [-64, -28], 3.246);
  const { s, cast, world } = trip;
  build(s);
  const march = company(cast),
    gather = witnesses(cast);
  const end = -134;
  const goal = (i) => {
    const [, z, x, v, pitch] = spots[i];
    return lookout(x, v, 0, z + (i === 0 ? -8.5 : 0), pitch);
  };
  let z = spots[0][1],
    follow = false;
  world.stall = { x: 4, z: -5 };
  return Object.assign(trip, {
    title: '1795년 화성행차',
    hour: 'dawn',
    season: 'spring',
    active: true,
    verse: '배 위에 길이 놓이고/강물 위로 북이 울린다',
    chapters: spots.map((a) => a[0]),
    start: goal(0),
    secondary: '행차 해설',
    read() {
      return (
        '정조 19년 윤2월 9일부터 16일까지, 혜경궁 홍씨의 회갑을 맞아 정조가 어머니를 모시고 화성에 다녀온 여정입니다. 붉은 가마에는 혜경궁이 타셨습니다.\n' +
        pauses[this.index || 0] +
        '\n《원행을묘정리의궤》 반차도와 화성행행도 병풍을 참고해 가는 길과 인원을 줄여 그렸습니다. 병풍 속 한강주교환어도는 돌아오는 길입니다.'
      );
    },
    timeline(t,p) {
      z=Math.max(end,spots[0][1]-1.38*t);
      this.elapsed=t;
      follow=false;
      Object.assign(p,lookout(2.54,z+2.06,0,z-.36,.046));
      this.place(p);
    },
    jump(i, p) {
      z = spots[i][1];
      follow = false;
      this.active = true;
      this.elapsed = (spots[0][1]-z)/1.38;
      Object.assign(p, goal(i));
      this.place(p);
    },
    action(which, p, show) {
      if (which) return show();
      if (z <= end) return this.jump(0, p);
      follow = !follow;
      if (follow) Object.assign(p, lookout(2.54, z + 2.06, 0, z - 0.36, 0.046));
      this.place(p);
    },
    step(dt, p, dx, dz) {
      if(!this.active){this.move(p,dx,dz);return;}
      this.elapsed = Math.min((spots[0][1]-end)/1.38,this.elapsed + dt);
      const previous = z;
      z = Math.max(end, z - dt * 1.38);
      if (dx || dz) follow = false;
      if (follow) p.z += z - previous;
      else this.move(p, dx, dz);
      this.active = z > end;
    },
    place(p) {
      this.index = p.z < -122 ? 4 : p.z < -91 ? 3 : p.z < -65 ? 2 : p.z < -26 ? 1 : 0;
      this.label = '1795 · ' + spots[this.index][0];
      this.primary = z <= end ? '처음부터' : follow ? '여기서 보기' : '따라 걷기';
      this.band = z === end ? null : z - 10.03;
      this.progress = z;
      march(z, (spots[0][1] - z) * 4.61, Number(z > end));
      gather(z);
    }
  });
}
