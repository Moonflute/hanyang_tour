import { InkBatch, PI, sin, cos, tint } from '../geometry.js';
import { random } from '../art.js';
import { lantern } from '../architecture.js';
import { inscription } from './lettering.js';
import { rock } from './terrain.js';
import { mountainLane, distantRoofs, trailHeight } from './highlands.js';
import { forked, bankSide, forkWidth, ridgeName, onSpur } from './slopes.js';
import { vignette } from './passages.js';
import { isSpan } from './waybook.js';
import { landscape, paperLight, passers } from './waysides.js';
import { byId } from './gazetteer.js';
import { lookout } from './workshop.js';
import {
  byTown,
  direction,
  junction,
  world,
  local,
  frameFor,
  advance,
  branch,
  level,
  halfSpan,
  length,
  middle,
  bend,
  roads,
  ease
} from './connections.js';

const wood = '624331',
  black = '363330',
  red = 'a5412c',
  white = 'fff4d2';
const both = [-1, 1];
const country = [
  ['솔고개', 'abb283', 'b9ad80', '506141', 'a84b2b', 'ede6d1'],
  ['바윗재', '747860', 'ab9766', '374d49', 'bf6c36', 'ded9c7'],
  ['강나루 길', '9d9f6a', 'c8a767', '475f48', 'b58340', 'eddebe'],
  ['대숲 고개', 'a2ad6e', 'aba366', '476546', 'e59181', 'efe9c9'],
  ['붉은 흙길', 'ab9169', 'bb8561', '49634e', 'ad4b36', 'edc5a4'],
  ['들판길', 'b5a56e', 'd7ab58', '536144', 'b57132', 'f3dcad'],
  ['진달래재', '8a916a', 'b99775', '3f5548', 'bc6a8a', 'edddce'],
  ['북풍 고개', 'd9d6cb', 'adb3a4', '586b65', '6e8175', 'f8f5ee']
];

export function roadTitle(edge) {
  return edge.title;
}
function notice(s, x, z, angle, name, dir = 0, addBlock = true, base = 0, back = name) {
  const b = s.frame(x, z, angle, base);
  b.box(0, 1.261, 0, 0.182, 2.541, 0.164, wood, 'timber');
  b.box(0, 2.413, 0, 0.286, 0.115, 0.243, black);
  for (const q of [1, -1]) {
    if (q === 1) b.box(0.022 * dir, 1.92, 0, 1.976, 0.614, 0.186, 'ac794b', 'timber');
    inscription(b, q > 0 ? name : back, dir * 0.024, 1.92, q * 0.109, dir ? 1.409 : 1.833, 0.528, q < 0);
    if (dir) {
      const depth = q * 0.104;
      b.tri([dir * 0.778, 1.759, depth], [dir * 0.966, 1.927, depth], [dir * 0.778, 2.117, depth], white);
      b.tri(
        [dir * 0.95, 1.598, q * 0.07],
        [dir * 1.277, 1.922, q * 0.07],
        [dir * 0.95, 2.241, q * 0.07],
        wood
      );
    }
  }
  if (addBlock) s.block(0, 0, 0.3, 0.3);
}
function crossingSign(s, x, z, a, stops) {
  const b = s.frame(x, z, a);
  b.box(0, 1.603, 0, 0.193, 3.213, 0.196, wood, 'timber');
  b.box(0, 3.22, 0, 0.283, 0.171, 0.271, wood);
  b.stick([0, 3.281, 0], [0, 3.663, 0], 0.153, black, 0.012, 6);
  for (const [j, t] of stops.entries()) {
    const name = byId.get(t.to).name;
    const dir = -t.dir,
      y = 2.719 - j * 0.652;
    b.box(0, y, 0, 2.148, 0.601, 0.223, wood, 'timber');
    inscription(b, name, 0, y, 0.12, 1.515, 0.546);
    if (dir) {
      b.tri([dir * 1.021, y - 0.303, 0.066], [dir * 1.423, y, 0.066], [dir * 1.021, y + 0.302, 0.066], wood);
      b.tri([dir * 0.873, y - 0.18, 0.121], [dir * 1.119, y, 0.121], [dir * 0.873, y + 0.18, 0.121], white);
    } else b.tri([0.831, y - 0.113, 0.121], [0.981, y + 0.154, 0.121], [1.113, y - 0.113, 0.121], white);
    inscription(b, j === 0 ? '마을로' : j === 1 ? s.town.stop.name : '장터', 0, y, -0.12, 1.526, 0.541, true);
  }
  s.block(0, 0, 0.301, 0.293);
  s.shadow(0, 0, 2.54, 1.64);
}
function gate(s, x, z, title, base = 0) {
  const b = s.frame(x, z, PI, base);
  for (const q of both) {
    b.box(q * 3.231, 0.291, 0, 0.593, 0.641, 0.623, 'bba78c', 'stone', false);
    b.stick([q * 3.231, 0.4, 0], [q * 3.231, 4.722, 0], 0.143, red, 0.131, 8, 'timber');
    b.stick([q * 3.246, 3.572, 0], [q * 3.481, 4.326, 0], 0.091, wood);
    b.box(q * 3.246, 4.706, 0, 0.316, 0.182, 0.334, black);
    lantern(b, q * 2.844, 3.318, 0, 0.223);
    s.block(q * 3.231, 0, 0.521, 0.427);
  }
  b.box(0, 4.371, 0, 7.839, 0.203, 0.219, red, 'timber');
  b.box(0, 3.912, 0, 7.786, 0.142, 0.182, wood, 'timber');
  for (let j = -11; j <= 11; j++) b.stick([j * 0.295, 3.979, 0], [j * 0.295, 4.724, 0], 0.039, red, 0.022, 4);
  b.box(0, 4.141, 0, 2.294, 0.809, 0.271, '714131', 'boards');
  inscription(b, title, 0, 4.147, 0.143, 2.178, 0.756);
  inscription(b, s.town.stop.name, 0, 4.147, -0.143, 2.178, 0.756, true);
}

// Distant slopes use a few tapered strokes and crossed clusters of pine
// needles. Full village trees and their collision hulls stay in the town.
function roadsideTree(b, x, y, z, h, species, rng, deciduous = false) {
  const c = species,
    q = (rng() - 0.51) * h * 0.312;
  const p = [x + q * 0.41, y + h * 0.41, z + 0.14];
  b.stick([x, y - 0.12, z], p, h * 0.028, '61513e', h * 0.018, 4, 'timber');
  b.stick(p, [x + q, y + h, z - 0.528], h * 0.021, '4a3c31', 0.031, 4, 'timber');
  const mark = deciduous ? 'maple' : 'pine';
  for (let i = 0; i < 6; i++) {
    const a = i * 2.324 + x;
    const j = (i + 1) / 6;
    const radius = h * (0.077 + 0.167 * (1 - j)) * sin(i * 0.632 + 0.7);
    const u = x + q * (0.41 + j * 0.59) + cos(a) * radius,
      v = z + sin(a) * radius;
    const g = y + h * (0.511 + j * 0.463);
    const m = h * (0.194 + 0.102 * rng());
    const f = m * (deciduous ? 0.72 : 0.371);
    if (i < 4) b.stick([x + q * (0.413 + j * 0.41), g - 0.764, z], [u, g, v], 0.07, '50423b', 0.017, 3);
    b.panel(u, g, v, m * 2.281, f * 2.082, tint(c, 0.812 + rng() * 0.54), mark);
    b.quad(
      [u - 0.237 * m, g + f, v - m],
      [u + 0.111 * m, g + f * 0.83, v + m],
      [u + 0.111 * m, g - f, v + m],
      [u - 0.237 * m, g - f, v - m],
      c,
      mark
    );
  }
}
// Street lamps are built in the edge's frame. Their absolute coordinates
// are transformed once per approach, like the vertices and the road signs.
const lampSide=(e,k)=>forked(e)&&(k===0||k===3)?-bankSide(e):k%2?1:-1;

function trail(s, edge) {
  const link = roads[edge.index];
  const crossing = isSpan(edge.kind);
  const f = frameFor(edge);
  const rng = random(edge.seed);
  const pa = country[byId.get(link.a).province],
    pb = country[byId.get(link.b).province];
  for (let sector = 0; sector < 4; sector++) {
    const b = s.frame(...f);
    const start = 10 + sector * 31;
    const region = byId.get(sector < 2 ? link.a : link.b).province;
    const end = start + 31;
    const paint = (u, v, h = 0) => [u, level(edge, u) + 0.039 + h, bend(edge, u) + v];
    const tread = (x, d) => d * (0.79 + 0.119 * sin(x * 0.38)) + 0.194 * sin(x * 0.29 + 0.932);
    const cart = (x, d, w) => paint(x, tread(x, d) + w, 0.006);
    const ridge = (u, v, dy) => {
      const c = bend(edge, u),
        a = Math.min(u, length - u);
      // Keep the outer slope beyond the village wall, even on a
      // projecting headland. The same envelope is used on both approaches.
      const width = 10 + ease((a - 14) / 22) * 3.65 + ease((a - 54) / 17) * 13;
      // Both views of this hill must leave the same space for the river
      // below Mandaeru. Ease the outer edge behind the opposite bank.
      const bank =
        link.a === 'andong' && link.b === 'danyang' ? ease((u - 11) / 10) * ease((71 - u) / 16) : 0;
      const left = -width + bank * (width - 7.421);
      const z = Math.max(left, Math.min(width, c + v));
      // A thin open end used to show daylight beneath the hillside
      // when seen from the yard (the road itself can be 2 m higher).
      const y = Math.abs(v) > 28 ? -1.202 : level(edge, u) + dy;
      return [u, y, z];
    };
    if(forked(edge))mountainLane(s,edge,sector,country[region]);
    else for (let k = 0; k < 16; k++) {
      const u = start + (31 * k) / 16,
        t = start + (31 * (k + 1)) / 16;
      const style = rng() < ease((u - 45) / 54) ? pb : pa;
      const w = (a) => 3.211 + 0.211 * sin(0.34 * a);
      const low = level(edge, u);
      const centre = Math.abs(0.5 * (u + t) - middle) < halfSpan;
      if (centre && crossing) continue;
      b.quad(
        paint(u, -w(u)),
        paint(t, -w(t)),
        paint(t, w(t)),
        paint(u, w(u)),
        style[5],
        style === country[7] ? 'paper' : 'earth',
        [
          [0, (k % 4) / 4],
          [0, ((k % 4) + 1) / 4],
          [1, ((k % 4) + 1) / 4],
          [1, (k % 4) / 4]
        ]
      );
      for (const d of both) {
        const v = bend(edge, u) + d * w(u);
        if (centre && edge.kind === 'coast' && d === bankSide(edge)) {
          b.quad(
            paint(u, d * w(u)),
            paint(t, d * w(t)),
            paint(t, 3.832 * d),
            paint(u, 3.832 * d),
            'ad967a',
            'earth'
          );
          continue;
        }
        const c = tint(style[1], 0.96 + 0.29 * rng());
        b.quad(
          paint(u, d * w(u)),
          paint(t, d * w(t)),
          ridge(t, d * 6.34, 0.031),
          ridge(u, d * 6.34, 0.031),
          c,
          'earth'
        );
        // Cart tracks wind slightly apart. A broken stroke follows their edges.
        const rut = (x) => 0.049 + 0.027 * sin(0.84 * x + edge.index) + 0.024 * cos(1.929 * x * d + 0.56);
        b.quad(
          cart(u, d, -rut(u)),
          cart(t, d, -rut(t)),
          cart(t, d, rut(t)),
          cart(u, d, rut(u)),
          tint(style[5], 0.86 + 0.065 * sin(0.937 * u)),
          'earth'
        );
        if ((k + sector + edge.index) % 3) {
          b.tri(cart(u, d, 0.12), cart(t, d, 0.06), cart(t, d, 0.091), tint(style[5], 0.81));
        }
        if ((k + d) % 3) {
          const l = d * (4.64 + 0.282 * sin(0.768 * u));
          s.shadows.quad(
            paint(u, l - d * 2.04, 0.021),
            paint(t, l - d * 1.71, 0.021),
            paint(t, l + d * 1.62, 0.021),
            paint(u, l + d * 1.54, 0.021),
            '463d29',
            'shade',
            undefined,
            0.33
          );
        }
        for (let n = 0; n < 2; n++) {
          const x = u + (t - u) * rng(),
            y = level(edge, x) + 0.061;
          const z = bend(edge, x) + d * (2.79 + 0.426 * rng());
          b.tri([x, y, z], [x + 0.457, y, z - 0.081], [x + 0.738, y, z + 0.121], style[2]);
        }
        const height = (a) => 0.577 + 0.464 * sin(0.32 * a) + 0.171 * cos(a * 0.43);
        const rise = (a) => 2.96 + sin(0.168 * a + edge.index) * 1.23 + sin(a * 0.641) * 0.379;
        b.quad(
          ridge(u, d * 6.34, 0.029),
          ridge(t, d * 6.34, 0.029),
          ridge(t, d * 9.1, height(t)),
          ridge(u, d * 9.1, height(u)),
          style[1],
          'earth'
        );
        b.quad(
          ridge(u, d * 9.1, height(u)),
          ridge(t, d * 9.1, height(t)),
          ridge(t, d * 14, rise(t)),
          ridge(u, d * 14, rise(u)),
          tint(style[1], 0.78),
          'earth'
        );
        b.quad(
          ridge(u, d * 14, rise(u)),
          ridge(t, d * 14, rise(t)),
          ridge(t, d * 29, -0.05),
          ridge(u, d * 29, -0.05),
          style[1],
          'paper'
        );
        if (Math.abs(u - middle) < 14) {
          const cover = region === 7 ? 'e8f2f4' : style[3];
          for (let j = 0; j < 4; j++) {
            const x = u + rng() * 1.919;
            const y = level(edge, x) + 0.031;
            const z = bend(edge, x) + d * (w(x) + 0.089 + rng() * 1.413);
            for (let n = -1; n < 2; n++)
              b.tri(
                [x - 0.043, y, z],
                [x + 0.041, y, z + 0.049],
                [x + n * rng() * 0.264, y + 0.09 + rng() * 0.276, z + d * 0.216],
                n ? cover : style[4]
              );
          }
          continue;
        }
        if (
          k %
            (region === 0
              ? 4
              : region === 5 || region === 7
                ? 17
                : region === 3 || region === 6 || region === 2
                  ? 9
                  : 6) ===
          1
        ) {
          const off = d * (6.059 + rng() * 2.8);
          const g = 3.281 + rng() * 4.73;
          roadsideTree(
            b,
            u,
            low + 0.136,
            bend(edge, u) + off,
            g,
            rng() > 0.75 ? style[4] : style[3],
            rng,
            k % 6 === 3
          );
        }
        if (k % 3 === 1) {
          const h = 0.574 + rng() * 2.29;
          const n = rng() > 0.64 ? style[4] : style[3];
          b.panel(u, low + h * 0.354, v + d * (1.758 + 0.618 * rng()), 2.596, h, n, 'pine');
        }
        // Clumps of wild grass and flowers near the edge of the path.
        for (let m = 0; m < 3; m++) {
          const r = 0.143 + rng() * 0.262;
          const x = u + rng() * 1.43;
          const z = v + d * rng() * 1.54;
          const y = level(edge, x) + 0.027;
          b.tri([x, y, z], [x + 0.186, y + r, z], [x + 0.054, y, z + 0.05], m % 2 ? style[3] : style[2]);
          if (m === 2) b.panel(x + 0.186, y + r, z, 0.113, 0.116, style[4], 'disc');
          else b.tri([x, y, z], [x - 0.102, y + r * 0.76, z + 0.219], [x + 0.076, y, z - 0.045], style[3]);
        }
      }
    }
    if(!forked(edge)){
      landscape(s, edge, sector, region, roadsideTree);
      if(sector===1||sector===2){
        const u=sector===1?49:95;
        const side=(edge.index%2===0?1:-1)*(sector===1?1:-1);
        distantRoofs(s.frame(...f),u,level(edge,u)+2.1,bend(edge,u)+side*10.49,1.42,region);
      }
    }
    const a = start + 15,
      v = bend(edge, a);
    const side=lampSide(edge,sector);
    const q = world(edge, a, v + side * 3.342);
    const h = level(edge, a);
    const g = s.frame(q.x, q.z, f[2] + PI, h);
    g.box(0, 1.36, 0, 0.139, 2.72, 0.138, wood, 'timber', false);
    g.box(0, 2.515, 0, 1.108, 0.097, 0.115, wood);
    paperLight(g, side * 0.384, 1.807, 0, 0.189);
    if (sector === 1 || sector === 2) {
      const p = world(edge, a + 2, bend(edge, a + 2) - side * 3.346);
      notice(
        s,
        p.x,
        p.z,
        f[2] - PI / 2,
        byId.get(link.b).name,
        0,
        false,
        level(edge, a + 2),
        byId.get(link.a).name
      );
      if (sector === (edge.reverse ? 2 : 1)) {
        const entry = { ...p, kind: 'mile', name: edge.title, edge };
        townMarker(s.town, edge, entry);
      }
    }
    if (sector === 1 && !forked(edge)) vignette(s, edge);
    s.flush();
  }
}
function townMarker(town, edge, entry) {
  const d = edge.reverse ? -1 : 1;
  if(forked(edge)){
    const side=bankSide(edge);
    const point=a=>world(edge,d>0?a:length-a,bend(edge,d>0?a:length-a)+side*forkWidth(edge,a));
    const spot=point(31.72),target=point(38.41);
    const sea=edge.kind==='coast';
    const focus=sea?world(edge,middle-32.9*d,side*18.5):target;
    const view=lookout(spot.x,spot.z,focus.x,focus.z,sea?-.337:-.073);
    const peak={...spot,arrival:view,wayside:true,spur:true,to:edge.to,name:ridgeName(edge)};
    town['ridge-'+edge.to]=peak;
    const from=point(19.38),toward=point(25.5);
    town['climb-'+edge.to]={name:peak.name,arrival:lookout(from.x,from.z,toward.x,toward.z,.274)};
  }
  const span = isSpan(edge.kind),
    open = edge.kind === 'coast' || edge.kind === 'falls';
  const x = middle - d * (span || open ? 8.34 : edge.kind === 'gate' ? 12.772 : 6.62);
  const side =
    edge.kind === 'coast'
      ? bankSide(edge)
      : edge.kind === 'falls'
        ? edge.index % 2
          ? -1
          : 1
        : edge.kind === 'pontoon'
          ? -1
          : edge.kind === 'timber'
            ? edge.index % 2
              ? 1
              : -1
            : edge.kind === 'grain' || edge.kind === 'tea' || edge.kind === 'dry' || edge.kind === 'cloth'
              ? d
              : 0;
  const view = world(edge, x, bend(edge, x) + side * (span ? 1.6 : 0.543));
  const interest = { falls: 10.492, pontoon: 6.02, timber: 5.89, coast: 10.3 };
  const target = world(edge, middle, bend(edge, middle) + side * (interest[edge.kind] ?? 6.53));
  const pitch =
    edge.kind === 'falls'
      ? 0.18
      : edge.kind === 'pontoon'
        ? -0.223
        : edge.kind === 'gate' || edge.kind === 'crag'
          ? 0.202
          : span || open
            ? -0.177
            : 0.027;
  town['way-' + edge.to] = {
    ...view,
    name: edge.title,
    wayside: true,
    to: edge.to,
    arrival: lookout(view.x, view.z, target.x, target.z, pitch)
  };
  const u = edge.reverse ? 89 : 58;
  // Look diagonally from the road even where the bend turns away from the board.
  const v = bend(edge, u) - d * 3.346;
  const start = world(edge, u - d * 1.65, v + d * 2.3);
  const dy = level(edge,u) - level(edge,u - d * 1.65);
  entry.face = lookout(start.x, start.z, entry.x, entry.z, Math.atan2(dy + .32, 2.83));
  town.actors.push(entry);
}

export function ferryPosition(sail) {
  const { edge } = sail;
  const u = edge.reverse ? length - sail.u : sail.u;
  const p = world(edge, u, 0);
  const theta = direction(edge.dir);
  const boat = sail.boat;
  boat.position.set(p.x, 0, p.z);
  boat.rotation.y = theta;
}
function sea(s, edge) {
  const rng = random(edge.seed);
  const frame = frameFor(edge);
  let b = s.frame(...frame);
  b.flat(middle, -1.08, 0, length - 24, 61, 'ff00ff', 'white', 0);
  for (const d of both) {
    const u = d < 0 ? 10 : length - 10;
    b.box(u, -0.557, 0, 4.422, 1.088, 15.786, 'c1ad85', 'stone', false);
    b.box(u - d * 2, 0.018, 0, 3.727, 0.112, 2.6, '856647', 'boards');
    for (let k = 0; k < 6; k++) {
      const x = 29 + rng() * 86;
      const near = ease((Math.min(x, length - x) - 50) / 19);
      const offset = 7.54 + near * 4.11 + rng() * (2.11 + 8.12 * near);
      rock(
        { ...s, rand: rng, pick: (a) => a[Math.floor(rng() * a.length)] },
        x,
        -1.64,
        d * offset,
        1.39 + rng() * (1.48 + 4.384 * near),
        2.028 + rng() * (2.91 + 2.419 * near),
        'peak',
        7
      );
    }
    for (let k = 0; k < 7; k++) {
      const x = 28 + rng() * 88;
      const z = d * (6.9 + rng() * (4.8 + 10 * ease((Math.min(x, length - x) - 51) / 19)));
      b.stick([x, -1.054, z], [x, 3.49, z], 0.045, wood);
      b.box(x, -0.94, z, 3.63, 0.45, 1.282, wood, 'boards');
      b.quad(
        [x - 0.012, 3.306, z],
        [x + 1.518, 2.624, z],
        [x + 1.761, -0.33, z],
        [x + 0.031, -0.409, z],
        white,
        'weave'
      );
    }
  }
  s.flush();
  const boat = new InkBatch();
  for (let j = -5; j < 5; j++) {
    const a = j * 0.54,
      c = (j + 1) * 0.54;
    const w = (x) => 1.077 - 0.523 * (x / 2.7) ** 2;
    boat.flat((a + c) * 0.5, 0.018, 0, 0.541, w(a + c > 0 ? c : a) * 2, 'ad885a', 'boards');
    for (const d of both) {
      const point = (x, upper) => [
        x,
        upper ? 0.331 + 0.041 * x * x : -1.21,
        d * w(x) * (upper ? 1.146 : 0.63)
      ];
      boat.quad(point(a, true), point(c, true), point(c, false), point(a, false), '825d40', 'boards');
      boat.stick(point(a, true), point(c, true), 0.069, wood);
    }
  }
  for (const d of both) {
    boat.box(2.576 * d, 0.081, 0, 0.2, 0.881, 1.351, wood, 'boards');
    boat.stick([1.749, 0.646, 0.938 * d], [-1.765, -0.774, 2.72 * d], 0.043, '4e3626');
    boat.box(0.02, 0.274, 0.865 * d, 1.66, 0.144, 0.173, wood);
  }
  boat.stick([-1.511, 0.063, -0.926], [-1.511, 2.449, -0.926], 0.054, wood);
  boat.box(-1.511, 2.334, -0.926, 1.078, 0.082, 0.102, wood);
  lantern(boat, -1.08, 1.583, -0.926, 0.184);
  // No fixed light field entry for a moving lantern.
  boat.lamps = [];
  const mesh = s.painting.add(boat);
  mesh.userData.boat = true;
  const sail = { edge, boat: mesh, u: 16.151 };
  (s.town.boats ??= []).push(sail);
  ferryPosition(sail);
}

function lanes(s, e) {
  const to = byId.get(e.to);
  // Curve collision edges along the hill. Overlap the ends of adjacent
  // spans to avoid a diagonal shortcut into a neighbouring town's terrain.
  const at = (d) => (e.reverse ? length - d : d);
  if (!e.water)
    for (let k = 0; k < 18; k++) {
      const u = 6 + k * 4;
      const v = bend(e, at(u + 2)) * (e.reverse ? -1 : 1);
      if(forked(e)&&u>=10 && u<=54){
        // Support both paths and keep feet away from sheer rock. Short
        // intersecting sections leave enough room for hand steering.
        for(let n=0;n<4;n++){
          const x=at(u+n+.5),split=forkWidth(e,x),d=bankSide(e),centre=bend(e,x);
          const block=(a,b)=>{
            if(b<=a+.08)return;
            const p=world(e,x,centre+d*(a+b)*.5);
            s.frame();
            s.block(p.x,p.z,e.dir?1.04:b-a,e.dir?b-a:1.04);
          };
          block(Math.max(-11,-12.72-centre*d),-3.03);
          block(Math.max(3.27,split+1.91),Math.min(12,12.72-centre*d));
          if(split>4.49)block(2.42,split-1.65);
        }
        continue;
      }
      for (const side of both) {
        const a = e.dir ? e.dir * (u + 2) : -v - side * 10.332;
        const c = e.dir ? junction + e.dir * (v + side * 10.332) : junction + u + 2;
        s.frame();
        // On the tightest bends the back of a bank used to project into
        // the neighbouring walled garden. Keep its road-facing edge and
        // stop the opposite edge in the strip between town and road.
        if (e.dir) {
          const low = Math.max(c - 5.072, 23);
          s.block(a, (low + c + 5.072) * 0.5, 4.18, c + 5.072 - low);
        } else s.block(a, c, 10.144, 4.18);
      }
    }
  if (e.water) {
    const a = world(e, at(13));
    s.frame();
    for (const side of both) {
      const x = e.dir ? a.x : side * 6.373,
        z = e.dir ? junction + side * 6.373 : a.z;
      s.block(x, z, e.dir ? 14.15 : 10.778, e.dir ? 10.778 : 14.15);
    }
    s.block(a.x + e.dir * 0.83, a.z + (!e.dir ? 0.83 : 0), e.dir ? 0.34 : 3.19, e.dir ? 3.19 : 0.34);
    const q = world(e, at(11.013), 1.599);
    const boatLabel = to.name + ' 나룻배';
    notice(s, q.x, q.z, direction(e.dir) - PI / 2, to.name, 0, true, 0, s.town.stop.name);
    const pier = world(e, at(14.5));
    s.town.actors.push({ kind: 'launch', name: boatLabel, x: pier.x, z: pier.z, edge: e });
    return;
  }
  for (let k = 0; k < 4; k++) {
    const u = 25 + k * 31;
    if (at(u) > middle) continue;
    const v = bend(e, u) + lampSide(e,k) * 3.342;
    const p = world(e, u, v);
    s.frame();
    s.block(p.x, p.z, 0.18, 0.19);
    if (k === 1 || k === 2) {
      const q = world(e, u + 2, bend(e, u + 2) - lampSide(e,k) * 3.346);
      s.block(q.x, q.z, 0.261, 0.26);
    }
  }
}
export function roadSurface(town) {
  const oldArea = town.area,
    oldLevel = town.elevation;
  const localTown = { exits: town.exits },
    here = town.stop.name;
  town.area = (p) => {
    if (p.z < 24.8) return oldArea(p);
    const e = branch(localTown, p);
    if (!e) return p.z < 30 ? '팔도길' : '팔도 갈림길';
    if(forked(e)){
      const [u,v]=local(e,p);
      if(onSpur(e,u,v-bend(e,u)))return ridgeName(e)+' · '+byId.get(e.to).name+' 길';
    }
    const outward = e.dir ? sin(p.yaw) * e.dir : -cos(p.yaw);
    if (Math.abs(outward)<.18) return roadTitle(e);
    return roadTitle(e) + ' · ' + (outward < 0 ? here : byId.get(e.to).name) + ' 쪽';
  };
  town.elevation = (p) => {
    if (p.z < 25) return oldLevel(p);
    const e = branch(localTown, p);
    if (!e) return 0;
    const [u,v] = local(e, p);
    if (e.water) return 0.018;
    return forked(e) ? trailHeight(e, u, v) : level(e, u) + 0.039;
  };
}

export function roadside(s) {
  s.flush();
  const { town } = s,
    entries = s.painting.scene.children;
  let mark = entries.length;
  function finish(edge) {
    s.flush();
    for (; mark < entries.length; mark++) {
      const tag = entries[mark].userData;
      tag.wayside = true;
      if (edge) tag.road = edge.index;
    }
  }
  const exits = (town.exits = byTown.get(town.stop.id));
  const straight = exits.some((e) => !e.dir);
  const south = town.south ?? town.fence[1];
  town.blocks.push([6.37, south[1], south[2], 31.79]);
  south[2] = -6.37;
  south[3] = 31.79;
  const [left, top, right] = town.mapBounds;
  town.chartBounds = [left, top, right, 48];
  town.mapBounds = [-78, top, 78, straight ? 115 : 48];
  roadSurface(town);

  // The little yard is shared by both roads. Keep a broad avenue open
  // from the village so walkers can enter directly from either side.
  const style = country[town.stop.province];
  const tinting = town.snow ? 'f8f4ea' : style[5];
  let b = s.frame();
  b.flat(0, 0.001, 37, 20.14, 19.13, tinting, 'earth');
  b.flat(0, 0.005, 29.451, 8.65, 6.08, tinting, 'earth');
  b.flat(0, 0.011, 37, 20.19, 6.414, 'e5d7b7', 'earth');
  for (let i = 0; i < 235; i++) {
    const x = (s.rand() - 0.5) * 19.64,
      z = 27.59 + s.rand() * 18.15;
    const h = s.rand() * 0.112;
    b.tri(
      [x, 0.015, z],
      [x + h, 0.015, z - 0.026],
      [x + 1.287 * h, 0.016, z + 0.058],
      style[s.rand() < 0.2 ? 3 : 2]
    );
  }
  for (const q of both) {
    s.frame();
    s.block(q * 8.113, 28.531, 5.71, 6.443);
    s.block(q * 8.113, 45.477, 5.71, 6.496);
    for (let k = 0; k < 4; k++) {
      const z = (k < 2 ? 29.438 : 44.992) + sin(k * 2.04);
      const x = q * (6.13 + (k % 2) * 2.54);
      rock(s, x, -0.349, z, 1.433 + s.rand() * 1.52, 1.271 + s.rand() * 1.76, 'mound', 7);
      roadsideTree(b, x, 1.011, z, 3.871 + s.rand() * 2.539, style[k % 3 ? 3 : 4], s.rand, k === 1);
    }
    b.box(q * 5.48, 0.279, 27.039, 0.472, 0.533, 7.94, 'a69476', 'stone', false);
    for (let k = 0; k < 2; k++) {
      b.stick(
        [q * 5.463, 0.388, 23.1 + k * 7.839],
        [q * 5.463, 1.29, 23.1 + k * 7.839],
        0.103,
        wood,
        0.087,
        5
      );
    }
    b.box(q * 5.453, 1, 27.021, 0.107, 0.111, 7.887, wood);
  }
  if (!straight) {
    s.frame();
    s.block(0, 44.995, 14.51, 5.524);
    b.flat(0, -0.121, 55.54, 43, 19.91, style[1], 'earth');
    for (let i = -3; i <= 3; i++) {
      const x = 3.213 * i;
      rock(s, x, -0.311, 48.234, 3.512, 1.73 + 2.527 * s.rand(), 'mound', 7);
      roadsideTree(b, x, 1.847, 48.642, 4.52 + 4.153 * s.rand(), style[i % 2 ? 3 : 4], s.rand);
    }
    notice(s, 0.09, 42.561, PI, town.stop.name);
  }
  gate(s, 0, 27.89, '팔도길');
  crossingSign(
    s,
    -2.804,
    34.428,
    PI,
    exits.slice().sort((a, b) => b.dir - a.dir)
  );
  const fork = (town.fork = { kind: 'crossroads', name: '팔도 이정표', x: -2.804, z: 34.428 });
  town.actors.push(fork);
  town.road = {
    name: '팔도 갈림길',
    x: fork.x,
    z: fork.z,
    arrival: lookout(-1.742, 31.157, fork.x, fork.z, 0.124)
  };
  town.places.push(town.road);
  finish();
  for (const edge of exits) {
    lanes(s, edge);
    if (edge.water) {
      const p = world(edge, edge.reverse ? length - 11.49 : 11.49),
        a = world(edge, edge.reverse ? length - 133 : 133);
      (town.pools ??= []).push([
        Math.min(p.x, a.x) - (edge.dir ? 0 : 26),
        Math.min(p.z, a.z) - (edge.dir ? 26 : 0),
        Math.max(p.x, a.x) + (edge.dir ? 0 : 26),
        Math.max(p.z, a.z) + (edge.dir ? 26 : 0)
      ]);
      sea(s, edge);
    } else {
      const p = world(edge, edge.reverse ? length - 75.4 : 75.4);
      s.frame();
      s.block(p.x, p.z, edge.dir ? 0.7 : 25, edge.dir ? 25 : 0.7);
      const q = world(edge, edge.reverse ? length - 9.51 : 9.51, 3.872);
      notice(s, q.x, q.z, direction(edge.dir) - PI / 2, byId.get(edge.to).name, 0, true, 0, town.stop.name);
      s.flush();
      trail(s, edge);
    }
    finish(edge);
  }
  passers(s);
}
