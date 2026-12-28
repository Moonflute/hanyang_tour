import { random } from '../art.js';

export function inscription(stop) {
  const { epoch, key, year } = stop;
  const court = {
    1446: '훈민정음을 펴낸 해, 궁 앞에 관청이 늘어섰다.',
    1590: '임진왜란을 두 해 앞둔 한양의 경복궁이다.',
    1600: '불에 탄 전각 자리에 주춧돌과 그을린 기둥이 남았다.',
    1796: '두 세기가 흐른 궁터에 풀이 자랐다. 임금은 창덕궁에 머물렀다.',
    1867: '경복궁이 중건되었다. 고종은 이듬해 이곳으로 옮겨 온다.',
    1887: '건청궁 일대에 전등이 켜진 해다.',
    1900: '1899년에 개통한 한성 전차가 종로를 달린다.',
    1919: '탑골공원에서 만세 소리가 번져 나갔다.',
    1935: '총독부 청사가 궁 앞을 가로막고 광화문은 동쪽으로 옮겨졌다.',
    1944: '전시 동원과 물자 통제가 거리의 일상을 바꾸었다.'
  };
  return {
    poem: epoch.poem?.split('/').join('  ·  ') ?? epoch.title,
    detail: stop.modelYear ? stop.landmark : (key === 'seoul' && court[year]) || epoch.history.split('. ')[0].replace(/\.$/, '') + '.'
  };
}

// A single low-resolution canvas paints real bristle tracks over both scenes.
// No retained screenshot or second render target is needed between journeys.
export function passage(veil, stop, animated) {
  const show = !!stop.epoch && animated;
  veil.classList.toggle('wash', show);
  const canvas = veil.querySelector('canvas');
  const detail = veil.querySelector('p');
  if (!show) {
    detail.textContent = '';
    return null;
  }
  const info = inscription(stop);
  detail.textContent = info.detail;
  veil.querySelector('small').textContent = info.poem;
  const ctx = canvas.getContext('2d'),
    rng = random(stop.year);
  const w = (canvas.width = Math.ceil(620 * Math.min(1, innerWidth / innerHeight)));
  const h = (canvas.height = Math.ceil(620 * Math.min(1, innerHeight / innerWidth)));
  const tracks = Array.from({ length: 62 }, (_, i) => [(i * h) / 60, rng() * 0.33, rng() * 21, rng() * 4]);
  ctx.fillStyle = '#f7f0dd';
  ctx.fillRect(0, 0, w, h);
  const start = performance.now();
  let out = 0,
    frame = 0;
  function paint(now) {
    if (!veil.classList.contains('wash')) return;
    const k = out ? (now - out) / 810 : (now - start) / 760;
    if (!out) {
      ctx.fillStyle = '#f7f0dd';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalCompositeOperation = out ? 'destination-out' : 'source-over';
    for (const [y, stagger, step, bend] of tracks) {
      const progress = Math.max(0, Math.min(1, (k - stagger) * 1.8));
      for (let j = 0; j < 3; j++) {
        const z = y + h * 0.008 * j;
        ctx.strokeStyle = out ? '#000' : j ? '#654e3523' : '#61493814';
        ctx.lineCap = 'round';
        ctx.lineWidth = h * (out ? 0.055 : 0.012) * (j === 1 ? 0.5 : 1);
        ctx.beginPath();
        const startX = out ? w + 8 : -20;
        ctx.moveTo(startX, z);
        const end = progress * (w + 45 + step);
        for (let i = 0; i <= end; i += 11)
          ctx.lineTo(startX + i * (out ? -1 : 1), z + (out ? 1 : 2.4) * Math.sin(i * 0.013 + bend));
        ctx.stroke();
      }
    }
    if (k < 1) frame = requestAnimationFrame(paint);
    else if (out) {
      veil.classList.remove('wash', 'open');
      canvas.width = canvas.height = 1;
    }
  }
  frame = requestAnimationFrame(paint);
  return () => {
    cancelAnimationFrame(frame);
    veil.classList.add('reveal');
    out = performance.now();
    frame = requestAnimationFrame(paint);
  };
}
