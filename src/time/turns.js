// Stops on the small dial are suggestions. The teeth are civil years and the
// map catalogue remains the authority on which places can be visited.
import { at, related, stopsIn, chapters } from './years.js';
import { clearAt, lookout } from '../world/workshop.js';

const sameName = { hanyang: 'seoul', pyeongyang: 'pyongyang', dongnae: 'busan' };
const mainDates = {
  seoul: [
    [1395, '창건'],
    [1446, '새 글'],
    [1500, '시전'],
    [1592, '전란'],
    [1600, '빈 궁터'],
    [1795, '화성 행차'],
    [1865, '중건'],
    [1867, '광화문'],
    [1887, '전등'],
    [1899, '첫 전차'],
    [1919, '만세'],
    [1935, '자동차'],
    [1944, '배급']
  ],
  busan: [
    [1591, '장날'],
    [1592, '전운', 'warning'],
    [1592, '동래성'],
    [1592, '함락 뒤', 'ash'],
    [1600, '다시 짓는 집'],
    [1796, '왜관'],
    [1887, '개항장'],
    [1935, '부두']
  ],
  han: [
    [372, '백제'],
    [475, '고구려'],
    [551, '백제'],
    [553, '신라'],
    [676, '나당전쟁 뒤']
  ],
  suwon: [
    [1590, '옛 읍치'],
    [1592, '전란'],
    [1600, '재건'],
    [1794, '축성'],
    [1795, '원행'],
    [1796, '화성'],
    [1867, '화홍문']
  ]
};
export function localKey(stop) {
  if (stop.epoch) return stop.key;
  const id = sameName[stop.id] ?? stop.id;
  if (related(id).length) return id;
  // Choose from all illustrated sites for the first glance outside the
  // atlas. A fixed reference year would send the entire north to Bongsan.
  const dist = (p) => ((stop.lon - p.lon) * 0.8) ** 2 + (stop.lat - p.lat) ** 2;
  return chapters.reduce((a, b) => (dist(a) < dist(b) ? a : b)).key;
}
function nearest(source, year) {
  const distance = (p) => ((source.lon - p.lon) * 0.8) ** 2 + (source.lat - p.lat) ** 2;
  return stopsIn(year).reduce((a, b) => (distance(a) < distance(b) ? a : b));
}
export function dialStops(stop) {
  const key = localKey(stop);
  const dates = mainDates[key] ?? related(key).map((p) => [p.year, p.name]);
  return dates.map(([year, label, phase]) => ({ stop: at(year, key, phase), label })).filter((a) => a.stop);
}
export function choice(source, year) {
  const key = localKey(source);
  return (
    at(year, key) ??
    (key === 'seoul' ? at(year, 'han') : key === 'han' ? at(year, 'seoul') : null) ??
    nearest(source, year)
  );
}
export function dialStart(stop) {
  if (stop.epoch) return stop;
  const hints = { seoul: 1500, busan: 1591, han: 372 };
  const key = localKey(stop);
  return at(hints[key] ?? 1795, key) ?? related(key).at(-1);
}
// Only compare within the same street plan. Re-evaluate every change from
// the initial anchor, so returning through twenty dates doesn't drift.
export function viewpoint(source, anchor, next) {
  const { stop } = next;
  const same = source.key === stop.key && !!source.shifted === !!stop.shifted;
  if (!same || anchor.z >= 24 || Math.abs(anchor.x) > 29) {
    const point = stop.key === 'seoul' ? lookout(0.68, 16, 0, -10, 0.104) : next.start;
    return {
      point,
      label:
        source.key === stop.key
          ? same
            ? '첫길'
            : '읍치 이동'
          : (sameName[source.id] ?? source.id) === stop.key
            ? '첫길'
            : '다른 고을'
    };
  }
  const minZ = next.water ? -10 : stop.key === 'seoul' ? -49 : -25;
  const safe = (x, z) => z >= minZ && z < 23.7 && x > -29 && x < 22 && clearAt(next, x, z, 0.37);
  if (safe(anchor.x, anchor.z)) return { point: anchor, label: '같은 자리' };
  for (let i = 1; i <= 60; i++) {
    const r = i * 0.24;
    for (let j = 0; j < 32; j++) {
      const x = anchor.x + Math.cos((j * Math.PI) / 16) * r,
        z = anchor.z + Math.sin((j * Math.PI) / 16) * r;
      if (safe(x, z)) return { point: { ...anchor, x, z }, label: '가까운 빈터' };
    }
  }
  return { point: next.start, label: '첫길' };
}
