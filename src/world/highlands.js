import { PI, sin, cos, tint } from '../geometry.js';
import { random } from '../art.js';
import { cragInk, inscription } from './lettering.js';
import { bend, level, frameFor, world, length, middle, halfSpan, ease } from './connections.js';
import { forkWidth, bankSide, alongSlope, ridgeName } from './slopes.js';
import { lookout } from './workshop.js';
import { paperLight, bamboo } from './waysides.js';
import { vignette } from './passages.js';

const rock = '80776a',
  bark = '543929',
  ochre = 'caab75',
  pine = '354d42',
  roof = '484944';
const sides = [-1, 1];

const floor = (e, x, v = 0) => 0.039 + level(e, x) + alongSlope(e, x, v);
const at = (e, x, v, h = 0) => [x, floor(e, x, v) + h, bend(e, x) + v];

const strip = (b, one, two, c, t = 'earth') => b.quad(one[0], two[0], two[1], one[1], c, t);
// Small four-plane tiled roofs provide a scale cue before the streaming
// boundary. Full houses stay in their own villages.
function canopy(b, x, y, z, r, c, tip = 0.27) {
  const a = [x - r, y + tip, z - r * 0.73],
    d = [x - r, y + tip, z + r * 0.73];
  const f = [x + r, y + tip, z - r * 0.73],
    g = [x + r, y + tip, z + r * 0.73];
  const l = [x - 0.45 * r, y + r * 0.49, z],
    q = [x + 0.45 * r, y + r * 0.49, z];
  for (const [u, v, k] of [
    [a, f, 0.91],
    [d, g, 1]
  ]) {
    const p = [x, y, (u[2] + v[2]) / 2];
    b.quad(u, l, q, p, tint(c, k), 'roof');
    b.tri(q, v, p, tint(c, k * 0.98));
    b.tri(u, v, p, tint(c, k * 0.77));
  }
  b.tri(a, d, l, tint(c, 0.8));
  b.tri(f, g, q, tint(c, 0.79));
}
export function distantRoofs(b, x, y, z, r, seed) {
  for (let j = -2; j <= 2; j++) {
    const w = r * (0.61 + 0.162 * cos(seed + j)),
      u = x + 2.3 * r * j,
      v = z + sin(seed * 3 + j) * r;
    const h = y + (0.23 + 0.29 * cos(seed * 2 + j)) * r;
    b.box(u, h - 2.08 * w, v, 1.75 * w, 4.45 * w, 1.12 * w, 'c1ad8a', 'paper', false);
    canopy(b, u, h + 0.09 * w, v, 1.33 * w, j !== 0 && (seed + j) % 3 === 0 ? 'a88a55' : roof, w * 0.16);
    if (!j) canopy(b, u, h + 0.63 * w, v, 1.11 * w, roof, w * 0.21);
    b.panel(u, h - 0.3 * w, v + Math.sign(-z) * w * 0.58, w * 0.48, w * 0.68, bark, 'boards');
  }
}
// A broken ink line on folded, triangulated rock faces. The far side can
// be seen from the higher footpath. Leave a window onto the valley.
function fang(b, x, y, z, r, h, rng, white = false) {
  const lean = r * (rng() - 0.5);
  const colour = tint(rock, 0.87 + 0.31 * rng());
  const point = (j, l) => {
    const t = PI * j * 0.4 + 0.27 * l,
      scale = [1, 0.77, 0.18][l],
      k = [0, 0.56, 1][l];
    return [
      x + lean * k + r * scale * sin(t),
      y + h * k * (1 + 0.09 * sin(j * 7.13 + x)),
      z + scale * r * cos(t)
    ];
  };
  for (let j = 0; j < 5; j++) {
    for (let k = 0; k < 2; k++) {
      const a = point(j, k),
        c = point(j + 1, k),
        d = point(j, k + 1),
        e = point(j + 1, k + 1);
      b.quad(d, e, c, a, white && k ? 'dbded2' : tint(colour, 0.99 + 0.18 * cos(j + 0.3)), 'paper');
      cragInk(b, (j + Math.floor(x)) % 4, k * 0.5, (k + 1) * 0.5, j % 2);
      const cut = d.map((v, i) => v + 0.081 * (e[i] - v));
      b.tri(d, cut, a, '534b40');
    }
    b.tri(point(j, 2), point(j + 1, 2), [x + lean, y + h * 1.088, z], white ? 'fbf8ec' : 'aea598');
  }
}

function woodcut(b, x, y, z, h, rng, kind) {
  if (kind === 'bamboo') {
    const side = z > 0 ? 1 : -1;
    bamboo(b, x, y, z, side, rng);
    return;
  }
  const light = kind === 'snow',
    flower = kind === 'blossom';
  const dye = light ? '6d8179' : flower ? 'd48d87' : pine;
  const lean = (rng() - 0.5) * (light ? 0.12 : 0.37) * h;
  const start = [x, y - 0.38, z],
    arm = [x + lean * 0.55, y + 0.58 * h, z],
    top = [x + lean, y + h, z - 0.12 * lean];
  b.stick(start, arm, 0.188, bark, 0.119, 4, 'timber');
  b.stick(arm, top, 0.117, bark, 0.041, 4, 'timber');
  if (light) {
    for (let j = 0; j < 6; j++) {
      const t = 0.38 + 0.11 * j,
        w = (0.255 - j * 0.031) * h,
        r = h * 0.185;
      const u = x + lean * t,
        v = y + h * t;
      for (let k = 0; k < 3; k++) {
        const a = [u, v + r, z],
          q = (k * PI) / 3 + 0.78 * j;
        const m = [u + w * cos(q), v - 0.12 * r, z + w * sin(q)];
        const n = [u - w * cos(q), v - 0.061 * r, z - w * sin(q)];
        b.tri(a, m, n, k === 1 ? '354e46' : '49655a');
        b.tri(
          [u, v + r + 0.057, z],
          [m[0], m[1] + 0.24 * r, m[2]],
          [n[0], n[1] + 0.18 * r, n[2]],
          k ? 'dbe5dd' : 'f6f4e7'
        );
      }
    }
    return;
  }
  for (let i = 0; i < 4; i++) {
    const t = i * 0.136 + 0.56,
      r = h * (0.32 - 0.039 * i),
      u = x + lean * t + cos(i * 2.1) * r * 0.52,
      v = z + sin(i * 2.1) * r * 0.39;
    const bottom = y + h * t,
      f = r * (flower ? 0.56 : 0.29);
    if (i < 2) b.stick(arm, [u, bottom, v], 0.093, bark, 0.024, 3);
    const c = tint(dye, 0.8 + 0.37 * rng());
    b.panel(u, bottom, v, r * 2.36, 2.36 * f, c, flower ? 'maple' : 'pine');
    b.quad(
      [u, bottom + f, v - r],
      [u, bottom + f, v + r],
      [u, bottom - f, v + r],
      [u, bottom - f, v - r],
      c,
      flower ? 'maple' : 'pine'
    );
  }
}
function terrain(s, e, sector, style, rng) {
  const b = s.frame(...frameFor(e)),
    d = bankSide(e);
  const high = e.kind === 'crag',
    white = e.kind === 'snow',
    coast = e.kind === 'coast',
    falls = e.kind === 'falls';
  const shade = white ? 'eae9e1' : high ? '868775' : coast ? 'a09673' : style[1];
  const soil = white ? 'f7f3eb' : high ? 'd2c1a6' : e.kind === 'pine' ? 'dbbb86' : style[5];
  const tex = white ? 'paper' : 'earth';
  // 32 intervals per sector make the split and rejoin continuous. The
  // bridge still ends exactly on the original 31/16 terrain grid.
  function section(u) {
    const edge = Math.min(u, 144 - u);
    const split = forkWidth(e, u);
    const p = (v, h = 0) => at(e, u, v * d, h);
    const knee = ease((edge - 10) / 10);
    const main = 3.214 - 1.204 * knee + 0.146 * sin(u * 0.61);
    const halfW = Math.min(split * 0.196, 0.968 + 0.081 * cos(u * 0.831));
    const turn = Math.max(main, split - halfW);
    const lip = Math.max(turn, split + halfW);
    const centre = bend(e, u) * d;
    const farBank = e.index === 13 ? 7.22 : 9.43;
    const width = 10 + ease((edge - 16) / 23) * 4 + ease((edge - 54) / 16) * 10;
    const c = (n) => (n === 0 ? 0 : Math.sign(n) * Math.min(Math.abs(n), farBank - Math.sign(n) * centre));
    const base = (v, y) => [u, level(e, u) + y, d * v];
    const peak = 5 + 2 * sin(e.seed + u * 0.277) + 1.41 * cos(u * 0.556);
    const bluff = ease((edge - 11) / 12) * ease((54 - edge) / 11);
    const tall = high ? 2.3 : falls ? 1.9 : 1.14;
    const fallaway = bluff * (0.5 + 0.5 * Math.sign(d));
    const root = base(e.index === 13 && u < 61 ? -Math.min(width, 7.42) : -width, peak * tall * knee);
    const below = base(width, (2.61 + 1.02 * sin(u * 0.39)) * knee - bluff * (5 + fallaway));
    const trailEnd = coast && edge >= middle - halfSpan;
    const rim = trailEnd ? p(3.832) : p(Math.max(lip + 0.21, c(lip + 1.47)), -0.05);
    const side = p(c(-main - 2.09), 0.13 * knee);
    return {
      u,
      main,
      split,
      halfW,
      p,
      road: [p(-main), p(main)],
      slope: [p(main), p(turn)],
      foot: [p(turn), p(lip)],
      rim: [p(lip), rim],
      wall: [p(-main), side],
      high: [side, root],
      low: [rim, below],
      outer: [root, [u, -1.22, -d * width * 1.13]],
      inner: [below, [u, -1.186, d * width * 1.26]],
      rut: [p(-0.67 + 0.11 * sin(u * 0.46), 0.014), p(-0.47 + 0.11 * sin(u * 0.46), 0.014)],
      trailEnd
    };
  }
  const start = 10 + sector * 31;
  let prev = section(start);
  for (let i = 1; i <= 32; i++) {
    const u = start + (31 * i) / 32;
    const a = prev,
      t = section(u);
    prev = t;
    const middleCell = Math.abs((a.u + u) * 0.5 - middle) < halfSpan;
    if (falls && middleCell) continue;
    const lighter = tint(shade, 0.94 + 0.11 * rng());
    strip(b, a.road, t.road, soil, tex);
    strip(b, a.rut, t.rut, tint(soil, 0.87 + 0.145 * rng()), tex);
    strip(b, a.wall, t.wall, lighter);
    strip(b, a.high, t.high, high ? '817e6e' : shade, 'paper');
    strip(b, a.outer, t.outer, shade, 'earth');
    if (a.split || t.split) {
      strip(b, a.slope, t.slope, high ? '8e8572' : lighter, 'earth');
      strip(b, a.foot, t.foot, white ? 'faf8f2' : high ? 'a29880' : tint(soil, 1.037), tex);
      if (t.split > 3.1) {
        // A lip a few centimetres high and a continuous walking plane
        // avoid stair-induced eye bob and keep every foot grounded.
        if ((high || falls) && a.split > 3.1) {
          // Irregular granite flags follow the walking plane. Each tread
          // is drawn between two adjacent sections to avoid floating.
          const cut = (sec, n) => sec.p(sec.split + n * sec.halfW, 0.024);
          const mark = (r, k) => {
            const p = cut(a, k),
              q = cut(t, k);
            return p.map((v, i) => v + (q[i] - v) * r);
          };
          const stone = high ? 'bbb2a2' : 'ab9c84';
          for (let j = 0; j < 2; j++) {
            const r = j * 0.49 + 0.03,
              w = 0.726 + 0.181 * rng(),
              slot = rng() * 0.28 - 0.14;
            const f = mark(r, slot - w),
              g = mark(r + 0.04, slot + w);
            const h = mark(r + 0.454, slot + w * 0.91),
              k = mark(r + 0.428, slot - w * 0.97);
            b.quad(f, g, h, k, tint(stone, 0.82 + 0.285 * rng()), 'paper');
            const corner = f.map((v, i) => v + 0.19 * (g[i] - v));
            b.tri(f, corner, [f[0] - 0.046, f[1] - 0.05, f[2] - 0.032], '736757');
            if (rng() > 0.44)
              b.tri(f, [k[0], k[1] + 0.007, k[2]], mark(r + 0.31, slot - w - 0.122), '5b6744');
          }
        }
      }
    }
    strip(b, a.rim, t.rim, lighter);
    if (!t.trailEnd || !middleCell) {
      strip(b, a.low, t.low, shade, 'paper');
      strip(b, a.inner, t.inner, shade, 'paper');
    }
    for (const side of sides) {
      const n = side === 1 && t.split > 2 ? t.split + t.halfW : t.main * side;
      for (let j = 0; j < 2; j++) {
        const v = n + side * (0.12 + 0.61 * rng());
        const x = u - 0.39 * rng(),
          z = bend(e, x) + d * v,
          y = floor(e, x, d * v) - 0.033;
        const g = 0.116 + 0.37 * rng();
        if (j === 0 && a.split > 3.8) {
          const h = white ? 'f1eee9' : side === 1 ? '68683d' : '545849';
          const p = [x, y, z],
            u = [x + 0.03, y + 0.018, z + 0.087];
          for (const f of [-1, 0, 1])
            b.tri(p, u, [x + 0.159 * f, y + g * (1.3 - 0.33 * f * f), z + side * 0.154], h);
          if ((i + sector) % 3 === 0 && !white)
            b.panel(x + 0.092, y + g, z, 0.117, 0.12, e.kind === 'blossom' ? 'dc8b88' : 'e6ae43', 'disc');
        }
        b.tri(
          [x - 0.124, y, z],
          [x + 0.112, y, z + 0.087],
          [x + 0.211, y + g, z + side * 0.116],
          white ? 'e5e2d5' : j ? style[3] : style[2]
        );
      }
    }
  }
}
function overlook(s, b, e, a, dir, d) {
  const x = dir > 0 ? a : length - a;
  const r = forkWidth(e, x),
    z = bend(e, x) + d * r,
    low = floor(e, x, d * r);
  const h = e.kind === 'snow' ? 'ecede7' : ochre;
  // A pine shelter just outside the tread. The path remains open through it.
  if (e.kind === 'pine' || e.kind === 'bamboo' || e.kind === 'blossom') {
    for (const i of sides)
      for (const k of sides)
        b.stick(
          [x + i * 1.25, low - 1.47, z + k * 1.21],
          [x + i * 1.25, low + 2.39, z + k * 1.21],
          0.085,
          bark,
          0.074,
          5,
          'timber'
        );
    b.box(x, low + 2.33, z, 2.98, 0.171, 2.79, '884521', 'timber');
    canopy(b, x, low + 2.352, z, 2.26, roof, 0.34);
    paperLight(b, x - 0.77, low + 1.975, z + 0.97 * d, 0.183);
    const seat = z + 0.974 * d;
    b.box(x, low + 0.48, seat, 1.43, 0.09, 0.41, '75472e', 'timber');
    for (const side of sides) b.box(x + side * 0.51, low - 0.04, seat, 0.19, 0.99, 0.31, '5f432e', 'timber');
    for (const side of sides)
      b.turn(
        x + side * 0.23,
        low + 0.522,
        seat,
        [
          [0.059, 0],
          [0.082, 0.101],
          [0.062, 0.106],
          [0.058, 0.059]
        ],
        'f0e3cd',
        'paper',
        7
      );
    b.turn(
      x,
      low + 0.522,
      seat,
      [
        [0.087, 0],
        [0.113, 0.108],
        [0.059, 0.15],
        [0.036, 0.19]
      ],
      '66877b',
      'paper',
      7
    );
    if ((e.reverse ? -1 : 1) === dir) {
      const p = world(e, x, seat);
      s.town.actors.push({ ...p, kind: 'seat', ridge: true, name: ridgeName(e) + '의 찻상' });
      s.block(x, seat, 1.43, 0.41);
    }
    return;
  }
  if (e.kind === 'crag' || e.kind === 'snow') {
    // A small cairn, with a white ribbon tied below the top stone.
    for (let i = 0; i < 7; i++) {
      const k = 0.53 - i * 0.064;
      b.turn(
        x + 0.032 * cos(i * 3),
        low - 0.09 + i * 0.204,
        z + d * 1.364,
        [
          [k * 0.69, 0],
          [k, 0.108],
          [k * 0.63, 0.217]
        ],
        i === 6 ? h : i % 2 ? '977e69' : '867567',
        'stone',
        5
      );
    }
  }
  for (let j = 0; j < 6; j++) {
    const v = x - 5 + j * 2.1,
      q = d * (forkWidth(e, v) + 1.19),
      f = at(e, v, q, 0.91);
    const L = at(e, v, q, -0.34);
    b.stick(L, f, 0.059, bark, 0.048, 4, 'timber');
    if (j < 5) {
      const w = v + 2.1,
        n = at(e, w, d * (forkWidth(e, w) + 1.19), 0.91);
      const p = [(f[0] + n[0]) / 2, (f[1] + n[1]) / 2 - 0.14, (f[2] + n[2]) / 2];
      b.stick(f, p, 0.029, ochre, 0.03, 3);
      b.stick(p, n, 0.029, ochre, 0.03, 3);
    }
  }
}
function milepost(s, e, a, d, dir) {
  const x = dir > 0 ? a : 144 - a,
    z = bend(e, x) + d * 3.06;
  const y = level(e, x),
    b = s.frame(...frameFor(e));
  b.stick([x, y - 0.19, z], [x, y + 2.68, z], 0.094, bark, 0.072, 5, 'timber');
  const [u, v] = b.world(x, z),
    sign = e.reverse ? -1 : 1;
  const panel = s.frame(u, v, frameFor(e)[2] - (dir * PI) / 2, y);
  panel.box(0, 1.869, 0, 1.86, 0.62, 0.163, '996941', 'timber');
  inscription(panel, '산길', 0, 1.86, 0.089, 1.35, 0.56);
  inscription(panel, '산길', 0, 1.86, -0.089, 1.35, 0.56, true);
  const side = dir * d;
  panel.tri([side * 0.78, 1.79, 0.11], [side * 1.19, 1.86, 0.11], [side * 0.78, 2.03, 0.11], 'f6ebbd');
  panel.stick([0, 2.52, 0], [side * 0.69, 2.52, 0], 0.041, bark);
  panel.quad(
    [side * 0.19, 2.54, 0],
    [side * 0.67, 2.54, 0],
    [side * 0.76, 2.22, 0.15],
    [side * 0.16, 2.05, 0.1],
    'ad412a',
    'weave'
  );
  if (sign === dir) {
    s.block(0, 0, 0.22, 0.22);
    const p = world(e, x - 1.7 * dir, bend(e, x - 1.7 * dir) + d * 0.72);
    const entry = {
      kind: 'mile',
      edge: e,
      spur: true,
      x: u,
      z: v,
      name: ridgeName(e),
      face: lookout(p.x, p.z, u, v, 0.046)
    };
    s.town.actors.push(entry);
  }
}

export function mountainLane(s, e, sector, profile) {
  const rng = random(e.seed + sector * 211),
    d = bankSide(e);
  const far = sector >= 2,
    dir = far ? -1 : 1;
  const where = (a) => (far ? 144 - a : a);
  const snow = e.kind === 'snow',
    flower = e.kind === 'blossom',
    high = e.kind === 'crag';
  const tree = snow ? 'snow' : flower ? 'blossom' : e.kind === 'bamboo' ? 'bamboo' : 'pine';
  terrain(s, e, sector, profile, rng);
  const b = s.frame(...frameFor(e));
  const base = (a, v) => at(e, where(a), v * d);
  if (sector === 0 || sector === 3) {
    for (let j = 0; j < 10; j++) {
      const a = 12 + 2.93 * j + rng();
      const [x, y, z] = base(a, -(3.62 + 0.47 * rng()));
      const h = 3.96 + 4.21 * rng();
      if (j % 3 === 2 || (high && j % 2))
        fang(b, x, y - 1.2, z - 1.24 * d, 1.79, high ? h * 1.74 : h, rng, snow);
      else woodcut(b, x, y - 0.14, z, h, rng, tree);
    }
    for (let j = 0; j < 5; j++) {
      const a = 13 + 4.74 * j + rng();
      const [x, y, z] = base(a, forkWidth(e, where(a)) + 2.37);
      woodcut(b, x, y - 0.44, z, 4.93 + rng() * 2.612, rng, tree);
    }
    for (let j = 0; j < 4; j++) {
      const [x, y, z] = base(27.54 + j * 3.89, 3.29);
      if (high || snow) fang(b, x, y - 2.41, z, 1.04, 3.28 + rng() * 2.5, rng, snow);
      else woodcut(b, x, y - 1.18, z, 4.1 + 2 * rng(), rng, tree);
    }
    overlook(s, b, e, 34.3, dir, d);
    milepost(s, e, 16.52, d, dir);
  } else {
    for (let i = 0; i < 5; i++) {
      const a = 41.9 + i * 3.79;
      const [x, y, z] = base(a, -4.47 + rng());
      if (i % 3 === 0) fang(b, x, y - 1.29, z - d, 2.37, 8.6 + rng() * 6, rng, snow);
      else woodcut(b, x, y - 0.13, z, 6.1 + rng() * 2.87, rng, tree);
      if (i > 2) woodcut(b, x, y - 0.74, bend(e, x) + d * 6.88, 5.3 + rng() * 2.82, rng, tree);
    }
    const x = where(48.9);
    const y = level(e, x);
    distantRoofs(b, x, y + 0.15, d * 10.18, 1.03, e.index);
    // One low distant ridge and narrow white rock facets above the wood.
    for (let i = 0; i < 6; i++) {
      const x = where(27.4 + 5.2 * i),
        v = d * (10.122 + rng() * 2.13);
      const z = level(e, x);
      if (i === 2 || i === 3) continue;
      fang(b, x, z - 3.87, v, 1.98 + rng(), 4.9 + rng() * 4.14, rng, snow);
    }
    if (sector === 1) vignette(s, e);
  }
}
