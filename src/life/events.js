import { PI, sin } from '../geometry.js';
import { lookout } from '../world/workshop.js';
import { house } from '../architecture.js';
import { railway } from '../time/city.js';
import { route, piece, hull, post } from './roads.js';
import { procession, banner } from './procession.js';

export const moments = [
  ['hwaseong', '정조의 화성행차', '1795년 · 한양에서 노량을 건너 수원까지'],
  ['streetcar', '종로의 첫 전차', '1899년 · 한성'],
  ['envoy', '통신사 뱃길', '1711년 · 부산포']
];
function junk(b) {
  hull(b, 11.35, 3.23, -0.17);
  for (const d of [-1, 1]) {
    b.box(d * 1.42, 0.188, 0, 0.14, 0.524, 5.87, '783429', 'boards');
    for (let j = -3; j <= 3; j++) {
      b.box(d * 1.42, 0.642, j * 0.94, 0.089, 0.509, 0.089, '833c31');
      b.stick([d * 1.37, 0.28, j * 0.74], [d * 2.84, -1.1, j * 0.74 - 0.41], 0.047, '593927', 0.079, 6);
    }
    b.box(d * 1.42, 0.87, 0, 0.099, 0.1, 5.924, '322825');
    b.stick([0, 7, -1.08], [d * 1.43, 0.56, 2.87], 0.027, '66402c');
    b.stick([0, 6, -1.08], [d * 0.71, 0.21, -4.91], 0.023, '66402c');
    b.frame(d * 1.36, 2.48);
    banner(b, d === 1 ? 'c14425' : '345571', d, 4.91);
    b.frame();
  }
  b.box(0, 0.686, 1.68, 2.356, 1.31, 2.55, '986645', 'boards');
  b.box(0, 1.41, 1.68, 2.879, 0.21, 3.01, '334644', 'roof');
  b.stick([0, -0.09, -1.08], [0, 8.34, -1.08], 0.124, '653a24', 0.066, 8);
  const p = (side, i) => [side * (2.084 - 0.056 * i), 1.93 + 0.576 * i, -1.19 - 0.88 * sin(0.314 * i)];
  for (let j = 0; j <= 10; j++) {
    if (j < 10) b.quad(p(1, j), p(-1, j), p(-1, j + 1), p(1, j + 1), j % 2 ? 'e5d2a7' : 'eadabc', 'weave');
    b.stick(p(-1, j), p(1, j), 0.038, '976a42');
  }
}
function quay(trip) {
  const { s, world, cast } = trip;
  world.coast = true;
  for (let i = -2; i <= 2; i++) {
    s.frame(i * 7.94, 8.358, PI);
    house(s, 7.88, null, 3.16, 4.6, { simple: true });
    s.flush();
  }
  for (const side of [-1, 1]) {
    const b = s.frame(side * 7.88, -0.74);
    b.box(0, -0.124, 0, 3.97, 0.38, 8.22, '87633d', 'boards');
    for (let j = 0; j < 6; j++)
      b.box(side * 1.77, -0.25, 2.3 - j * 1.2, 0.211, 1.83, 0.216, '594131', 'timber');
    post(s, side * 5.88, 1, -side);
  }
  s.flush();
  for (let i = 0; i < 14; i++)
    cast.person(
      [5, 4, 3, 1, 7, 8, 6][i % 7],
      (i % 2 ? 1 : -1) * (3.8 + Math.floor(i * 0.5) * 1.06),
      0.43 + s.rand(),
      PI + 0.035 * i,
      'parent'
    );
  const ships = [0, 1, 2].map((i) => {
    const ship = piece(cast, junk);
    const crew = cast.person(8, 0, 0, 0, 'ensign', 1, 0.92);
    return (t) => {
      const x = -1.02 + t * 0.284 + (i === 1 ? 10 : i === 2 ? -9 : 0),
        z = -7.1 - i * 6.3 - t * 0.955,
        y = 0.045 * sin(t * 1.43 + i);
      ship.rotation.y = -0.257;
      ship.position.set(x, y, z);
      cast.walk(crew, x + 0.76, z + 3.69, -0.16);
      crew.actor.platform = y + 0.091;
    };
  });
  return (t) => {
    for (const sail of ships) sail(t);
  };
}
function railwayDay(trip) {
  const { s, world, cast } = trip;
  railway(s, 0, true);
  world.transport.controlled = true;
  for (const d of [-1, 1])
    for (let i = -3; i <= 3; i++) {
      s.frame(i * 8.79, 8.7 * d, d === 1 ? PI : 0);
      house(s, 8.69, [null, '藥', '布', '茶', null][i + 2] ?? null, 3.3, 5.2, { simple: true });
      s.flush();
    }
  const walkers=[];
  for (let i = 0; i < 17; i++) {
    const d = i % 3 === 1 && Math.abs(i - 8) > 3 ? 1 : -1,
      x = (i - 8) * 1.777;
    const f=cast.person([1, 5, 3, 7, 6, 0, 2][i % 7], x, d * (3.21 + s.rand() * 1.17), d === 1 ? PI : 0, 'parent');
    walkers.push([f,x,d,f.actor.z]);
  }
  for (const x of [-11.3, 11.3]) {
    const b = s.frame(x, -3.17);
    banner(b, '9a3326', 1, 4.23);
    s.block(0, 0, 0.23, 0.23);
  }
  s.flush();
  const riders = [-1.84, -0.46, 0.73, 1.88].map((x, i) => ({
    x,
    f: cast.person([2, 6, 5, 3][i], x, 0, 0, 'parent', i, 0.89)
  }));
  return (t) => {
    const x = -17 + t * 1.86;
    world.transport.car.position.x = x;
    for(const [f,u,d,z] of walkers){
      const approach=Math.min(1,Math.max(0,(x-u+7)/6));
      const q=Math.sin(approach*PI/2);
      cast.walk(f,u+.32*q,z-d*q*.77,(d===1?PI:0)+d*.43*Math.tanh((u-x)*.21),t*4.84,Math.sin(approach*PI)*.72);
    }
    for (const { f, x: u } of riders) {
      cast.walk(f, x + u, 0.58, 0);
      f.actor.platform = 0.982;
    }
  };
}

export function historyScene(painting, key) {
  if (key === 'hwaseong') return procession(painting);
  const tram = key === 'streetcar';
  const trip = tram
    ? route(painting, key, 1899, 1.82, 7.62, 16)
    : route(painting, key, 1711, -0.07, 7, 13, [-68, 0]);
  const animate = tram ? railwayDay(trip) : quay(trip);
  const start = tram ? lookout(-1.71, 6.73, -6.62, 0, 0.067) : lookout(3.278, 4.21, 0, -8, 0.151);
  const duration = tram ? 18.28 : 27;
  const event = Object.assign(trip, {
    title: tram ? '종로의 첫 전차' : '통신사 뱃길',
    label: tram ? '1899 · 한성 종로' : '1711 · 부산포',
    hour: tram ? 'day' : 'dawn',
    season: tram ? 'spring' : 'summer',
    verse: tram ? '종 치는 소리에/갓 쓴 이 돌아보네' : '돛에 담긴 바람/소식인 듯 멀어진다',
    notes: tram
      ? '1899년 5월 한성에 전차가 다니기 시작했습니다. 서대문에서 종로를 거쳐 청량리까지 이어졌지요. 전깃줄을 따라 천천히 시선을 돌려 보세요.\n국사편찬위원회 《신편 한국사》 전차·전기사업을 토대로 종로의 한 구간을 그렸습니다.'
      : '1711년 조선은 에도 막부에 통신사를 보냈습니다. 부산에서 바다를 건너 대마도를 거치는 먼 여정이었습니다. 사절단은 글과 그림도 주고받았습니다.\n신묘년 사행에 참여한 임수간의 《동사일기》가 전합니다. 배의 수와 돛을 올리는 모습은 간추려 그렸습니다.',
    start,
    secondary: '현장 해설',
    active: true,
    action(which, p, show, sound) {
      if (which) return show();
      if (this.elapsed >= duration) {
        this.elapsed = 0;
        this.active = true;
        Object.assign(p, start);
        sound.effect(tram ? 'tram' : 'harbor', 0.32);
      } else this.active = !this.active;
      this.place();
    },
    step(dt, p, dx, dz) {
      if (this.active) this.elapsed = Math.min(duration, this.elapsed + dt);
      this.move(p, dx, dz);
      if (this.elapsed >= duration) this.active = false;
    },
    place() {
      animate(this.elapsed);
      this.primary = this.elapsed >= duration ? '다시 보기' : this.active ? '멈춰 보기' : '이어 보기';
    }
  });
  return event;
}
