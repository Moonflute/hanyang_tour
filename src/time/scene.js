import { inn, family } from './dongnae.js';
import { avenue, buildingYear } from './avenue.js';
import {wartime} from '../history/streets.js';
import { sights } from './sights.js';
import { sluice } from '../world/district.js';
import { PI, sin, cos } from '../geometry.js';
import { workshop, lookout } from '../world/workshop.js';
import { drawActor, beginDay } from '../world/actors.js';
import { plant, field, shore, mountainRange, rock } from '../world/terrain.js';
import { house, roof, crock, lantern } from '../architecture.js';
import { skiff } from '../river.js';
import { grass } from '../nature.js';
import { thatch, pagoda, observatory, lectureHall } from '../world/structures.js';
import { sailboat, racks, printer, paperVat, loom } from '../world/trades.js';
import { passageGate } from '../world/palace.js';
import { roadsFrom } from './years.js';
import { site } from './sites.js';
import {
  flagColor,
  banner,
  crates,
  timber,
  hut,
  shed,
  station,
  stockade,
  watch,
  ramp,
  platform,
  hall,
  kiln,
  red,
  pale,
  wood,
  soot,
  sides
} from './craft.js';
import { capital, railway, warehouse } from './city.js';

function plain(s) {
  const { town } = s,
    { key, year: actual, modelYear: y = actual } = town.stop;
  const water = town.water,
    edge = water ? water[1] : key === 'seoul' ? -61 : -46;
  const b = s.frame();
  for (let i = -4; i < 4; i++)
    for (let z = edge; z < 56; z += 10)
      if (key === 'suwon' && y >= 1796 && Math.abs(i + 0.5) < 1 && z >= -26 && z < 4) {
        const d = i < 0 ? -1 : 1;
        b.flat(d * 11.14, 0, z + 5, 1.72, 10, 'e4d7bc', 'earth');
        if (z === -26) b.flat(d * 5.14, 0, -24.5, 10.28, 3, 'e4d7bc', 'earth');
        if (z === -6) b.flat(d * 5.14, 0, 3.7, 10.28, 0.6, 'e4d7bc', 'earth');
      } else
        b.flat(
          i * 12 + 6,
          0,
          z + 5,
          12,
          10,
          town.snow ? 'faf9f5' : y >= 1900 ? 'd2c6b2' : y < 372 ? 'e2cfac' : 'f6e6ca',
          town.snow ? 'paper' : 'earth'
        );
  for (let i = 0; i < 1100; i++) {
    const x = s.rand() * 46 - 23,
      z = Math.max(-24, edge) + s.rand() * 50,
      r = 0.014 + 0.081 * s.rand();
    if (key === 'suwon' && y >= 1796 && Math.abs(x) < 10.3 && z < 3.44) continue;
    b.tri(
      [x, 0.006, z],
      [x + r, 0.004, z + 0.055],
      [x + r * 1.8, 0.004, z - 0.024],
      s.pick(['8e7450', 'b99877', 'ae9578', '93866f'])
    );
  }
  if (water) {
    const [a, c] = water;
    b.flat(0, -1.08, (a + c) * 0.5, 164, c - a + 0.024, 'ff00ff', 'white', 0);
    shore(s, c);
    s.flush();
  } else s.flush();
  if (!town.coast)
    mountainRange(
      s,
      ['chungju', 'gungnae', 'gangjin'].includes(key) ? 'peaks' : 'ridge',
      key === 'seoul' ? -55 : water ? -33 : -36
    );
  for (const d of sides) {
    for (let j = 0; j < 7; j++) {
      const z = water ? j * 5 - 8 : j * 7 - 21,
        x = d * (19.6 + s.rand() * 4);
      plant(
        s,
        x,
        z,
        5.35 + s.rand() * 6.3,
        j === 0 && water ? 'willow' : j % 3 === 2 ? (y < 500 ? 'pine' : 'maple') : 'pine',
        -d * 0.13
      );
      if (j % 3 === 0) s.flush();
    }
    for (let j = 0; j < 3; j++) {
      plant(
        s,
        d * (6.5 + s.rand() * 4.1),
        27 + j * 3,
        6 + s.rand() * 5,
        j === 0 ? 'maple' : 'pine',
        -0.19 * d
      );
      rock(s, d * 12, 0, 25 + 4 * j, 2 + s.rand(), 1.8);
    }
    s.flush();
  }
  for (let i = 0; i < 83; i++) {
    const x = (s.rand() - 0.5) * 36,
      z = 22 - s.rand() * (water ? 31 : 41);
    if (Math.abs(x) > (key === 'suwon' ? 12 : 5.9)) grass(s, x, z, 0.2 + 0.22 * s.rand());
  }
  s.flush();
}

function quay(s) {
  const { town } = s,
    { key: k, year: actual, modelYear: y = actual } = town.stop;
  const b = s.frame();
  const pier = k === 'chungju' || k === 'wando' || k === 'byeokrando' || y > 1800;
  for (let i = 0; i < 10; i++) {
    const x = i * 0.42 - 1.9;
    b.box(x, -0.13, -11.57, 0.39, 0.24, pier ? 6.67 : 3.26, wood, 'boards');
  }
  const end = pier ? -14.86 : -13.12;
  for (const q of sides) {
    for (let j = 0; j < 3; j++)
      b.stick([q * 2, -1.3, end + j * 1.98], [q * 2, 0.59, end + j * 1.98], 0.091, wood);
    s.town.blocks.push(q < 0 ? [-45, -29, -2, -10] : [2, -29, 45, -10]);
  }
  s.town.blocks.push([-2, -29, 2, end]);
  b.stick([1.99, 0.49, end], [4.8, -0.36, end - 2], 0.034, wood);
  skiff(s.frame(0.5, end - 1.13, -0.122));
  if (y > 0 && k !== 'chungju') {
    sailboat(s, 7.84, -15.46, 0.35, y >= 830 ? 1.45 : 0.91);
    if (y >= 830) sailboat(s, -9.44, -19.52, -0.8, 1.14);
  } else skiff(s.frame(5.36, -14.2, 0.87));
  if (y >= 1887) {
    const b = s.frame(-11.22, -27.11, 0.154);
    b.box(0, 0.245, 0, 20.9, 2.46, 5.23, '444544', 'boards');
    b.box(0, 1.39, 0, 21.22, 0.31, 5.3, pale);
    b.box(0, 2.29, 0, 13.48, 1.59, 4.4, 'e6dabb', 'boards');
    b.box(0, 3.17, 0, 14.68, 0.15, 4.86, soot);
    for (let i = -6; i <= 6; i++) b.panel(i, 2.29, 2.21, 0.56, 0.7, '4d5552', 'screen');
    b.turn(
      1,
      3.21,
      0,
      [
        [0.84, 0],
        [0.82, 3.14],
        [0.9, 3.25],
        [0.92, 3.66]
      ],
      soot,
      'timber',
      9
    );
    b.turn(
      1,
      5.47,
      0,
      [
        [0.85, 0],
        [0.85, 0.621]
      ],
      red,
      'paper',
      10
    );
    for (const d of sides) {
      b.stick([7 * d, 1.2, 0], [7 * d, 8.6, 0], 0.101, wood);
      b.stick([7 * d, 8.5, 0], [0, 3.12, 0], 0.041, soot);
    }
  }
  s.flush();
  if (k === 'han') {
    ramp(s, -11, -5.72, 11.31, y === 250 ? 1.26 : 3.26);
    if (y > 250) watch(s, -10, -6.51, 3.66, y > 552);
    shed(s, 10, -4.2, -0.86, y === 476, y >= 372);
    if (y === 552) {
      // Mooring posts and coiled lines for the ferryman.
      const b = s.frame();
      for (const x of [-3.2, -5.8]) {
        b.stick([x, 0, -8.18], [x, 1.21, -8.18], 0.17, wood, 0.129, 7, 'timber');
        for (let i = 0; i < 5; i++)
          b.turn(
            x,
            0.53 + i * 0.078,
            -8.18,
            [
              [0.16, 0],
              [0.205, 0.035],
              [0.17, 0.081]
            ],
            'c6a260',
            'weave',
            8
          );
        b.stick([x, 0.7, -8.18], [x - 0.72, 0.09, -9.91], 0.043, 'ad8147');
        s.block(x, -8.18, 0.41, 0.41);
      }
    } else if (y === 554) {
      // A checkpoint beside the path, with room for passersby in the centre.
      const b = s.frame();
      for (const x of [-5.8, -2.79]) {
        b.stick([x, 0, -7.6], [x, 1.62, -7.6], 0.122, wood, 0.102, 6, 'timber');
        b.stick([x, 0.02, -8.26], [x, 1.11, -7.6], 0.082, wood);
      }
      for (const h of [0.49, 1.17]) b.stick([-6.11, h, -7.6], [-2.54, h, -7.6], 0.077, wood);
      banner(b, -5.84, 3.44, -7.6, flagColor(town.stop), 1.75);
      s.block(-4.31, -7.79, 3.52, 0.92);
    }
    if (y > 250) banner(s.frame(), 3.38, y === 476 ? 3.34 : 4.31, -6.65, flagColor(town.stop));
    if (y === 476) timber(s.frame(), 4, -2.53);
    else crates(s.frame(), 4.11, -3.8, y >= 372 ? 5 : 2);
  } else if (k === 'chungju') {
    timber(s.frame(), 3, -6, 4);
    watch(s, -9, -6, 2.78);
    for (let i = 0; i < 10; i++)
      s.b.stick([-7 + i * 0.36, -0.915, -12], [-7 + i * 0.36, -0.915, -19], 0.18, wood, 0.154, 6, 'timber');
    banner(s.frame(), 4.11, 3.45, -7.36, 'b08739');
  } else if (k === 'pyongyang' && y < 0) {
    hut(s, -9, -4, 0.69, true);
    hut(s, 9, -5, -0.52, true);
    const b = s.frame(-4, -5);
    b.turn(
      0,
      0,
      0,
      [
        [1.18, 0],
        [1.16, 0.23],
        [0.97, 0.29]
      ],
      '805d42',
      'earth'
    );
    b.flat(0, 0.31, 0, 1.98, 1.98, '4c3b2d', 'disc');
    field(s, 14, -2, 5, 6);
    if (y === -120) timber(s.frame(), 5, -2);
  } else if (k === 'sabi') {
    platform(s, -10, -5, 8.5, 5.2, 0.57);
    if (y < 660) hall(s, -10, -5, 8.32, 3.1, red, 0.58);
    else timber(s.frame(), -12, -4);
    shed(s, 10, -4, -0.69, y === 554, true);
    crates(s.frame(), 3.62, -6.34, y === 554 ? 6 : 3);
  } else if (
    k === 'gongju' ||
    k === 'gungnae' ||
    k === 'hoeryeong' ||
    k === 'ganghwa' ||
    k === 'wando' ||
    (k === 'pyongyang' && y === 476)
  ) {
    const stone = k === 'gungnae' || k === 'pyongyang';
    const strong = k === 'wando' || k === 'hoeryeong';
    if (k === 'gongju') ramp(s, -11, -5.7, 12.7, 2.69);
    else stockade(s, -11, -5, 13.3, stone ? 4.35 : 2.48, stone, 0.16);
    if (k !== 'gungnae' || y > 250) watch(s, -10, -5.41, stone ? 4.55 : 3.1, stone || y >= 1000);
    if (y >= 1100) hall(s, 10, -4, 8, 3.56, wood);
    else shed(s, 10, -4, -0.91, false, stone);
    if (strong || y >= 476) banner(s.frame(), -3.3, 4.66, -6.77, flagColor(town.stop));
    timber(s.frame(), 4, -1, 3);
  } else if (k === 'jemulpo' || (k === 'busan' && y >= 1887) || (k === 'wonsan' && y >= 1887)) {
    warehouse(s, -10.9, -4, 0.46);
    warehouse(s, 11, -4, -0.68, k === 'jemulpo' && y >= 1900);
    crates(s.frame(), -6.2, -7.83, 7);
    crates(s.frame(), 3.2, -4.59, 5);
    if (y >= 1900 && k === 'jemulpo') railway(s, 9);
    else if (y === 1944) stockade(s, -6, -8.74, 8, 1.28);
  } else if (k === 'gimhae') {
    kiln(s, -10, -1);
    hut(s, 10, -5, -0.6, true);
    const b = s.frame(5.6, -4);
    for (let i = 0; i < 11; i++)
      b.box((i % 4) * 0.31, 0.11 + Math.floor(i / 4) * 0.15, 0, 0.246, 0.145, 0.79, '545150', 'stone');
  } else {
    if (k === 'wonsan') racks(s, -6, -5, 0.11);
    if (y <= 930) hut(s, -11, -4, 0.72);
    else if (y === 1919) warehouse(s, -10, -4, 0.72);
    else shed(s, -11, -4, 0.73, false, y >= 1100);
    if (k === 'busan' && y < 1700) watch(s, 11, -4, 3.2, true);
    else shed(s, 11, -4, -0.76, false, y >= 1123);
    if (y >= 830 && y !== 1600) crates(s.frame(), 3.7, -4.91, y === 1123 ? 8 : 4);
    if (y === 1600) timber(s.frame(), 3.1, -6, 4);
    if (k === 'busan' && y === 1796) stockade(s, 11, -7.5, 10, 2.12, true);
  }
  s.flush();
}

function roads(s) {
  const { town } = s;
  town.paths = roadsFrom(town.stop);
  const z = 32;
  if (!town.paths.length) {
    town.blocks.push([-45, 24, 45, 38]);
    return;
  }
  town.blocks.push([-48, 24, -3, 29], [3, 24, 48, 29], [-50, 35, 50, 42]);
  for (const d of sides) {
    const route = town.paths.find((r) => r.side === d);
    if (!route) town.blocks.push(d === 1 ? [5, 28, 24, 42] : [-24, 28, -5, 42]);
    else {
      town.blocks.push(
        d === 1 ? [48, 27, 55, 42] : [-55, 27, -48, 42],
        d === 1 ? [6, 24, 53, 29] : [-53, 24, -6, 29]
      );
      for (let i = 0; i < 4; i++) {
        const x = d * (14 + i * 9);
        for (const u of sides) {
          const v = z + u * 4.9;
          plant(s, x, v, 4.3 + s.rand() * 3.42, i % 3 === 0 ? 'maple' : 'pine', -d * 0.18);
          rock(s, x, 0, v, 1.41, 1.8);
        }
        if (i % 3 === 0) s.flush();
      }
      const b = s.frame(d * 3.85, 30.39, 0);
      b.box(0, 0.91, 0, 0.132, 1.82, 0.13, wood);
      b.box(0, 1.72, 0, 1.89, 0.49, 0.135, wood, 'boards');
      b.panel(0.07, 1.71, 0.079, 0.28, 0.29, pale, '客');
      for (const t of sides) b.stick([d * 0.74, 1.71, 0.1], [d * 0.53, 1.71 + t * 0.139, 0.1], 0.035, pale);
      town.actors.push({ kind: 'route', x: d * 3.85, z: 30.39, name: route.to.name + ' 가는 길', route });
      route.gate = {
        name: route.to.name + ' 고갯길',
        x: d * 4,
        z: 32,
        arrival: lookout(d * 2, 32, d * 41, 32)
      };
      (town.passes ??= []).push(route.gate);
    }
    s.flush();
  }
}
export function nextPass(town, p) {
  if (p.z < 29 || Math.abs(p.x) < 42) return null;
  return town.paths.find((r) => r.side * p.x > 42);
}
export function buildTime(painting, stop) {
  const { key: k, year: actual, modelYear: y = actual } = stop;
  const wet = [
    'han',
    'chungju',
    'pyongyang',
    'gongju',
    'sabi',
    'gimhae',
    'ganghwa',
    'jemulpo',
    'wonsan',
    'gungnae',
    'wando',
    'andong',
    'byeokrando',
    'hoeryeong',
    'busan'
  ].includes(k);
  const city = k === 'seoul';
  const town = {
    stop,
    history: true,
    site: site(stop),
    blocks: [],
    actors: [],
    places: [],
    trees: [],
    figures: [],
    roofShade: [],
    crossings: [],
    elevation: () => 0,
    water: wet ? [-78, -10] : null,
    coast: ['busan', 'wando', 'jemulpo', 'wonsan', 'ganghwa'].includes(k),
    haze: y >= 1935 ? 1.16 : 1,
    snow: k === 'songhua',
    mapBounds: [-49, city ? -51 : wet ? -18 : -30, 49, 37],
    start: lookout(-1.24, 7.72, 0.5, -8.4, wet ? 0.016 : city ? 0.183 : 0.13)
  };
  const s = workshop(painting, town);
  plain(s);
  if (city) capital(s);
  else if (wet) quay(s);
  else inland(s);
  inn(s);
  street(s);
  const before = painting.scene.children.length;
  roads(s);
  town.roadCost = painting.scene.children
    .slice(before)
    .reduce((sum, m) => sum + m.geometry.index.count / 3, 0);
  const min = city ? -50 : wet ? -10 : -26;
  town.blocks.push([-42, min - 5, 42, min], [-34, min, -(city ? 29 : 18), 24], [city ? 22 : 18, min, 34, 24]);
  if (wet) town.blocks.splice(-3, 1);
  if (city && y >= 1935) town.blocks.push([-40, -23, 40, -14]);
  if(town.inn)town.start=lookout(-.51,9.26,1.25,-2.7,.074);
  if (k === 'seoul' && y >= 1900) town.start = lookout(1.45, 16, y === 1919 ? -0.8 : -2.3, 3.6, 0.065);
  if (k === 'seoul' && y === 1887) town.start = lookout(10, -25, 15, -37, 0.087);
  if (k === 'suwon' && y >= 1796) town.start = lookout(-1, 11.5, 0, -14, 0.081);
  town.area = (p) => (p.z >= 25 ? '고갯길' : p.z >= 12 ? '마을 어귀' : p.z >= 0 ? '장터' : town.site.title);
  town.places.unshift({ name: stop.name + ' 첫길', ...town.start, arrival: town.start });
  life(s);
  wartime(s);
  if(city)avenue(s);
  town.places.push(...(town.passes ?? []));
  s.flush();
  beginDay(town, painting, town.start);
  return town;
}

function inland(s) {
  const { town } = s,
    { year: actual, modelYear: y = actual, key: k } = town.stop;
  if (k === 'suwon' && y >= 1796) {
    sluice(s, 0);
    town.elevation = ({ x, z }) => {
      const r = Math.abs(x);
      if (Math.abs(z + 6.3) < 2.22 && r < 10.31) return 1.488;
      if (r > 10.284 && r < 13.18 && z < -0.695 && z >= -8.52)
        return 1.488 * Math.min(1, (-z - 0.695) / 3.49);
      return 0;
    };
    stockade(s, 0, -23.3, 36, 2.2, true);
    for (const d of sides) banner(s.frame(), 14 * d, 4.5, -5, red);
    return;
  }
  switch (k) {
    case 'goryeong':
    case 'gyeongju': {
      const silla = k === 'gyeongju';
      for (let i = 0; i < 4; i++) {
        const b = s.frame(-15 + i * 10, -24 + (i % 2) * 4);
        const r = 4 + s.rand() * 2.29;
        b.turn(
          0,
          -1,
          0,
          [
            [r * 1.26, 0],
            [r, 2.73],
            [r * 0.73, 4.77],
            [r * 0.39, 5.96],
            [0.4, 6.34],
            [0, 6.35]
          ],
          silla ? '899064' : 'a09155',
          'earth',
          13
        );
        s.block(0, 0, r * 2, r * 2);
      }
      if (!silla || y < 676) {
        kiln(s, -10, -4);
        shed(s, 10, -6, -0.51, false, silla);
        ramp(s, 0, -14, 18, 2.36);
        if (silla) watch(s, 1, -14, 3.43);
        else
          for (let j = 0; j < 9; j++)
            crock(s.frame(), 4 + (j % 3) * 0.55, 0, -3 + Math.floor(j / 3) * 0.57, 0.61, 0.24, '535053');
      } else {
        const b = s.frame(0, -26);
        for (let j = 0; j < 9; j++) {
          const w = 11.9 - 0.919 * j,
            h = 3.41 * j;
          b.box(0, h + 1.61, 0, w - 1.69, 3.21, w - 1.69, '7d4630', 'boards');
          for (let q = -2; q <= 2; q++)
            b.box(q * (w - 2) * 0.225, h + 1.61, (w - 1.66) / 2, 0.15, 3.23, 0.115, pale);
          roof(b, w, w, h + 3.1, 1.73, false, true);
        }
        b.turn(
          0,
          30.7,
          0,
          [
            [0.4, 0],
            [0.28, 2.35],
            [0.031, 4.41]
          ],
          wood,
          'timber'
        );
        observatory(s, -10, -7);
        hall(s, 9, -9, 8, 3.58);
        for (const d of sides) {
          const a = s.frame(4 * d, -5);
          a.turn(
            0,
            0,
            0,
            [
              [0.68, 0],
              [0.68, 0.31],
              [0.2, 0.6],
              [0.2, 1.52],
              [0.58, 1.64],
              [0.61, 1.77],
              [0.38, 1.86],
              [0.38, 2.5],
              [0.72, 2.53],
              [0, 2.95]
            ],
            '9d917f',
            'stone',
            8
          );
          a.panel(0, 2.17, 0.39, 0.35, 0.44, 'eddeaa', 'lantern');
          s.block(0, 0, 1, 1);
        }
      }
      break;
    }
    case 'gangjin':
      kiln(s, -7, -8, true);
      kiln(s, 8, -13, true);
      timber(s.frame(), 4, -6, 6);
      shed(s, 0, -20, 0, y === 1251);
      for (let i = 0; i < (y === 1251 ? 6 : 21); i++)
        crock(
          s.frame(),
          -5 + (i % 3) * 0.59,
          0,
          -3 + Math.floor(i / 3) * 0.55,
          0.43 + (i % 3) * 0.113,
          0.25,
          '78a392'
        );
      break;
    case 'gaeseong':
      for (let i = 0; i < 3; i++) platform(s, 0, -20, 29 - 5 * i, 17 - 4 * i, 1 + i * 1.25, 4);
      if (y !== 1251) hall(s, 0, -20, 15, 4.27, red, 3.51, y === 930 ? 1 : 2);
      else timber(s.frame(), -5, -7);
      for (const d of sides) shed(s, d * 10, -5, -d * 0.77, y === 1251, true);
      if (y === 1377) printer(s, 5, -3, -0.7);
      else loom(s, 5, -3, -0.67);
      break;
    case 'sanggyeong':
    case 'cheorwon':
      if (k === 'sanggyeong') {
        passageGate(s, 0, -12, '', true);
        for (const d of sides) stockade(s, d * 13, -12, 13, 3.12, true);
      } else {
        for (const d of sides) ramp(s, d * 11, -12, 14, 2.76);
        watch(s, -10, -12, 3.1, true);
        crates(s.frame(), -6, -5, 8);
      }
      hall(s, 0, -23, 14, 4.93, red, 0, 2);
      for (const d of sides) banner(s.frame(), d * 5, 5.22, -6, flagColor(town.stop));
      break;
    case 'cheongju':
      lectureHall(s, 0, -16, 5, true);
      pagoda(s, 9, -6, 3);
      printer(s, -7, -4, 0.64);
      paperVat(s, 6, -1, -0.61);
      break;
    case 'songhua':
    case 'liaodong':
      for (const d of sides) {
        stockade(s, 10 * d, -13, 15, 2.22);
        hut(s, 10 * d, -5, -d * 0.721, true);
        field(s, 11 * d, -19, 9, 6);
      }
      watch(s, -7, -13, 2.77);
      if (k === 'songhua') {
        const b = s.frame(4, -4, 0.52);
        for (const d of sides)
          for (const q of sides)
            b.stick([d * 0.234, 1.31, q * 0.65], [d * 0.28, 0, q * 0.736], 0.089, '664638');
        b.turn(
          0,
          0.88,
          0,
          [
            [0.1, 0],
            [0.51, 0.25],
            [0.51, 0.69],
            [0.17, 0.82]
          ],
          '824c2a',
          'earth',
          9
        );
        b.stick([0, 1.3, 0.41], [0, 2.01, 0.901], 0.316, '824c2a', 0.23, 8);
        b.stick([0, 2.01, 0.889], [0, 1.72, 1.386], 0.229, '704226', 0.15, 7);
        b.stick([0, 1.49, -0.46], [0.14, 0.5, -0.89], 0.14, soot, 0.068, 6);
        for (const d of sides)
          b.stick([d * 0.108, 2.13, 0.91], [d * 0.121, 2.38, 0.948], 0.063, soot, 0.015, 4);
      } else kiln(s, 8, -19);
      timber(s.frame(), -5, -6);
      break;
    case 'bongsan':
      shed(s, -9, -5, 0.83);
      hall(s, 0, -17, 14, 3.91, wood);
      for (let j = 0; j < 9; j++) lantern(s.frame(), 4 + j * 0.95, 2.82 + 0.023 * (j - 4) ** 2, -6, 0.19);
      for (const d of [4, 12]) s.b.stick([d, 0, -6], [d, 3.4, -6], 0.084, wood);
      s.b.stick([4, 3.24, -6], [12, 3.24, -6], 0.048, wood);
      break;
    default: {
      const damaged = y === 1600;
      if (k === 'jeonju' && y >= 1935) {
        warehouse(s, 0, -16, 0.08);
        warehouse(s, 11, -6, -0.7);
        loom(s, -4, -3);
        if (y < 1944) crates(s.frame(), 4, -5, 6);
      } else if (k === 'suwon') {
        thatch(s, 9, -6, -0.68);
        hall(s, 0, -17);
        field(s, -9, -6, 10, 8);
      } else {
        for (const d of sides) stockade(s, 11 * d, -12, 15, damaged && d === 1 ? 1.32 : 3.32, y >= 1400);
        if (y < 1000) hall(s, 0, -21, 11, 4, red, 0, 2);
        if (!damaged) passageGate(s, 0, -12, '', y >= 1400);
        if (y === 1446) paperVat(s, -6, -4, 0.12);
        else if (damaged) timber(s.frame(), 3, -6);
        else crates(s.frame(), -6, -5, 4);
      }
    }
  }
  s.flush();
}
function ceremonyRoute(stop){return stop.key==='seoul'&&stop.year===1795;}
function street(s) {
  const { town } = s,
    { key: k, year: actual, modelYear: y = actual } = town.stop;
  const bridge = k === 'suwon' && y >= 1796;
  if (k !== 'seoul')
    for (const d of sides) {
      for (const j of [0, 1, 2]) {
        if (j === 0 && bridge) continue;
        const x = d * (9.65 + ((j + d + 1) % 2) * 1.34),
          z = 4.52 + j * 8.59,
          a = -d * PI * 0.5;
        if (y < 372 || (y <= 554 && j === 1)) hut(s, x, z, a, y < 0);
        else if (y >= 1900 && j === 1) warehouse(s, x, z, a);
        else if (y < 1000 || j === 2)
          shed(s, x, z, a, y === 1944 || (y === 1600 && j === 0 && town.stop.phase!=="warning"), y >= 554 && j !== 1);
        else if (j === 1 && d < 0) thatch(s, x, z, a);
        else {
          s.frame(x, z, a);
          house(s, 6.29, d === 1 ? '布' : '茶', 3.12, 5.13, {
            shade: j ? '90564a' : '837655',
            plain: y === 1944
          });
        }
        s.flush();
      }
    }
  const z = bridge ? 7.84 : 3.06;
  station(s, -4, z, town.site.job, y);
  town.stall = { x: -4, z };
  if (y >= 372 && y < 1910 && y !== 1600 && !ceremonyRoute(town.stop) && !town.inn) {
    const b = s.frame(5, z - 0.8);
    for (const d of sides) b.stick([d * 1.3, 0, 0], [d * 1.3, 2.7, 0], 0.057, wood);
    b.quad(
      [-1.56, 2.39, 1.46],
      [1.56, 2.39, 1.46],
      [1.56, 2.77, -0.82],
      [-1.56, 2.77, -0.82],
      flagColor(town.stop),
      'weave'
    );
    b.box(0, 2.32, 1.44, 3.12, 0.216, 0.063, flagColor(town.stop), 'weave');
    for (let i = 0; i < 5; i++)
      crock(b, -1 + i * 0.49, 0, 0.34, 0.49 + 0.105 * (i % 3), 0.221, i % 2 ? '8b5233' : '675a41');
    s.block(0, 0, 2.69, 0.84);
  }
  s.flush();
}

function life(s) {
  const { town } = s,
    { stop, site } = town,
    { year: actual, modelYear: y = actual, key: k } = stop;
  const bridge = k === 'suwon' && y >= 1796,
    z = town.stall.z;
  const cut = y < 0 ? 'hide' : y <= 554 ? 'ancient' : y < 1392 ? 'silk' : y >= 1900 ? 'coat' : null;
  function person(kind, name, art, x, z, opt = {}) {
    const actor = { kind, name, art, x, z, cut, features: 1 + (town.figures.length % 6), ...opt };
    town.actors.push(actor);
    s.frame();
    drawActor(s, actor);
    return actor;
  }
  function point(name, x, z, tx, tz, pitch = 0.05, body) {
    const arrival = lookout(x, z, tx, tz, pitch);
    town.places.push({ name, x, z, arrival });
    if (body) town.actors.push({ kind: 'note', name, x, z, body });
  }
  const modern = k === 'seoul' && y >= 1900;
  const ceremony=ceremonyRoute(stop);
  const works=k==='seoul'&&buildingYear(actual);
  const gx = modern ? 2.55 : ceremony?-2.49:0.184,
    gz = modern ? 12.35 : z + 0.35;
  person(
    'guide',
    site.role,
    town.inn && !['market','return'].includes(town.inn.step)?11:
    site.job === 'stone' ? 7 : site.job === 'raft' ? 4 : site.job === 'silk' ? 6 : y >= 1900 ? 12 : 2,
    gx,
    gz,
    { line: site.line }
  );
  person(
    'shop',
    y >= 1910 ? '일터의 이웃' : site.goods + ' 좌판',
    site.job === 'stone' ? 7 : 6,
    -4,
    z - 0.88,
    { heading: 0, job: site.job }
  );
  point('이웃의 일터', -2.29, z + 1.55, -4, z - 0.3, -0.116);
  if(!works)sights(stop, point);
  point(site.title, 0.27, bridge ? 4.66 : -4.24, 0, bridge ? -6 : -13, town.water ? -0.06 : 0.177, site.body);
  if (town.water)
    point(
      '배를 매는 곳',
      0,
      -9.71,
      3,
      -15,
      -0.083,
      '바람과 물때에 맞춰 배가 드나든다. 물길은 고개 너머의 먼 고을을 잇는 또 하나의 길이었다.'
    );
  if (k === 'seoul') {
    if(!buildingYear(actual)&&(y===1446||y===1590||y>=1867&&y<=1900))
      point('조정과 어도',.58,-25.11,0,-41,.19,
      y<1600?'조선 전기 경복궁의 중심이다. 어도 양옆에 신하들이 관직에 따라 줄을 섰다. 바닥과 전각은 후대 모습을 참고해 그렸다.':'조정에 선 품계석은 문무백관이 설 자리를 알려 주었다. 한가운데의 길을 어도라 한다.');
    if (y >= 1867 && y <= 1900) {
      point(
        '근정전',
        0.18,
        -30.1,
        0,
        -42,
        0.31,
        '큰 의식을 치르던 경복궁의 정전이다. 두 겹의 지붕 아래 내부는 위아래가 트여 있다.'
      );
      point(
        '경회루',
        -12.3,
        -21.2,
        -22,
        -28,
        0.21,
        '연못 속 돌기둥 위에 세운 누각이다. 나라에 경사가 있거나 외국 사신을 맞을 때 연회를 베풀었다.'
      );
      if (y >= 1887)
        point(
          '전등 아래',
          10,
          -25,
          15,
          -37,
          0.1,
          '1887년 건청궁 일대에서 전등을 밝혔다. 이 자리의 불빛은 궁궐과 골목의 밤을 비교하기 위한 재구성이다.'
        );
    }
    if (modern)
      point(
        '종로 전차',
        -4,
        13,
        -6,
        10,
        0.09,
        '한성 전차는 1899년 서대문에서 종로를 거쳐 청량리로 이어졌다. 궤도 위의 전차와 길을 걷는 이들이 대로를 함께 썼다.'
      );
    if (actual === 1919)
      point(
        '탑골공원 들머리',
        12,
        2,
        18,
        3,
        0.19,
        '1919년 3월 1일 오후 공원에 모인 학생과 시민들이 독립선언서를 읽고 거리로 나섰다. 공원과 궁궐 사이의 거리를 줄여 표현했다.'
      );
  }
  if(town.inn) {
    family(s,person,point);
    return;
  }
  const north = bridge ? 6.34 : -2.54;
  person('neighbour', y === 1944 ? '배급을 기다리는 이' : '짐을 나르는 사람', 2, 2.69, north, {
    beat: { x: 2.69, z: k==='seoul'&&actual>=1926?4.52:7.74 },
    line:
      y === 1944
        ? '아침부터 차례를 기다렸는데 돌아갈 때가 걱정입니다.'
        : '고을마다 사정이 달라요. 무거워도 이 짐을 기다리는 이가 있지요.'
  });
  person('neighbour', y < 676 ? '곡식을 걷는 이' : '장터의 이웃', 0, -2.38, 14.8, {
    beat: { x: -2.38, z: 21.11 },
    line: y === 1944 ? '남은 한 줌도 이웃과 나눕니다.' : '일을 마치고 돌아오는 길엔 빈 바구니가 가볍지요.'
  });
  if (k === 'bongsan')
    for (const i of [0, 1])
      person('neighbour', '탈꾼', i ? 12 : 9, 4 + i * 2, -4, {
        job: 'bongsan',
        heading: -0.53,
        variant: i,
        platform: 0.002,
        line: '엇박에 한 발, 웃음에 한 발. 장 구경 오셨으면 어깨 한번 들썩여 보시지요.'
      });
  if(works){
    for(const d of sides){
      person('neighbour','주춧돌을 다듬는 석수',7,d*3.17,-5.66,{
        job:'stone',heading:Math.PI,platform:.001,line:'돌과 나무가 꼭 맞닿아야 기둥이 기울지 않아요. 여기 먹줄 자국을 보시오.'
      });
      const b=s.frame(d*3.17,-6.24);
      b.turn(0,0,0,[[.46,0],[.44,.53],[.32,.66]],'938878','stone',9);
      s.block(0,0,.81,.77);
      person('neighbour','목재를 나르는 일꾼',2,d*1.78,-5.16,{
        beat:{x:d*1.78,z:4.01},parcel:true,line:'여럿이 줄을 맞춰 당겨야 저 위까지 들보가 올라갑니다.'
      });
    }
    point(actual<1400?'공사 중인 궁문':'다시 올리는 궁문',.12,-2.42,0,-11,.36,site.body);
  } else if(ceremony){
    point('가마가 지나는 길',-2.28,12.36,0,4,.05,site.body);
  } else if(k==='seoul'&&actual>=1926&&actual<1942){
    point('전차와 자동차',1.02,14.48,-.64,6.36,.03,site.body);
  }
  const displaced = (actual >= 475 && actual <= 477) || (y === 1600 && actual <= 1637)
    || y === 1251 || (actual === 554 && k === 'sabi');
  if (actual === 1919 || y === 1944 || displaced) {
    const protest = y === 1919,
      queue = y === 1944;
    const line = protest
      ? '오늘 함께 외쳤습니다. 대한 독립 만세! 선언서가 이웃에게도 전해지기를 바랍니다.'
      : queue
        ? '우리 집 몫을 기다리고 있어요. 빈 자루라도 챙겨 왔지요.'
        : '집을 떠날 때 손에 들 수 있는 것만 챙겼지요. 이곳에서 다시 살림을 꾸려 봅니다.';
    for (let i = 0; i < (protest ? 6 : 3); i++) {
      const x = queue ? -3.43 + i * 0.82 : -2.72 + i * 0.96;
      person(
        'neighbour',
        protest ? '독립을 외치는 시민' : queue ? '줄을 선 주민' : '피란길의 이웃',
        protest ? [6, 12, 11][i % 3] : [2, 0, 6][i % 3],
        x,
        queue ? 4.69 : -1.24 - (i % 2) * 1.4,
        {
          dayOnly: protest,
          job: protest ? 'march' : undefined,
          heading: queue ? -2 : 0,
          platform: queue ? 0.001 : 0,
          beat: { x, z: protest ? 7.27 : 5.86 },
          line
        }
      );
    }
  } else if (actual === 1796 && k === 'suwon') {
    point(
      '지난해의 행차',
      -2.21,
      13.2,
      1,
      15,
      0.026,
      '1795년 정조가 어머니 혜경궁 홍씨를 모시고 화성에 다녀갔다. 뒤의 의장대와 가마는 한 해 전 행차의 일부를 떠올린 장면이다.'
    );
    const b = s.frame(0.52, 16.4);
    for (const d of sides) b.stick([d * 0.56, 0.96, -2.72], [d * 0.56, 0.96, 2.72], 0.061, wood);
    b.box(0, 1.68, 0, 1.15, 1.48, 1.58, red, 'boards');
    for (const d of sides) b.box(0.581 * d, 1.83, 0, 0.034, 0.72, 1.04, 'dda65b', 'weave');
    roof(b, 1.71, 2.14, 2.46, 0.43, false, true);
    s.block(0, 0, 1.26, 3.8);
    for (const d of sides) banner(s.frame(), d * 2.67, 3.47, 15.61, d === 1 ? red : '355678', 1.38);
    for (const d of sides)
      for (const q of sides)
        person('neighbour', '행차의 기억 · 가마꾼', 11, 0.52 + d * 0.864, 16.4 + 2.29 * q, {
          platform: 0.001,
          heading: PI,
          line: '을묘년 원행을 떠올리는 장면입니다. 물을 건너고 언덕을 오를 때 함께 걸음을 맞추었지요.'
        });
  } else if (!works && [372, 552, 554, 676, 915, 930, 1446, 1590, 1867].includes(y) && k !== 'goryeong') {
    for (let i = 0; i < 2; i++)
      person('neighbour', '길목을 지키는 군사', 8, -1.83 + i * 3.8, -2.61, {
        beat: { x: -1.83 + i * 3.8, z: -7.82 },
        line: '이 길로 짐꾼과 수레가 지나갑니다. 길이 좁으니 한쪽으로 비켜 가세요.'
      });
  }
}
