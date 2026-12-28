import { house } from '../architecture.js';
import { PI, sin, cos } from '../geometry.js';
import { oval } from '../leisure/living.js';
import { sedan } from '../leisure/fair.js';
import { plant, dryWall } from '../world/terrain.js';
import { lookout } from '../world/workshop.js';
import { route, hamlet, hull, piece, post } from './roads.js';

export const rides = [
  ['horse', '말등에 올라', '솔고개와 역참'],
  ['chair', '가마에 앉아', '꽃길과 주막 사이'],
  ['ferry', '나룻배 건너기', '사공과 강 건너기']
];

export function horse(cast) {
  const coat = '88502f',
    mane = '322b29',
    leather = '4c3023',
    gilt = 'edbd63';
  const body = piece(cast, (b) => {
    oval(b, 0, 1.19, 0, 0.356, 0.41, 0.879, coat, 11);
    oval(b, 0, 1.2, 0.56, 0.376, 0.412, 0.42, '7a472b', 9);
    b.stick([0, 1.28, -0.56], [0, 1.97, -0.971], 0.317, coat, 0.152, 10);
    for (let i = 0; i < 10; i++)
      oval(b, 0, 1.54 + 0.054 * i, -0.356 - 0.057 * i, 0.104, 0.139, 0.102, mane, 6);
    oval(b, 0, 1.94, -1.08, 0.188, 0.24, 0.24, coat, 10);
    b.stick([0, 1.94, -1.12], [0, 1.68, -1.445], 0.173, coat, 0.114, 9);
    oval(b, 0, 1.691, -1.435, 0.124, 0.104, 0.117, leather, 8);
    b.stick([0, 1.29, 0.85], [0, 0.35, 1.037], 0.08, mane, 0.135, 8);
    oval(b, 0, 1.533, 0.03, 0.39, 0.143, 0.469, '83382a', 9);
    for (const d of [-1, 1]) {
      b.stick([0.104 * d, 2.076, -1.023], [0.163 * d, 2.309, -0.982], 0.073, coat, 0.009, 6);
      oval(b, 0.169 * d, 1.974, -1.19, 0.033, 0.046, 0.047, '1e1a16');
      oval(b, 0.169 * d, 1.99, -1.225, 0.013, 0.012, 0.012, 'eee5d4');
      oval(b, 0.19 * d, 1.915, -1.056, 0.046, 0.042, 0.041, gilt);
      b.stick([d * 0.129, 2.095, -1.013], [d * 0.179, 1.88, -1.066], 0.023, leather);
      b.stick([d * 0.179, 1.88, -1.066], [d * 0.118, 1.72, -1.412], 0.021, 'ae3727');
      b.stick([d * 0.118, 1.72, -1.412], [d * 0.367, 1.51, -0.653], 0.015, leather);
      b.stick([d * 0.367, 1.51, -0.653], [d * 0.22, 1.86, 0.046], 0.015, leather);
      b.box(0.36 * d, 1.34, 0.047, 0.05, 0.49, 0.68, '255062', 'weave');
      b.box(0.36 * d, 1.113, 0.047, 0.059, 0.05, 0.693, gilt);
    }
  });
  const legs = [];
  for (const d of [-1, 1])
    for (const back of [-1, 1]) {
      const m = piece(cast, (b) => {
        b.stick([0, 0, 0], [0, -0.57, back * 0.079], 0.165, coat, 0.072, 7);
        b.stick([0, -0.57, back * 0.079], [0, -1, 0], 0.073, '583623', 0.055, 6);
        b.turn(
          0,
          -1.106,
          0,
          [
            [0.089, 0],
            [0.08, 0.067],
            [0.057, 0.15]
          ],
          mane,
          'paper',
          6
        );
      });
      legs.push({ m, d, back });
    }
  const shadow = cast.shade(0, 0, 1.38, 2.84);
  return (x, z, yaw, t, pace) => {
    body.position.set(x, 0.018 * pace * cos(2 * t), z);
    body.rotation.y = yaw;
    shadow.position.set(x, 0.024, z);
    shadow.rotation.y = yaw;
    for (const { m, d, back } of legs) {
      const a = 0.33 * pace * sin(t + (back === 1 ? 1.21 : 0) + (d === 1 ? PI : 0));
      const u = 0.207 * d,
        v = 0.568 * back;
      m.position.set(
        x + cos(yaw) * u + sin(yaw) * v,
        1.106 * cos(a) + 0.08 * pace * Math.max(0, -cos(t + (back === 1 ? 1.21 : 0)) * d),
        z + cos(yaw) * v - sin(yaw) * u
      );
      m.rotation.set(a, yaw, 0, 'YXZ');
    }
  };
}

export function litter(cast, royal = false) {
  const coach = piece(cast, (b) => {
    sedan(b, !royal);
    if (royal)
      for (const side of [-1, 1]) {
        b.box(side * 0.59, 1.231, 0, 0.112, 0.11, 5.823, '993526', 'boards');
        b.box(side * 0.63, 1.58, 0, 0.031, 0.125, 1.34, '287775', 'weave');
        for (let j = -3; j <= 3; j++)
          b.stick([side * 0.65, 1.6, j * 0.198], [side * 0.65, 1.39, j * 0.198], 0.023, 'e3b85f', 0.03);
        for (const j of [-1, 1])
          b.stick([0.627 * side, 2.29, j * 0.653], [0.66 * side, 1.85, j * 0.672], 0.019, 'd4a64d', 0.047, 7);
      }
  });
  const men = [];
  for (const x of [-0.744, 0.744])
    for (const z of royal ? [-2.48, -1.41, 1.41, 2.48] : [-1.49, 1.49])
      men.push({ x, z, m: cast.person(royal ? 8 : 7, x, z, PI, 'parent', men.length % 3, 0.95) });
  const shadow = cast.shade(0, 0, 1.96, 4);
  return (x, z, yaw, t, pace) => {
    coach.position.set(x, 0.016 * pace * cos(t * 2), z);
    coach.rotation.y = yaw;
    shadow.position.set(x, 0.026, z);
    shadow.rotation.y = yaw;
    for (const a of men)
      cast.walk(
        a.m,
        x + cos(yaw) * a.x + sin(yaw) * a.z,
        z + cos(yaw) * a.z - sin(yaw) * a.x,
        yaw + PI,
        t + 0.11 * a.z,
        pace
      );
  };
}

function ferry(cast) {
  const boat = piece(cast, (b) => {
    hull(b);
    for (const x of [-0.7, 0.7]) b.box(x, -0.22, -0.61, 0.091, 0.22, 2.56, '8b5639', 'boards');
    b.box(0, -0.141, -0.86, 1.67, 0.126, 0.382, '8d6542', 'timber');
    b.turn(
      0.48,
      -0.31,
      -1.68,
      [
        [0.11, 0],
        [0.181, 0.12],
        [0.117, 0.34],
        [0.13, 0.377]
      ],
      '5c4539',
      'weave',
      9
    );
  });
  const pole = piece(cast, (b) => b.stick([0.12, 1.51, 0], [1.45, -1.94, 0.71], 0.034, '472f21', 0.056, 6));
  const man = cast.person(4, 0.3, 1.36, PI, 'parent');
  return (x, z, yaw, t, pace) => {
    boat.position.set(x, 0.017 * pace * sin(t), z);
    pole.position.set(0.271, 0, z + 1.38);
    pole.rotation.x = 0.35 * sin(t) * pace;
    cast.walk(man, 0.286, z + 1.38, PI + 0.28 * sin(t) * pace);
    man.actor.platform = -0.31;
  };
}

export function outing(painting, key) {
  const afloat = key === 'ferry',
    riding = key === 'horse',
    length = afloat ? 31 : 54;
  const trip = route(painting, key, 1800, -length - 10, 10, 6, afloat ? [-length - 3.2, 3.2] : null);
  const { s, cast } = trip;
  const place = afloat ? ferry(cast) : riding ? horse(cast) : litter(cast);
  if (afloat) {
    for (const i of [-1, 1]) {
      const z = i === 1 ? 4.64 : -length - 4.64;
      s.frame().box(0, 0.008, z, 5.61, 0.107, 3.24, '997658', 'boards');
      for (const j of [-1, 1]) post(s, j * 2.7, z, -j);
      cast.person(2, -2, z, (PI * (1 + i)) / 2, 'parent');
      s.frame(0, i === 1 ? 12 : -length - 12, i === 1 ? PI : 0);
      hamletEnd(s);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const z = -i * 10;
      if (i === 0 || i === 5) hamlet(s, z, 6.98);
      for (const d of [-1, 1]) {
        plant(s, d * (4.7 + s.rand()), z - 3.8, 5.6 + s.rand() * 2, riding ? 'pine' : 'blossom', -d * 0.19);
        if (i > 0 && i < 5) dryWall(s, d * 5.79, z, 9.96, PI / 2, false, 0.819);
        if (i % 2 === 0) post(s, 4.2 * d, z - 0.74, -d);
      }
      cast.person([2, 7, 0, 5, 4, 3][i], i % 2 ? 3.9 : -3.9, z + 1, i % 2 ? -1.43 : 1.43, 'parent');
      s.flush();
    }
  }
  s.flush();
  let z = 0,
    d = 1,
    mounted = true,
    running = true,
    atEnd = false,
    phase = 0;
  const speed = afloat ? 1.85 : riding ? 3.46 : 1.49;
  const pitch = afloat ? -0.316 : riding ? -0.155 : -0.136;
  const board = () => ({ x: 0, z: z + (afloat ? 0.41 * d : 0.035), yaw: d === 1 ? 0 : PI, pitch });
  const land = () =>
    afloat
      ? lookout(-1.27, z + 4.76 * (z === 0 ? 1 : -1), 0, z, -0.277)
      : lookout(2.64, z + 1.33, 0, z, -0.212);
  return Object.assign(trip, {
    start: board(),
    title: rides.find((r) => r[0] === key)[1],
    notes: afloat
      ? '나루에 닿으면 내려서 강변을 거닐 수 있습니다.'
      : '시선을 돌려 풍경을 보거나 멈춰 내려 보세요.',

    place() {
      this.mounted = mounted;
      this.active = running;
      this.lift = mounted ? (afloat ? -0.683 : riding ? 0.787 : 0.331) : 0;
      this.label =
        this.title +
        ' · ' +
        (afloat
          ? z < -length * 0.5
            ? '건너나루'
            : '첫 나루'
          : z < -length * 0.75
            ? '역참'
            : z < -11
              ? '고갯길'
              : '주막');
      this.primary = mounted
        ? running
          ? '멈추기'
          : atEnd
            ? '돌아가기'
            : '출발'
        : afloat
          ? '배 타기'
          : riding
            ? '말 타기'
            : '가마 타기';
      this.secondary = mounted ? (afloat && z !== 0 && z !== -length ? '나루로' : '내리기') : '길잡이';
      place(0, z, d === 1 || afloat ? 0 : PI, phase, running ? 1 : 0);
    },
    action(which, p, show) {
      if (which === 1 && !mounted) return show();
      if (which === 1 && afloat && z !== 0 && z !== -length) {
        z = d === 1 ? -length : 0;
        p.z = board().z;
        atEnd = true;
        running = false;
      } else if (which === 1) {
        if (afloat) {
          atEnd = true;
          d = z === 0 ? -1 : 1;
        }
        mounted = running = false;
        Object.assign(p, land());
      } else if (!mounted) {
        mounted = true;
        Object.assign(p, board());
      } else if (atEnd) {
        atEnd = false;
        running = true;
        d *= -1;
        Object.assign(p, board());
      } else running = !running;
      this.place();
    },
    step(dt, p, dx, dz) {
      this.elapsed += dt;
      if (!mounted) this.move(p, dx, dz);
      else if (running) {
        z = Math.min(0, Math.max(-length, z - d * speed * dt));
        phase += dt * (afloat ? 1.64 : riding ? 6.63 : 4.26);
        if (z === 0 || z === -length) {
          running = false;
          atEnd = true;
        }
        p.z = z + (afloat ? 0.41 * d : 0.035);
      }
      this.active = running;
    }
  });
}
function hamletEnd(s) {
  // Face both landings towards the river.
  house(s, 9, '酒', 3.34, 4.98, { plain: true });
}
