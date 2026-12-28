import { PI, TAU, sin, cos } from '../geometry.js';
import { lookout } from '../world/workshop.js';
import { house, lantern } from '../architecture.js';
import { plant } from '../world/terrain.js';
import { oval } from '../leisure/living.js';
import { piece, route, post } from './roads.js';

const customs = {
  yut: [
    '설날',
    '새해 첫 윷놀이',
    'day',
    'winter',
    '윷 던지기',
    '정초에 둘러앉아 윷가락을 던지고 말을 옮기던 놀이입니다. 평평한 쪽이 위를 향한 개수에 따라 도·개·걸·윷, 모두 둥근 면이면 모입니다.',
    '눈 내린 마당에/웃음소리 먼저 온다'
  ],
  moonfire: [
    '정월대보름',
    '달집과 첫 보름달',
    'night',
    'winter',
    '소원 빌기',
    '새해 첫 보름달이 뜨면 짚과 솔가지로 쌓은 달집에 불을 놓고 한 해의 풍년과 무탈함을 빌었습니다. 마을마다 달집을 쌓고 태우는 방식이 달랐습니다.',
    '둥근 달이 뜨거든/내 마음도 둥글기를'
  ],
  lotus: [
    '초파일',
    '연등 아래 밤마실',
    'night',
    'spring',
    '연등 켜기',
    '음력 사월 초파일에는 부처가 오신 날을 기리며 등을 밝힙니다. 연꽃 모양의 등은 맑은 마음과 지혜의 빛을 담습니다.',
    '꽃마다 불을 켜니/밤길도 봄이로다'
  ],
  swing: [
    '단오',
    '그네와 씨름 한판',
    'day',
    'summer',
    '그네 타기',
    '음력 오월 초닷새, 나뭇가지에 두 줄을 매어 그네를 뛰고 모래판에선 샅바를 잡고 힘과 재주를 겨뤘습니다. 그네에서는 시선을 자유롭게 돌릴 수 있습니다.',
    '발끝에 바람을 걸고/새 잎을 스쳐 간다'
  ],
  harvest: [
    '한가위',
    '보름달 아래 강강술래',
    'night',
    'autumn',
    '함께 돌기',
    '서남해안 일대에서는 한가위 같은 명절 밤에 여성들이 손을 잡고 둥글게 돌며 노래와 놀이를 이어 갔습니다. 바깥 고리를 따라 한 바퀴 걸어 보세요.',
    '손에 손을 포개니/달이 한 바퀴 돈다'
  ]
};
export const holidays = Object.entries(customs).map(([key, [name, desc]]) => [key, name, desc]);
const ivory = 'f8e7ba',
  red = 'b0362a',
  wood = '633722';
function courtyard(trip, key) {
  const { s, cast } = trip;
  const night = customs[key][2] === 'night';
  for (const side of [-1, 1]) {
    s.frame(side * 6, -9.11);
    house(s, 9.77, null, 3.1, 4.72, { simple: true });
    s.frame(side * 9.64, 1, (-PI / 2) * side);
    house(s, 8.38, null, 3.1, 4.72, { simple: true });
    s.flush();
    for (const z of [-5.38, 5.38]) {
      plant(
        s,
        side * 7.82,
        z,
        5.83 + s.rand() * 2,
        key === 'lotus' ? 'blossom' : key === 'harvest' ? 'maple' : 'pine'
      );
      post(s, side * 6.46, z, -side);
    }
    if (night) {
      const b = s.frame();
      for (let i = -2; i <= 2; i++) (b.lamps ??= []).push([side * 3.45, 1.49, i * 2.01, 0.234]);
    }
    s.flush();
  }
  for (let i = 0; i < 10; i++) {
    if(key==='harvest'&&i%3!==0)continue;
    const d = i % 2 === 0 ? 1 : -1;
    cast.person(
      [3, 1, 5, 7, 6, 11, 15, 4, 0, 3][i],
      d * (4.77 + s.rand() * 0.8),
      Math.floor(i / 2) * 1.32 - 3.07,
      -d * 1.45,
      i === 1 || i === 8 ? 'child' : 'parent',
      i % 3,
      i === 1 || i === 8 ? 0.68 : 1
    );
  }
}
function yut({ s, cast }) {
  const b = s.frame();
  b.box(0, 0.037, 0, 2.57, 0.064, 2.34, 'd5b57b', 'weave');
  for (const d of [-1, 1]) {
    b.box(0, 0.076, d * 1.08, 2.49, 0.02, 0.055, red);
    b.box(d * 1.193, 0.076, 0, 0.072, 0.02, 2.16, red);
    cast.person(d === 1 ? 7 : 3, d * 1.29, -0.12, -d * 1.41, 'child', +(d === 1), 0.698);
  }
  cast.person(5, -0.21, -1.49, 0, 'parent');
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20;
    b.flat(
      0.779 * sin(a),
      0.079,
      0.779 * cos(a),
      i % 5 === 0 ? 0.144 : 0.087,
      i % 5 === 0 ? 0.144 : 0.087,
      '584031',
      'disc'
    );
  }
  for (let i = -2; i <= 2; i++)
    for (const d of [-1, 1]) b.flat(i * 0.189, 0.081, d * i * 0.189, 0.079, 0.079, '584031', 'disc');
  s.flush();
  const sticks = Array.from({ length: 4 }, (_, i) =>
    piece(
      cast,
      (b) => {
        b.box(0, 0, 0, 0.092, 0.04, 0.412, 'd29349', 'timber');
        b.stick([0, -0.013, -0.202], [0, -0.013, 0.202], 0.046, '854a24', 0.046, 10);
        for (let k = -1; k <= 1; k++)
          for (const q of [-1, 1])
            b.stick([-0.031, 0.024, 0.13 * k - 0.033 * q], [0.031, 0.024, 0.13 * k + 0.033 * q], 0.006, red);
      },
      (i - 1.5) * 0.19,
      0,
      0.151
    )
  );
  let faces = [1, 0, 1, 1],
    last = -9;
  return {
    start: lookout(0.31, 2.19, 0, 0, -0.505),
    active: false,
    action() {
      if (this.elapsed - last < 1.04) return;
      last = this.elapsed;
      this.active = true;
      this.label = '설날 · 윷놀이';
      faces = sticks.map(() => +(Math.random() > 0.5));
    },
    place(t) {
      const f = Math.min(1, (t - last) / 1.04);
      for (const [i, m] of sticks.entries()) {
        const v = 4 * f * (1 - f);
        m.position.set(
          (i - 1.5) * 0.192 + 0.02 * sin(i),
          0.151 + (1.26 + i * 0.142) * v,
          0.42 * (1 - f) + 0.11 * sin(i * 1.862)
        );
        m.rotation.set(f * PI * (4 + i * 2), sin(i * 5 + 0.491) * 0.217, f * PI * (faces[i] ? 4 : 5));
      }
      if (f === 1 && this.active) {
        this.active = false;
        this.sound?.effect('mallet', 0.49);
        this.label =
          '설날 · ' + ['모가', '도가', '개가', '걸이', '윷이'][faces.reduce((a, c) => a + c)] + ' 나왔어요';
      }
    }
  };
}
function moonfire({ s, cast, world }) {
  const b = s.frame();
  for (let i = 0; i < 22; i++) {
    const a = (i * TAU) / 22;
    b.stick(
      [1.08 * sin(a), 0, 1.08 * cos(a)],
      [0.089 * sin(a), 2.74, 0.089 * cos(a)],
      0.104,
      i % 2 ? '805133' : 'bc803f',
      0.043,
      6,
      'timber'
    );
    if (i % 3 === 1) b.panel(0.829 * sin(a), 0.617, 0.829 * cos(a), 0.161, 0.414, ivory);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    b.stick(
      [0.743 * sin(a), 0.911, 0.743 * cos(a)],
      [0.743 * sin(a + 0.524), 0.911, 0.743 * cos(a + 0.524)],
      0.031,
      ivory
    );
  }
  s.block(0, 0, 2.47, 2.47);
  for (const d of [-1, 1]) {
    cast.person(d === 1 ? 5 : 0, d * 2.34, -0.53, -d * 1.22, 'parent');
    for (const j of [-1, 1]) (b.lamps ??= []).push([d * 0.92, 1.055, j * 0.927, 0.382]);
  }
  s.flush();
  world.tableLamp = [0, 1.94, 0, 0.534];
  const fire = Array.from({ length: 10 }, (_, i) =>
    piece(
      cast,
      (b) => {
        const r = i > 7 ? 0.57 : 0.278;
        for (let j = 0; j < 6; j++) {
          const a = (TAU * j) / 6;
          const v = [0, 0.075, 0],
            u = [r * cos(a), 0.476, r * sin(a)],
            w = [r * cos(a + 1.047), 0.475, r * sin(a + 1.047)];
          const tip = [0.123 * sin(i), 1.51 + 0.3 * sin(j * 4.8 + i), 0.136 * cos(j)];
          b.tri(v, u, w, 'ff8424', 'lantern');
          b.tri(u, w, tip, 'fff1a2', 'lantern');
        }
      },
      i > 7 ? 0 : 0.969 * sin(i * 0.7854),
      i > 7 ? 0 : 0.969 * cos(i * 0.7854),
      i > 7 ? 1.34 : 0
    )
  );
  const embers = piece(cast, (b) => {
    for (let i = 0; i < 23; i++)
      b.panel(s.rand() * 1.52 - 0.78, s.rand() * 2.5, s.rand() - 0.47, 0.037, 0.083, 'ff9b43', 'lantern');
  });
  let wish = -6;
  return {
    start: lookout(-4.15, 4.47, 0, 0, 0.126),
    active: true,
    action() {
      wish = this.elapsed;
      this.sound?.effect('woodbell', 0.47);
      this.label = '달집 앞 · 무사태평을 빌며';
    },
    place(t) {
      const lift = Math.max(0, 1 - (t - wish) * 0.31);
      for (const [i, m] of fire.entries()) {
        m.scale.y = 0.811 + 0.201 * sin(t * 4.143 + 2 * i) + 0.36 * lift;
        m.rotation.z = 0.12 * sin(t * 3.43 - i);
      }
      embers.rotation.y = t * 0.341;
      embers.position.y = 1.59 + 0.56 * sin(t * 1.531) + lift * 2.4;
    }
  };
}
function thread({ s, cast, world }) {
  for (const z of [-6.51, -2.41, 1.74, 5.91]) {
    const b = s.frame();
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.43,
        y = 3.31 + 0.058 * i * i;
      if (i < 4) b.stick([x, y + 0.58, z], [x + 1.43, 3.89 + 0.058 * (i + 1) ** 2, z], 0.021, wood);
      lantern(b, x, y, z, 0.21);
      for (let j = 0; j < 5; j++) {
        const a = j * 1.257;
        oval(
          b,
          x + 0.167 * cos(a),
          y - 0.079,
          z + 0.167 * sin(a),
          0.137,
          0.19,
          0.129,
          (i + j) % 2 ? 'c54b53' : 'f78d77',
          5
        );
      }
      b.stick([x, y - 0.23, z], [x, y - 0.486, z], 0.012, red, 0.034, 6);
    }
    s.flush();
  }
  const a = piece(cast, (b) => {
    lantern(b, 0, 0, 0, 0.291);
    for (let i = 0; i < 8; i++) {
      const t = (TAU * i) / 8;
      oval(b, 0.294 * cos(t), -0.12, 0.294 * sin(t), 0.17, 0.254, 0.16, i % 2 ? 'd24158' : 'f58565', 7);
    }
    b.stick([0, -0.3, 0], [0, -0.64, 0], 0.012, red, 0.039, 6);
  });
  const folks = [];
  for (let i = 0; i < 5; i++) {
    const f = cast.person([6, 5, 15, 2, 0][i], 0, 0, 0, 'parent');
    const m = piece(cast, (b) => {
      lantern(b, 0, 0, 0, 0.139);
      b.stick([0, 0.18, 0], [0, 0.387, 0], 0.016, wood);
    });
    folks.push({ f, m });
  }
  let kindled = -21,
    px = 0,
    pz = 0;
  a.visible = false;
  return {
    active: true,
    start: lookout(0.394, 5.22, 0, 0, 0.174),
    action(p) {
      kindled = this.elapsed;
      px = p.x + 2.14 * sin(p.yaw);
      pz = p.z - 2.14 * cos(p.yaw);
      this.sound?.effect('woodbell', 0.49);
      this.primary = '다시 밝히기';
    },
    place(t, p) {
      a.visible = t - kindled < 11;
      if (a.visible) {
        const y = 1.43 + 1.811 * Math.min(1, (t - kindled) / 4);
        a.position.set(px, y, pz);
        world.tableLamp = [a.position.x, y, a.position.z, 0.301];
      } else world.tableLamp = null;
      for (const [i, { f, m }] of folks.entries()) {
        const u = t * 0.224 + i * 1.257,
          x = 2.79 * sin(u),
          z = 3.811 * cos(u);
        cast.walk(f, x, z, PI * 0.5 + u, u * 17, 0.72);
        m.position.set(x + 0.38 * cos(u) - 0.182 * sin(u), 0.917, z - 0.38 * sin(u) - 0.182 * cos(u));
      }
    }
  };
}
function swing({ s, cast }) {
  const b = s.frame();
  for (const d of [-1, 1]) {
    b.stick([0.98 * d, 0, 0], [0.98 * d, 4.834, 0], 0.114, wood, 0.15, 7, 'timber');
    s.block(0.98 * d, 0, 0.25, 0.25);
  }
  b.box(0, 4.635, 0, 2.637, 0.23, 0.218, wood, 'timber');
  b.flat(-3.787, 0.013, -3.857, 5.5, 5.5, 'dbb57c', 'disc');
  s.flush();
  const rope = piece(
    cast,
    (b) => {
      for (const d of [-1, 1]) b.stick([d * 0.419, 0, 0], [d * 0.419, -4.353, 0], 0.026, '995d27');
      b.box(0, -4.326, 0, 1.042, 0.093, 0.4, '9a5a2c', 'timber');
    },
    0,
    0,
    4.62
  );
  const child = cast.person(3, 0, 0, 0, 'child', 1, 0.721);
  child.actor.platform = 0.338;
  const wrestlers = [-1, 1].map((d) =>
    cast.person(7, -3.78 + 0.481 * d, -3.857, -PI * 0.5 * d, 'ssireum', +(d === 1))
  );
  const start = lookout(1.074, 4.531, -0.673, 0, 0.091);
  let aboard = false,
    angle = 0;
  return {
    start,
    active: true,
    action(p) {
      aboard = !aboard;
      this.mounted = aboard;
      this.primary = aboard ? '그네 내리기' : '그네 타기';
      Object.assign(p, aboard ? lookout(0, 0, -0.44, -3.55, -0.19) : start);
    },
    place(t, p) {
      angle = 0.39 * sin(t * 1.509);
      rope.rotation.x = angle;
      const z = -4.326 * sin(angle),
        y = 4.326 * (1 - cos(angle));
      cast.walk(child, aboard ? 1.813 : 0, aboard ? 1.2 : z, aboard ? -1.85 : 0);
      child.actor.platform = aboard ? 0 : 0.344 + y;
      this.lift = aboard ? 0.039 + y : 0;
      if (aboard) p.z = z;
      for (const [i, f] of wrestlers.entries()) {
        const a = 0.762 * sin(t * 1.21) + PI * i;
        cast.walk(f, -3.78 + 0.412 * cos(a), -3.857 + 0.412 * sin(a), -PI / 2 - a, t * 4, 0.297);
      }
    }
  };
}
function harvest({ cast, s }) {
  const n = 16,
    r = 2.431;
  const ring = Array.from({ length: n }, (_, i) =>
    cast.person([0, 6, 3, 15][i % 4], 0, 0, 0, 'circle', i % 5, 0.95 + (i % 4) * 0.022)
  );
  for (let j = 0; j < 8; j++) {
    const a = (TAU * (j + 0.5)) / 8;
    const b = s.frame(4.18 * cos(a), 4.18 * sin(a));
    b.stick([0, 0, 0], [0, 1.6, 0], 0.041, wood);
    lantern(b, 0, 1.15, 0, 0.21);
  }
  s.flush();
  let inside = false,
    began = 0;
  const start = lookout(-4.393, 4.639, 0, 0, 0.061);
  return {
    start,
    active: true,
    action(p) {
      inside = !inside;
      this.mounted = inside;
      this.primary = inside ? '그만 돌기' : '함께 돌기';
      if (!inside) Object.assign(p, start);
      else {
        began = this.elapsed;
        p.pitch = 0.051;
      }
    },
    place(t, p) {
      for (const [i, f] of ring.entries()) {
        const a = (TAU * i) / n - 0.361 * t;
        cast.walk(f, r * sin(a), r * cos(a), a + PI, t * 4.56 + i * 0.064, 0.556);
      }
      if (inside) {
        const a = 0.361 * (t - began);
        Object.assign(p, { x: -3.57 * sin(a), z: 3.57 * cos(a), yaw: a });
        if (a >= TAU) {
          inside = this.mounted = false;
          this.primary = '함께 돌기';
          Object.assign(p, start);
        }
      }
    }
  };
}
const stage = { yut, moonfire, lotus: thread, swing, harvest };
export function festival(painting, key) {
  const [name, desc, hour, season, primary, notes, verse] = customs[key];
  const trip = route(painting, key, 1820, -7.93, 7.674, 7.02);
  courtyard(trip, key);
  const play = stage[key](trip);
  return Object.assign(trip, {
    title: name,
    label: name + ' · ' + desc,
    hour,
    season,
    primary,
    notes,
    verse,
    secondary: '풍속 해설',
    start: play.start,
    active: play.active,
    step(dt, p, dx, dz) {
      if (this.active) this.elapsed += dt;
      if (!this.mounted) this.move(p, dx, dz);
      else this.place(p);
    },
    action(which, p, show, sound) {
      if (which) return show();
      this.sound = sound;
      play.action.call(this, p);
    },
    place(p) {
      play.place.call(this, this.elapsed, p);
    }
  });
}
