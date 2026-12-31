import { PI, TAU, cos, sin, tint } from '../geometry.js';
import { house, roof, lantern } from '../architecture.js';
import { inkGate, paintedHall, passageGate, rankStones } from '../world/palace.js';
import { plaque } from '../world/lettering.js';
import { buildingYear, framing } from './avenue.js';
import { plant, field } from '../world/terrain.js';
import { sides, wood, jade, red, soot, pale, hall, platform, crates, timber } from './craft.js';

export function warehouse(s, x, z, yaw, rail = false) {
  const b = s.frame(x, z, yaw);
  const w = rail ? 11 : 7.3,
    d = 5.1,
    h = rail ? 4.6 : 3.89,
    c = rail ? 'cdc3a4' : '9e5640';
  b.box(0, h / 2, 0, w, h, d, c, rail ? 'paper' : 'stone');
  b.box(0, 0.26, 0, w + 0.17, 0.51, d + 0.13, '655b53', 'stone');
  for (const q of sides) {
    const v = q * d * 0.5;
    b.tri([-w / 2, h, v], [w / 2, h, v], [0, h + 1.87, v], c);
    b.quad(
      [q * (w / 2 + 0.5), h - 0.16, -3.18],
      [q * (w / 2 + 0.5), h - 0.16, 3.18],
      [0, h + 1.88, 3.18],
      [0, h + 1.88, -3.18],
      rail ? '444a51' : '534639',
      'roof'
    );
    b.stick([q * (w / 2 + 0.5), h - 0.16, 3.18], [0, h + 1.88, 3.18], 0.121, 'e4d9b5');
    b.box(q * w * 0.46, h * 0.5, v * 1.011, 0.27, h, 0.18, 'c2ab91', 'stone');
    for (let j = 0; j < 4; j++)
      b.box(q * (w * 0.5 + 0.012), 1.13 + j * 0.53, 0.012, 0.062, 0.08, d + 0.14, 'c8ab87');
  }
  for (const u of [-1, 0, 1]) {
    const v = u * w * 0.305;
    b.box(v, u ? 1.86 : 1.34, 2.583, u ? 1.42 : 1.83, u ? 1.89 : 2.68, 0.097, '33302b', 'boards');
    if (u) {
      b.panel(v, 1.86, 2.639, 1.29, 1.74, '769798', 'screen');
      for (const k of [-1, 0, 1]) b.box(v, 1.86 + k * 0.46, 2.667, 1.45, 0.073, 0.064, pale);
      b.box(v, 1.87, 2.659, 0.061, 1.87, 0.08, pale);
    }
    b.box(v, 2.85, 2.72, u ? 1.62 : 2.61, 0.22, 0.39, pale, 'stone');
  }
  b.turn(
    0,
    h + 0.55,
    2.589,
    [
      [0.31, 0],
      [0.29, 0.24]
    ],
    soot,
    'timber',
    8
  );
  if (rail) plaque(b, '인천역', 0, 3.46, 2.745, 2.61, 0.8);
  else plaque(b, '창고', 0, 3.27, 2.745, 1.65, 0.62);
  s.block(0, 0, w, 5.5);
  s.shadow(0, 0, w * 1.39, 8);
}
function governor(s) {
  const b = s.frame(0, -18);
  for (const u of [-1, 0, 1]) {
    const x = u * 14.32,
      d = u ? 6 : 8,
      h = u ? 9.28 : 10.61,
      w = 14.3;
    b.box(x, h / 2, 0, w, h, d, 'b8af99', 'stone');
    for (let i = 0; i < 5; i++) {
      const q = x + (i - 2) * 2.73;
      for (let j = 0; j < 3; j++) {
        b.box(q, 1.47 + j * 2.86, d * 0.5 + 0.05, 1.39, 1.99, 0.16, '474541', 'boards');
        b.panel(q, 1.47 + j * 2.86, d * 0.5 + 0.149, 1.23, 1.84, '585e63', 'screen');
        b.box(q, 1.47 + j * 2.86, d * 0.5 + 0.164, 0.075, 1.82, 0.07, pale);
      }
      b.box(q, h - 0.08, d * 0.5, 2.74, 0.41, 0.81, 'e5d9bc', 'stone');
      if (!u)
        b.turn(
          q,
          0,
          d * 0.5 + 0.62,
          [
            [0.54, 0],
            [0.41, 0.98],
            [0.32, 1.06],
            [0.31, h - 0.69],
            [0.54, h - 0.56],
            [0.54, h - 0.17]
          ],
          'ded6c1',
          'stone',
          8
        );
    }
    for (let j = 1; j < 4; j++) b.box(x, j * 2.86, d * 0.5 + 0.15, w, 0.13, 0.47, 'dcd0b6', 'stone');
    b.box(x, h + 0.16, 0, w + 0.29, 0.39, d + 1.12, soot);
    b.box(x, h + 0.6, 0, w, 0.86, d - 0.41, '576563', 'roof');
  }
  b.turn(
    0,
    11.21,
    0,
    [
      [3.45, 0],
      [3.36, 0.32],
      [3.13, 0.52],
      [2.95, 2.64],
      [3.22, 2.91],
      [3.12, 3.25],
      [2.52, 5.31],
      [1.52, 6.46],
      [0.56, 6.89],
      [0.51, 7.78],
      [0.11, 8.26]
    ],
    '516c61',
    'roof',
    12
  );
  for (let i = 0; i < 12; i++)
    b.stick(
      [3.16 * sin((i * PI) / 6), 14.4, 3.16 * cos((i * PI) / 6)],
      [1.21 * sin((i * PI) / 6), 17.63, 1.21 * cos((i * PI) / 6)],
      0.068,
      '243837'
    );
  s.block(0, 0, 44, 10);
  s.shadow(0, 0, 52, 20, 0.7);
}
export function wheels(b, x, y, z, r) {
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    b.stick(
      [x + r * cos(a), y + r * sin(a), z],
      [x + r * cos(a + 0.4), y + r * sin(a + 0.4), z],
      0.046,
      soot
    );
    if (i % 2 === 0) b.stick([x, y, z], [x + r * cos(a), y + r * sin(a), z], 0.034, wood);
  }
}
export function railway(s, z, tram = false) {
  const b = s.frame(0, z);
  for (const d of sides) b.box(0, 0.046, d * 0.68, 68, 0.069, 0.069, '3c3a35');
  if (!tram) for (let i = -36; i <= 36; i++) b.box(i * 0.86, 0.021, 0, 0.189, 0.045, 1.87, wood, 'timber');
  if (tram) {
    for (const d of sides) {
      for (let i = -2; i <= 2; i++) {
        const x = 6.36 + i * 12.71;
        b.stick([x, 0, d * 2.54], [x, 6.28, d * 2.54], 0.111, '4c3e36', 0.074, 7);
        b.box(x, 5.91, 0, 0.107, 0.132, 5.37, wood);
        b.stick([x, 4.73, d * 2.54], [x, 5.92, d * 1.27], 0.057, soot);
        b.box(x, 4.91, d * 2.54, 0.63, 0.163, 0.54, soot);
        b.box(x, 4.7, d * 2.54, 0.34, 0.36, 0.34, 'ffdd8e', 'lantern');
        (b.lamps ??= []).push([x, 4.69, z + d * 2.54, 0.295]);
        s.block(x, d * 2.54, 0.22, 0.22);
      }
      b.stick([-31, 5.84, d * 0.12], [33, 5.84, d * 0.12], 0.028, soot);
    }
  }
  s.flush();
  const v = s.frame();
  if (tram) {
    v.box(0, 0.847, 0, 6.3, 0.46, 2.36, '44392c', 'timber');
    v.box(0, 1.46, 0, 5.08, 0.944, 2.18, '92382a', 'boards');
    v.box(0, 1.83, 0, 5.22, 0.127, 2.29, 'e2af4c');
    for (const d of sides) {
      for (const x of [-2.12, -1.24, -0.41, 0.41, 1.24, 2.12]) {
        v.box(x, 2.464, 1.056 * d, 0.86, 1.11, 0.098, 'd4b172');
        v.panel(x, 2.464, 1.113 * d, 0.677, 0.926, '799390', 'screen');
        v.box(x, 2.61, d * 1.136, 0.756, 0.064, 0.05, wood);
      }
      for (const q of sides) {
        wheels(v, q * 1.68, 0.49, d * 0.76, 0.392);
        v.box(3.06 * q, 2.05, 1.08 * d, 0.1, 2.07, 0.118, wood);
        v.box(2.887 * q, 1.287, 1.08 * d, 0.81, 0.49, 0.115, wood);
      }
      v.box(d * 3.09, 1.42, 0, 0.181, 0.913, 2.24, red);
      v.box(d * 3.19, 1.68, 0, 0.156, 0.388, 0.377, 'ffe8a1', 'lantern');
    }
    v.box(0, 3.18, 0, 6.62, 0.32, 2.57, '453c36', 'boards');
    v.box(0, 3.45, 0, 4.92, 0.295, 1.72, wood);
    v.box(0, 3.66, 0, 5.31, 0.135, 1.916, '434642');
    v.stick([0.71, 3.63, 0], [-1.74, 5.851, 0], 0.042, soot);
  } else {
    v.box(0, 1.08, 0, 7, 0.39, 2.23, soot);
    v.box(-1.75, 2.29, 0, 2.41, 2.26, 2.29, '2e463f', 'boards');
    v.box(-1.75, 3.42, 0, 2.92, 0.25, 2.62, soot);
    v.stick([-0.55, 1.988, 0], [3.3, 1.988, 0], 0.882, '333638', 0.882, 14, 'timber');
    for (let j = 0; j < 5; j++)
      v.stick([j * 0.78, 1.988, 0], [j * 0.78 + 0.083, 1.988, 0], 0.894, '817054', 0.894, 12);
    v.turn(
      2.64,
      2.69,
      0,
      [
        [0.18, 0],
        [0.26, 0.82],
        [0.46, 1.21],
        [0.422, 1.418]
      ],
      soot,
      'timber'
    );
    for (const d of sides) {
      v.panel(-1.716, 2.539, d * 1.164, 1.37, 1.07, '899b92', 'screen');
      for (let j = -1; j < 3; j++) wheels(v, j * 1.54 - 0.36, 0.711, d * 1.12, 0.65);
      v.box(0.4, 0.71, d * 1.16, 5.4, 0.12, 0.122, '92825c');
    }
  }
  const car = s.painting.add(v);
  s.b = null;
  s.flush();
  car.position.set(-7, 0, z);
  car.userData.boat = true;
  s.town.transport = { car, z, tram };
  if (tram && (s.town.stop.year===1899 || s.town.stop.year>=1926)) {
    // The first car enters the view from the west. Leave the near lane open.
    s.town.transport.phase=s.town.stop.year===1899?-.119:.46;
  }
  if (!tram) {
    s.frame(-7, z);
    s.block(0, 0, 7.1, 2.35);
  }
}
// The front of the palace stays at the same coordinates when the year changes.
function audienceCourt(s,early) {
 // On the central path the raised strip is reserved for the king.
 const b=s.frame(0,-29);
 // The two rows of carved stones belong to the rebuilt court only.
 if (!early) rankStones(s, -6.34, .95);
 for(const q of sides){
   for(let i=0;i<8;i++){
     const x=q*10.94,z=i*2.39-8;
     b.stick([x,0,z],[x,2.83,z],.136,red,.108,7,'timber');
     b.box(x,2.69,z,.74,.19,.67,jade);
     b.box(x,2.47,z,.38,.11,.54,'ab7037');
     b.box(x,2.93,z,1.92,.18,2.4,wood,'boards');
     b.stick([x,3.46,z-1.23],[x,3.46,z+1.23],.116,soot,.12,6);
     for(const sign of sides)b.quad([x,3.49,z-1.22],[x,3.49,z+1.22],[x+sign*1.46,2.98,z+1.22],[x+sign*1.46,2.98,z-1.22],'868783','roof');
     s.block(x,z,.33,.34);
   }
 }
 for(let i=0;i<12;i++)for(let j=-2;j<=2;j++)b.flat(j*.83,.024,i*1.01-6,.81,.996,j===0?'decfbb':i%2?'c5b9a4':'c8bca8','stone');
 if(early){
   passageGate(s,0,-22,'弘禮門',false);
   platform(s,0,-41,17.5,10.7,.96);
   paintedHall(s,0,-41,14,7.72,.96,3.74,5,{roofRise:1.69,rich:false});
   paintedHall(s,0,-41,11.92,6.18,5.04,3.02,5,{sign:'勤政殿',roofRise:2.88,rich:false});
 }
 s.flush();
}
export function capital(s) {
  const { town } = s,
    y = town.stop.modelYear ?? town.stop.year;
  const ruined = y === 1600 || y === 1796,
    blocked = y >= 1935;
  const rich = y >= 1867;
  if (buildingYear(town.stop.year)) framing(s,town.stop.year);
  else if (blocked) governor(s);
  else if (ruined) {
    for (const z of [-10, -31]) {
      platform(s, 0, z, 17, 4, 0.28, 2);
      const b = s.frame(0, z);
      for (let i = -4; i <= 4; i++)
        for (const q of sides) {
          b.turn(
            i * 1.89,
            0.25,
            q * 1.46,
            [
              [0.32, 0],
              [0.31, 0.24],
              [0.22, 0.28]
            ],
            '978873',
            'stone',
            7
          );
          if (y === 1600 && i % 3 === 0)
            b.stick(
              [i * 1.89, 0.48, q * 1.46],
              [i * 1.89 + 0.14, 1.6 + s.rand() * 1.4, q * 1.46],
              0.181,
              soot,
              0.16,
              6,
              'timber'
            );
        }
    }
    const b = s.frame();
    timber(b, -7, -5);
    for (let j = 0; j < 9; j++)
      plant(
        s,
        (j % 2 ? 1 : -1) * (10 + s.rand() * 6),
        -10 - j * 2.8,
        4.8 + s.rand() * 5,
        j % 3 ? 'pine' : 'maple'
      );
    if (y === 1796) field(s, 5, -18, 6, 5);
    const rem=s.frame(0,-10);
    for(let j=0;j<155;j++){
      const x=s.rand()*16-8,z=s.rand()*4-2;
      if(y===1796){
        for(let l=-1;l<=1;l++)
          rem.tri([x-.04,.29,z],[x+.039,.29,z+.018],[x+l*.14,.34+s.rand()*.68,z+s.rand()*.14],l?'7b803d':'a89948');
      }else{
        rem.box(x,.31+s.rand()*.035,z,.104+s.rand()*.18,.062,.184,j%3?'443932':'967a62','stone');
      }
    }
  } else {
    inkGate(s, -11, rich && y !== 1919);
    for (const d of sides) {
      const b = s.frame(d * 17, -11);
      b.box(0, 1.43, 0, 12, 2.86, 1.01, 'd7c8ac', 'stone');
      roof(b, 12.22, 1.52, 2.89, 0.46, false, true);
      s.block(0, 0, 12, 1.12);
    }
    if (y<1919) audienceCourt(s,!rich);
    if (rich && y !== 1919) {
      passageGate(s, 0, -23, '興禮門', true);
      platform(s, 0, -42, 19.6, 12, 1.21);
      paintedHall(s, 0, -42, 16, 9, 1.21, 4.5, 5, { roofRise: 2.14 });
      paintedHall(s, 0, -42, 13.6, 7.56, 5.945, 3.51, 5, { sign: '勤政殿', roofRise: 3.4 });
      s.flush();
      const pool = [-29, -37, -15, -19];
      town.pools = [pool];
      const b = s.frame(-22, -28);
      b.flat(0, 0.024, 0, 14, 18, '75a8a1', 'paper');
      s.block(0, 0, 14, 18);
      for (let i = -3; i <= 3; i++)
        for (let j = -2; j <= 2; j++) {
          b.box(i * 1.72, 1.22, j * 1.69, 0.24, 2.44, 0.26, pale, 'stone');
        }
      paintedHall(s, -22, -28, 10.4, 6.86, 2.47, 2.71, 5, {
        open: true,
        sign: '慶會樓',
        rail: true,
        rich: false,
        roofRise: 2.76
      });
      if (y >= 1887) {
        hall(s, 16, -39, 10, 3.25, wood);
        for (let j = 0; j < 4; j++) {
          const u = 12 + j * 2.75,
            v = -34;
          const b = s.frame(u, v);
          b.box(0, 1.61, 0, 0.077, 3.24, 0.076, soot);
          b.box(0, 3.18, 0, 0.24, 0.31, 0.22, 'fffcc1', 'lantern');
          (b.lamps ??= []).push([u, 3.16, v, 0.56]);
        }
      }
    } else if(y===1919) {
      hall(s, 0, -38, 14, 3.47, y === 1919 ? '76604c' : '864b33', 0.61, 2);
      platform(s, 0, -38, 16, 9, 0.62);
      if (y === 1919) timber(s.frame(), 8, -27);
    }
  }
  for (const d of sides) {
    for (let i = 0; i < 3; i++) {
      const x = d * (i === 0 ? 12.5 : 10.5),
        z = i === 0 ? -2 : i === 1 ? 15.3 : 21.81;
      s.frame(x, z, (-d * PI) / 2);
      if (y >= 1900 && i === 2) warehouse(s, x + d * 2.9, z, (-d * PI) / 2);
      else
        house(s, 6.46, i === 0 ? '' : i === 1 ? '紙' : '布', i ? 3.14 : 4.21, 5.51, {
          shade: i === 1 ? '795347' : null,
          plain: y < 1600 || y === 1944,
          cloth: i === 2
        });
      s.flush();
    }
  }
  if (y >= 1900) railway(s, 10, true);
  if (y === 1919) {
    const b = s.frame(18, 5.61);
    b.box(0, 0.94, 0, 10, 1.88, 0.34, pale, 'stone');
    roof(b, 10.4, 1.47, 1.98, 0.46, false, true);
    s.block(0, 0, 10, 0.49);
    for (let i = 0; i < 8; i++)
      b.stick(
        [2.15 * cos((i * PI) / 4), 0, 2.15 * sin((i * PI) / 4)],
        [2.15 * cos((i * PI) / 4), 3.62, 2.15 * sin((i * PI) / 4)],
        0.125,
        red
      );
    roof(b, 6.21, 6.21, 3.62, 2.1);
    s.block(0, 0, 4.3, 4.3);
  }
}
