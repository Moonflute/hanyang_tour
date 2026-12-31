import { sin } from '../geometry.js';
import { timber, crates } from '../time/craft.js';
import { rank, archer, foot } from './company.js';
import { ensemble } from '../life/ensemble.js';
import { ink, frac, navy, red } from './ink.js';

// Short vignettes are kept separate from the navigable road network. The
// streets still contain the original tools, building entrances and junctions.
export function wartime(s) {
  const { town, painting } = s,
    { year: y, key } = town.stop;
  if (town.stop.phase==='warning') return;
  const hot = (y === 1592 && town.stop.phase!=='ash') || ((y === 1597 || y === 1598) && ['busan', 'namwon'].includes(key));
  const rebuilding = y >= 1599 && y < 1610;
  const cold = y === 1627 || y === 1636 || y === 1637;
  if (!cold && (y < 1592 || y >= 1610)) return;
  const b = s.frame();
  if (rebuilding) {
    for (const side of [-1, 1]) {
      for (const z of [-2, 0, 2]) b.stick([side * 6.2, 0, z], [side * 6.2, 4.19, z], 0.087, '834e32');
      for (let j = 0; j < 4; j++) b.box(6.2 * side, 0.81 + j, 0.02, 0.1, 0.14, 5, '9a6346', 'timber');
      b.stick([side * 6.2, 0, -2], [side * 6.2, 4, 2], 0.093, '835d3d');
    }
    timber(b, 5, -4, 5);
    return;
  }
  if (!hot && !cold) {
    for (let j = 0; j < 34; j++) {
      const x = 4 + 2 * s.rand(),
        z = -5 + s.rand() * 7;
      b.stick([x, 0.04, z], [x + s.rand(), 0.06 + s.rand() * 0.41, z + 1], 0.082, '4b3731');
    }
    crates(b, -5.6, -4, 2);
  } else {
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const x = side * (4.3 + j * 0.61);
        b.stick([x, 0, -2], [x, 1.6, -3.3], 0.053, '523726', 0.011);
        b.stick([x, 0, -3.3], [x, 1.6, -2], 0.059, '72533a', 0.011);
      }
  }
  if (hot) {
    for (let j = 0; j < 7; j++)
      b.stick([2.18 + j * 0.19, 0.07, -4.4], [2.86, 0.79, -4.51 + j * 0.04], 0.104, '49312a');
  }
  s.flush();
  const paint = ink(painting, 224);
  const troops =
    hot || cold
      ? rank({ cast: ensemble(painting, town) }, 6, y === 1597 ? { ...foot, coat: '37505a' } : archer, 2, 1)
      : null;
  town.atWar = !!troops;
  town.chronicle = (p, state) => {
    const t = state.peopleTime;
    paint.begin(p);
    if (troops) {
      const z = town.water ? -6 : -8;
      const near = frac(t * 0.043 + 0.091);
      troops(0.41, z + near * 24, 0, 0, t, 0.73, -0.21, true);
      paint.flag(0.41, 0, z + near * 24, 3.46, t, navy, 1.04);
      paint.flag(-4.2, 0, -2.1, 3.84, t + 0.7, cold ? navy : red, 1.07, -1);
    }
    if (hot) {
      if(town.inn) {
        paint.fire(-1.9,4.65,-7.16,t,.81);
        paint.fire(2.62,2.41,-7.6,t+1.2,.92);
      }
      paint.fire(-7.41, 2.52, 1.97, t, 0.92);
      paint.fire(2.75, 0.06, -4.4, t, 0.92);
      paint.fire(6.55, 1.8, -4.09, t + 0.38, 1.37);
      for (let i = 0; i < 5; i++) {
        const v = frac(t * 0.381 + i * 0.134);
        paint.arc(-5 + i * 1.54, 3, -12, 4 - i * 0.71, 1, -1, v, 3.74);
      }
      paint.flash(-3.35, 1.42, -4.68, frac(t / 4.1) * 2, 1.32);
    } else if (!cold)
      for (let j = 0; j < 4; j++)
        paint.smoke(5.16 + 0.3 * sin(j), 0.12, -1, frac(t * 0.139 + 0.25 * j), 1.05);
    paint.end();
  };
}
