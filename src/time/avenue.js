import { InkBatch, PI, cos, sin } from '../geometry.js';
import { ensemble } from '../life/ensemble.js';
import { litter } from '../life/rides.js';
import { prop } from '../leisure/living.js';
import { banner, sides, timber, platform, wood, red, soot } from './craft.js';

export function buildingYear(y) {
  return (y >= 1392 && y <= 1395) || y === 1865 || y === 1866;
}

// A raised timber skeleton, a hand winch and heaps of rafters. Keep the
// centre bay open all the way from the street to the second platform.
export function framing(s, year) {
  const late = year >= 1865,
    hewn = late ? 'b57542' : '965b32';
  for (const z of [-11, -37]) {
    platform(s, 0, z, 18, 6, 0.28, 2);
    const b = s.frame(0, z);
    const height = z === -11 ? 6.7 : 8.1;
    for (let j = -3; j <= 3; j++) {
      const x = 2.63 * j;
      if (!j) continue;
      for (const d of sides) {
        const r = d * 2.1;
        b.turn(
          x,
          0.28,
          r,
          [
            [0.41, 0],
            [0.36, 0.25],
            [0.29, 0.32]
          ],
          '978874',
          'stone',
          8
        );
        b.stick([x, 0.57, r], [x, height, r], 0.237, hewn, 0.206, 8, 'timber');
        for (let h = height - 1; h <= height + 0.1; h += 0.4)
          b.box(x, h, r, 0.6 + (h - height + 1) * 0.37, 0.17, 0.59, late ? red : wood, 'timber');
        s.block(x, r, 0.65, 0.65);
      }
      b.box(x, height, 0, 0.34, 0.35, 5.48, wood, 'timber');
      if (j < 0 || late)
        for (const d of sides)
          b.stick([x, height + 1.99, 0], [x, height + 0.13, d * 3.52], 0.16, hewn, 0.12, 6, 'timber');
    }
    for (const d of sides) {
      b.box(0, height - 0.42, 2.1 * d, 17.4, 0.38, 0.37, wood, 'timber');
      for (let j = 0; j <= 4; j++) {
        const x = d * (1.6 + j * 1.96);
        b.stick([x, 0, 3.35], [x, height + 0.53, 3.35], 0.093, '917247', 0.078, 6, 'timber');
        for (let i = 1; i < 4; i++) {
          const y = (i * height) / 4;
          if (!j) b.box(5.5 * d, y, 3.24, 8.36, 0.12, 0.51, 'b28d5a', 'boards');
          if (j !== 4) b.stick([x, y, 3.36], [x + 1.96 * d, y - height / 4, 3.36], 0.054, '8f6944');
          for (let k = 0; k < 3; k++)
            b.turn(
              x,
              y + k * 0.049,
              3.35,
              [
                [0.128, 0],
                [0.125, 0.046]
              ],
              '4d3826',
              'weave',
              6
            );
        }
      }
      s.block(5.5 * d, 3.32, 8.11, 0.44);
    }
    if (z === -11) {
      const a = s.frame(-4.1, 3.35);
      for (const u of sides) a.stick([u * 0.48, 0, 1.01], [u * 0.48, height - 0.69, -0.23], 0.068, wood);
      for (let i = 1; i <= 14; i++)
        a.box(0, 0.39 * i, 0.98 - i * 0.082, 1.1, 0.079, 0.116, 'c19257', 'timber');
      s.block(0, 0.5, 1.03, 1.31);
    }
    s.flush();
  }
  const b = s.frame();
  timber(b, -6, -4, 5);
  timber(b, 4.4, -5, 4);
  // Shears straddle the stone, with paired lifting lines.
  for (const q of sides) {
    b.stick([q * 1.14, 0, -5.98], [0.16, 8.67, -8.71], 0.116, '745037', 0.097, 7, 'timber');
    b.stick([0.16, 8.46, -8.71], [q * 6, 0, -12.9], 0.037, '795332', 0.04);
    b.stick([4 + q * 0.57, 0, -4], [4 + q * 0.57, 1.51, -4], 0.126, wood);
  }
  b.stick([3.24, 1.26, -4], [4.9, 1.26, -4], 0.17, wood, 0.17, 9);
  b.stick([4, 1.26, -4], [0.15, 8.5, -8.71], 0.044, '735633');
  s.block(4, -4, 1.56, 0.64);
  const load = new InkBatch();
  load.box(0, 0, 0, 2.11, 0.28, 0.25, 'b77841', 'timber');
  for (const d of sides) {
    load.stick([0.15, 6, 0], [d * 0.72, 0, 0], 0.032, '8f734f');
    load.box(d * 0.72, 0, 0, 0.105, 0.34, 0.33, '67452b');
  }
  prop(s.painting, load, (mesh, p, state) => {
    mesh.position.set(0, 2.41 + 0.86 * sin(state.peopleTime * 0.47), -8.71);
    mesh.rotation.y = 0.09 * sin(state.peopleTime * 0.53);
    mesh.visible = p.z < 22;
  });
}

function royalStreet(s) {
  const { town, painting } = s;
  const cast = ensemble(painting, town);
  const chair = litter(cast, true);
  const guards = [];
  for (const d of sides)
    for (let j = 0; j < 3; j++) {
      const standard = new InkBatch();
      if (j !== 1) banner(standard, 0.2 * d, j ? 3.31 : 3.85, 0, d < 0 ? '237575' : 'ac382a', 1.04 * d);
      guards.push({
        d,
        j,
        figure: cast.person(j === 1 ? 11 : 8, 0, 0, 0, j === 1 ? 'drummer' : 'parent', j, 1, 2 + j),
        flag: standard.count ? cast.object(standard) : null
      });
    }
  cast.shadows();
  const livery = new InkBatch();
  for (const side of sides) {
    livery.frame(side * 3.61, -4);
    for (const z of [0, 7.1, 14.2, 21.3]) {
      banner(livery, 0, 4.19, z, side < 0 ? 'a8331d' : '236c70', 1.22 * side);
      livery.box(0, 0.19, z, 0.43, 0.38, 0.43, '7f7762', 'stone');
    }
  }
  painting.add(livery);
  const last = town.chronicle;
  town.chronicle = (player, state) => {
    last?.(player, state);
    const t = state.peopleTime,
      angle = t * 0.068 + 0.075;
    // The files slow and reverse at the two ends of the ceremonial route.
    const dir = cos(angle) >= 0 ? 1 : -1;
    const z = 3.5 + 13.6 * sin(angle);
    const gait = 4.88 * t,
      pace = Math.min(1, Math.abs(cos(angle)) * 2.4);
    chair(0.19, z, dir === 1 ? PI : 0, gait, pace);
    for (const { d, j, figure, flag } of guards) {
      const x = d * (1.75 + 0.028 * sin(gait)),
        v = z + (j - 1) * 3.78;
      cast.walk(figure, x, v, dir === 1 ? 0 : PI, gait + 0.18 * j, pace);
      if (flag) {
        flag.position.set(x, 0.013 * sin(gait * 2), v);
        flag.rotation.z = 0.023 * cos(gait * 0.48);
      }
    }
    cast.update(player, state);
  };
  town.procession = cast.stage;
}

// A high-roof saloon with rolling spoke wheels. It stays in the near lane,
// ahead of the tram rails, and yields to a walker entering the lane.
function motor(s) {
  const b = new InkBatch(),
    tire = '302e28',
    chrome = 'c9b487',
    c = '234749',
    glass = '91a6a0';
  b.box(0, 0.49, 0, 4.1, 0.19, 1.54, tire);
  b.box(-0.62, 0.95, 0, 2.71, 0.88, 1.55, c, 'boards');
  b.box(1.29, 0.92, 0, 1.21, 0.78, 1.21, c, 'timber');
  b.box(1.94, 0.91, 0, 0.1, 0.83, 1.14, chrome);
  b.box(2.01, 0.91, 0, 0.07, 0.71, 0.96, '413c35');
  for (let j = -4; j <= 4; j++) b.box(2.054, 0.91, 0.087 * j, 0.038, 0.66, 0.023, chrome);
  b.box(-0.61, 1.64, 0, 2.42, 0.67, 1.47, glass, 'screen');
  b.box(-0.62, 2.01, 0, 2.72, 0.13, 1.64, tire, 'boards');
  b.box(-0.62, 2.087, 0, 2.39, 0.057, 1.43, '4a4941', 'timber');
  for (const d of sides) {
    b.box(0.03, 0.46, d * 0.885, 2.22, 0.127, 0.27, tire);
    b.box(-0.58, 1.32, d * 0.786, 2.77, 0.055, 0.044, chrome);
    b.box(-0.58, 1.89, d * 0.764, 2.71, 0.092, 0.078, c);
    for (let j = -1; j < 2; j++) {
      const x = -0.59 + 1.21 * j;
      b.box(x, 1.61, 0.75 * d, 0.101, 0.64, 0.106, c);
      if (j < 1) {
        b.box(x, 1.01, 0.777 * d, 0.022, 0.63, 0.029, tire);
        b.box(x + 0.21, 1.23, 0.796 * d, 0.136, 0.052, 0.037, chrome);
      }
    }
    for (let j = 0; j < 8; j++) b.box(0.92 + j * 0.096, 0.958, d * 0.613, 0.032, 0.46, 0.03, tire);
    for (const x of [-1.45, 1.45]) {
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 8;
        b.stick(
          [x + 0.52 * cos(a), 0.411 + 0.54 * sin(a), 0.87 * d],
          [x + 0.52 * cos(a + PI / 8), 0.411 + 0.54 * sin(a + PI / 8), 0.87 * d],
          0.111,
          tire,
          0.111,
          5
        );
      }
    }
    b.stick([1.81, 0.97, d * 0.71], [2.016, 0.97, d * 0.71], 0.17, chrome, 0.167, 9);
    b.stick([2.02, 0.97, d * 0.71], [2.05, 0.97, d * 0.71], 0.136, 'fff0b3', 0.12, 9, 'lantern');
    b.box(2.13 * d, 0.49, 0, 0.102, 0.114, 1.99, chrome);
  }
  const vehicle = prop(s.painting, b);
  const shade = new InkBatch();
  shade.flat(0, 0, 0, 5.17, 2.53, '201813', 'shade', 0.71);
  const shadow = prop(s.painting, shade, null, true);
  const wheels = [];
  for (const ax of sides) {
    const a = new InkBatch();
    for (const d of sides) {
      for (let i = 0; i < 16; i++) {
        const circle = (j, r, z) => [r * cos((j * PI) / 8), r * sin((j * PI) / 8), d * z];
        a.quad(
          circle(i, 0.407, 0.966),
          circle(i + 1, 0.407, 0.966),
          circle(i + 1, 0.263, 0.966),
          circle(i, 0.263, 0.966),
          tire
        );
        a.tri([0, 0, 0.97 * d], circle(i, 0.271, 0.97), circle(i + 1, 0.271, 0.97), '474039');
      }
      a.stick([0, 0, 0.78 * d], [0, 0, 0.965 * d], 0.407, tire, 0.402, 16);
      a.stick([0, 0, 0.97 * d], [0, 0, 0.992 * d], 0.278, 'a6926a', 0.264, 14);
      a.stick([0, 0, 0.996 * d], [0, 0, 1.001 * d], 0.233, soot, 0.234, 14);
      for (let i = 0; i < 8; i++) {
        const r = (i * PI) / 4;
        a.stick([0, 0, 1.012 * d], [0.27 * cos(r), 0.27 * sin(r), 1.012 * d], 0.02, chrome, 0.018, 4);
      }
      a.stick([0, 0, 1.01 * d], [0, 0, 1.054 * d], 0.114, chrome, 0.105, 9);
    }
    wheels.push({ ax, mesh: prop(s.painting, a) });
  }
  const lane = 6.36;
  let phase = 0,
    last;
  const track = { vehicle, wheels, lane };
  function position() {
    const x = phase + 0.11;
    vehicle.position.set(x, 0, lane);
    shadow.position.set(x, 0.017, lane);
    for (const { ax, mesh } of wheels) {
      mesh.position.set(x + 1.45 * ax, 0.412, lane);
      mesh.rotation.z = -phase / 0.412;
    }
  }
  position();
  for (const { mesh } of wheels) mesh.userData.living = () => {};
  shadow.userData.living = () => {};
  vehicle.userData.living = (m, p, state) => {
    const dt = Math.min(0.28, Math.max(0, state.peopleTime - (last ?? state.peopleTime)));
    last = state.peopleTime;
    const gap = p.x - m.position.x;
    track.wait = Math.abs(p.z - lane) < 1.77 && gap > 0 && gap < 3.92;
    if (!track.wait) phase += dt * 2.86;
    if (phase > 26) phase -= 50;
    position();
    shadow.visible = m.visible = Math.abs(gap) > 2.28 || Math.abs(p.z - lane) > 1.05;
    for (const { mesh } of wheels) mesh.visible = m.visible;
  };
  s.town.motor = track;
}

export function avenue(s) {
  const { year } = s.town.stop;
  if (year === 1795) royalStreet(s);
  if (year >= 1926 && year < 1942) motor(s);
}
