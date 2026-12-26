import { PI, TAU, sin, cos, tint } from '../geometry.js';
import { inscription } from './lettering.js';
import { shopSign } from './shops.js';
import { carrier } from './bundles.js';

// All parts are in shop coordinates. The painted displays share the
// existing street mesh, the counter footprint and the signboard texture.
const ink = '322523',
  wood = '825534',
  straw = 'd5ab67',
  milk = 'fff3d2',
  red = 'b3412c',
  blue = '205469',
  leaf = '537042';
const sides = [-1, 1];
const bolts = {
  cotton: ['efe2ca', 'b89d67', 'fff6d7', '71969c'],
  ramie: ['f7efd8', 'dbdec6', 'e8dfc4', 'ffffeb'],
  hemp: ['af7948', 'd1ad76', 'b48e5a', 'eedecc'],
  mat: ['caaa65', 'b88539', 'dabd80', 'e5c981'],
  silk: ['38738b', 'c63925', 'dd9a22', 'd89276'],
  satin: ['778fbe', 'ecd3b7', '638675', 'a06891'],
  paper: ['f9ecda', 'f9d5a4', 'ffffea', 'f3e6c1']
};
const roots = ['garlic', 'ginseng', 'roots'];
const dry = ['kelp', 'herb', 'tea'];
const masks = ['mask', 'red', 'hahoe'];
const hues = ['a6482d', '2f6068', 'ab7638', '5e7539', '7c3837', 'a06931', '3f5672', '475776'];
const limes = ['dcccb4', 'd4d6c6', 'ebd1a7', 'c4cca8', 'ba9d83', 'd9c09b', 'c2c8c4', 'b2a592'];
const water = ['pollock', 'anchovy', 'clam'];
const paint = ['slate', 'stone', 'woodcut', 'ink'];
const vessels = ['pot', 'oil', 'honey'];
const fruit = ['orange', 'sweet', 'nut', 'grain', 'pine'];
const colour = {
  orange: 'fb7610',
  sweet: 'be6323',
  nut: '883d1a',
  grain: 'd89c32',
  pine: 'dbbd79',
  clam: 'b68253',
  salt: 'ffefdb',
  flour: 'c8b69a'
};

function string(b, a, c, w = 0.009, color = ink) {
  b.stick(a, c, w, color, w * 0.85, 3);
}
function spot(b, x, y, z, w, h, c) {
  b.panel(x, y, z, w, h, c, 'disc');
}
function band(b, x, y, z, w, h, c) {
  b.panel(x, y, z, w, h, c, 'paper');
}
function sphere(b, x, y, z, r, c, squash = 1) {
  const v = r * squash;
  b.turn(
    x,
    y - v,
    z,
    [
      [0.48 * r, 0],
      [r, 0.82 * v],
      [0.86 * r, 1.48 * v],
      [0.39 * r, 1.87 * v]
    ],
    c,
    'white',
    6
  );
}
function reed(b, x, y, z, w, h) {
  b.stick([x - w * 0.5, y, z], [x + w * 0.5, y, z], 0.036, wood, 0.044, 5, 'timber');
  for (const d of sides) string(b, [x + d * w * 0.45, y, z], [x + d * w * 0.45, y + h, z - 0.22], 0.013);
}
function star(b, x, y, z, r, c, gem) {
  for (let j = 0; j < 5; j++) {
    const a = (j * TAU) / 5;
    const p = (u, radius) => [x + sin(a + u) * r * radius, y + cos(a + u) * r * radius, z];
    b.quad(p(0, 0.19), p(-0.54, 0.72), p(-0.15, 1.03), p(0.39, 0.79), j % 2 ? c : tint(c, 0.89));
  }
  band(b, x, y, z + 0.004, r * 0.31, r * 0.31, gem);
}
// A branch has tapered stems, paired brush strokes and a few hanging fruit.
function branch(b, x, y, z, sign, kind, scale = 1) {
  const pine = kind === 'pine' || kind === 'oil' || kind === 'sachet';
  const at = (u, v, w = 0) => [x + sign * scale * u, y + scale * v, z + w];
  const col = kind === 'orange' ? '48662b' : pine ? '294f40' : '738837';
  b.stick(at(0, 0), at(0.54, -0.14, 0.077), 0.042, wood, 0.028, 5);
  b.stick(at(0.54, -0.14, 0.077), at(1.83, -0.049, 0.028), 0.03, ink, 0.007);
  for (let j = 0; j < 7; j++) {
    const u = 0.18 + j * 0.24,
      v = -0.054 - 0.107 * sin(u * 1.77),
      a = j % 2 ? -0.26 : 0.18;
    const q = u + 0.17,
      t = v + a;
    string(b, at(u, v, 0.06), at(q, t, 0.09), 0.016, wood);
    for (let k = 0; k < (pine ? 8 : 5); k++) {
      const angle = k * 1.78;
      const f = sin(angle) * 0.235,
        g = cos(angle) * 0.186;
      const w = pine ? 0.08 : 0.31;
      const s = at(q, t, 0.09);
      const end = at(q + f, t + g, 0.19);
      const elbow = at(q + f * 0.55 + g * w, t + g * 0.55 - f * w, 0.14);
      const hue = tint(col, 1 + 0.26 * sin(k * 5 + j));
      b.tri(s, elbow, end, hue);
      b.tri(s, at(q + f * 0.55 - g * w, t + g * 0.55 + f * w, 0.145), end, tint(hue, 1.25));
    }
    if (j % 2 === 0 || kind === 'tea' || kind === 'herb') continue;
    const [a1, a2, a3] = at(q, t - 0.135, 0.185);
    if (pine) {
      b.turn(
        a1,
        a2 - 0.12,
        a3,
        [
          [0.03, 0],
          [0.079, 0.14],
          [0.052, 0.214],
          [0.01, 0.258]
        ],
        wood,
        'weave',
        6
      );
      for (let k = 0; k < 3; k++) band(b, a1, a2 - 0.052 + 0.06 * k, a3 + 0.08, 0.097, 0.014, straw);
    } else {
      sphere(b, a1, a2, a3, 0.111 * scale, kind === 'orange' ? 'fd7807' : '814021');
      band(b, a1 - 0.032, a2 + 0.055, a3 + 0.087, 0.036, 0.018, kind === 'orange' ? 'ffd35b' : 'd98748');
    }
  }
}
function flowerMat(b, x, top, z, width, height, id, index) {
  const dyed = bolts[id][index % 4];
  const reedMat = id === 'mat';
  const edges = id === 'silk' || id === 'satin' || reedMat;
  const fold = (i, j) => [
    x + width * (i / 4 - 0.5) + 0.051 * sin(j * 0.97 + index),
    top - (height * j) / 4 + 0.013 * sin(i * 4.57 + j) + 0.025 * cos(i * 1.86),
    z + 0.076 * sin(i * 2.18 + j * 0.73 + index) + 0.017 * j
  ];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const color = tint(dyed, (i % 2 ? 0.84 : 1.1) + 0.053 * cos(j));
      b.quad(
        fold(i, j),
        fold(i + 1, j),
        fold(i + 1, j + 1),
        fold(i, j + 1),
        color,
        reedMat ? 'weave' : id === 'paper' ? 'paper' : 'awning'
      );
    }
  if (edges) {
    for (const row of [0.39, 3.38, 3.6])
      for (let k = 0; k < 4; k++) {
        const point = (i, j) => {
          const p = fold(i, j);
          p[2] += 0.027;
          return p;
        };
        b.quad(
          point(k, row),
          point(k + 1, row),
          point(k + 1, row + 0.12),
          point(k, row + 0.12),
          row < 3.5 ? (reedMat ? red : milk) : blue
        );
      }
    if (reedMat || index % 2 === 1)
      for (let j = 0; j < 3; j++)
        star(
          b,
          x,
          top - height * (0.3 + 0.18 * j),
          z + 0.142,
          width * 0.181,
          j % 2 ? blue : reedMat ? red : milk,
          straw
        );
  }
  if (!reedMat && id !== 'paper')
    for (let i = 0; i <= 4; i++) {
      const p = fold(i, 4);
      b.tri(
        [p[0] - 0.021, p[1], p[2]],
        [p[0] + 0.019, p[1], p[2]],
        [p[0] + 0.01, p[1] - 0.09, p[2] + 0.01],
        dyed
      );
    }
}
function fan(b, x, y, z, r, fold, index) {
  const angle = fold ? 1.09 : PI;
  const ox = fold ? y - r * 0.42 : y;
  const p = (k, l, w) => [x + sin((k * angle) / 8) * l * r, ox + cos((k * angle) / 8) * l * r, z + w];
  b.stick([x, ox - (fold ? 0.26 : r * 1.81), z], [x, ox + 0.12, z], 0.027, wood, 0.018, 5);
  const c = index % 3 === 0 ? 'edd3a4' : index % 3 === 1 ? 'd9d4bb' : 'f4e6c5';
  const hue = index % 2 === 0 ? red : blue;
  for (let k = -8; k < 8; k++) {
    const a = p(k, 1, k % 2 ? 0.03 : 0),
      d = p(k + 1, 1, k % 2 ? 0 : 0.03);
    b.tri([x, ox, z], a, d, tint(c, k % 2 ? 0.93 : 1.06));
    b.quad(a, d, p(k + 1, 0.93, 0.05), p(k, 0.93, 0.05), hue);
    if (!fold || k % 2 === 0)
      b.tri([x - 0.008, ox, z + 0.023], [x + 0.008, ox, z + 0.023], p(k, 0.94, 0.045), '91632e');
  }
  const my = fold ? ox + r * 0.37 : ox;
  // Mountain and sun brushwork within the circular paper.
  for (let k = -2; k <= 2; k++) {
    const u = x + r * (k * 0.195);
    b.tri(
      [u - r * 0.26, my, z + 0.049],
      [u + 0.043, my + (0.24 + 0.136 * sin(k * 2)) * r, z + 0.048],
      [u + r * 0.27, my, z + 0.05],
      k % 2 ? '496260' : '778a7d'
    );
  }
  spot(b, x - r * 0.37, my + r * 0.31, z + 0.061, r * 0.22, r * 0.22, red);
  band(b, x, ox - 0.018, z + 0.039, 0.063, 0.044, straw);
  const tip = fold ? ox - 0.225 : ox - r * 1.72;
  string(b, [x, tip, z], [x + 0.058, tip - 0.136, z + 0.045], 0.009, hue);
  b.tri(
    [x + 0.058, tip - 0.116, z + 0.045],
    [x + 0.022, tip - 0.246, z + 0.041],
    [x + 0.112, tip - 0.231, z + 0.058],
    hue
  );
}
function mask(b, x, y, z, r, id, index) {
  const skin =
    id === 'hahoe'
      ? index % 2
        ? 'af6234'
        : 'c67d39'
      : id === 'red'
        ? index % 2
          ? 'ad281b'
          : 'e05527'
        : index % 2
          ? 'f4dda6'
          : 'd8b375';
  const p = (u, v, d) => [x + r * u, y + r * v, z + r * d];
  const rim = (k, t) => p(sin((k * TAU) / 12) * t, cos((k * TAU) / 12) * t * 1.23, 0.5 - 0.5 * t * t);
  for (let k = 0; k < 12; k++) {
    b.quad(rim(k, 1), rim(k + 1, 1), rim(k + 1, 0.56), rim(k, 0.56), tint(skin, 0.94 + 0.15 * sin(k * 0.7)));
    b.tri(rim(k, 0.56), rim(k + 1, 0.56), p(0, 0, 0.56), skin);
    b.quad(rim(k, 1), rim(k + 1, 1), rim(k + 1, 1.08), rim(k, 1.08), ink);
  }
  for (const d of sides) {
    b.tri(p(d * 0.091, 0.39, 0.54), p(d * 0.79, 0.64, 0.49), p(d * 0.421, 0.39, 0.49), ink);
    b.quad(
      p(d * 0.16, 0.1, 0.55),
      p(d * 0.53, 0.228, 0.54),
      p(d * 0.74, 0.131, 0.52),
      p(d * 0.45, 0.03, 0.53),
      ink
    );
    b.tri(p(d * 0.301, -0.58, 0.5), p(0, -0.52, 0.55), p(d * 0.674, -0.28, 0.43), ink);
    const [a1, a2, a3] = p(d * 0.641, -0.175, 0.45);
    spot(b, a1, a2, a3, r * 0.31, r * 0.25, id === 'red' ? milk : red);
  }
  b.tri(p(-0.17, -0.231, 0.58), p(0.01, 0.37, 0.532), p(0, -0.26, 1.01), tint(skin, 1.26));
  b.tri(p(0.164, -0.23, 0.58), p(0.01, 0.37, 0.532), p(0, -0.26, 1.01), tint(skin, 0.65));
  b.quad(p(-0.39, -0.48, 0.52), p(0.39, -0.48, 0.52), p(0.21, -0.69, 0.43), p(-0.31, -0.69, 0.46), ink);
  if (id === 'hahoe') {
    b.quad(p(-0.42, -0.63, 0.44), p(0.39, -0.63, 0.44), p(0.55, -0.54, 0.42), p(-0.51, -0.54, 0.43), milk);
    b.quad(
      p(-0.63, -0.753, 0.38),
      p(0.58, -0.746, 0.38),
      p(0.31, -1.036, 0.38),
      p(-0.29, -1.053, 0.38),
      tint(skin, 0.86)
    );
  } else
    for (let k = 0; k < 4; k++) {
      const [a, c, d] = p((k - 1.5) * 0.299, 0.835, 0.396);
      spot(b, a, c, d, r * 0.175, r * 0.17, k % 2 ? milk : ink);
    }
}
function hangingFish(b, x, y, z, w, index, small = false) {
  const l = w * (0.85 + 0.21 * cos(index * 1.74));
  const s = small ? '8ea7a2' : index % 2 ? 'c18a4a' : 'bc9e66';
  const at = (u, v, d) => [x + u * l, y - v * l, z + d * l];
  const joint = at(-0.02, 0.12, 0.012);
  b.tri(at(0.12, 0, 0), joint, at(-0.13, -0.02, 0), s);
  b.stick(joint, at(0.025, 0.63, 0.028), 0.027 * l, s, 0.099 * l, 5);
  b.stick(at(0.025, 0.63, 0.028), at(0, 1, 0), 0.099 * l, tint(s, 0.81), 0.032 * l, 5);
  for (const d of sides)
    b.tri(at(0, 0.41, 0), at(d * 0.198, 0.68, 0.072), at(0.013, 0.64, 0.049), tint(s, 0.74));
  for (let i = 0; i < 5; i++) {
    const h = 0.326 + i * 0.08;
    b.tri(
      at(-0.044, h, 0.087),
      at(0.103, h + 0.083, 0.133),
      at(0.05, h + 0.008, 0.11),
      i % 2 ? 'f6d59a' : wood
    );
  }
  spot(b, x - 0.006 * l, y - 0.901 * l, z + 0.061 * l, 0.054 * l, 0.064 * l, ink);
}
function hangingHerbs(b, x, y, z, id, i) {
  if (roots.includes(id)) {
    const garlic = id === 'garlic',
      color = garlic ? 'e8dbbb' : id === 'roots' ? 'a18556' : 'f0bd72';
    string(b, [x, y, z], [x, y - 0.72, z], 0.014, straw);
    if (garlic)
      for (let j = 0; j < 6; j++) {
        const dx = j % 2 ? -0.065 : 0.066;
        sphere(b, x + dx, y - 0.22 - 0.119 * j, z + 0.053, 0.089, color);
        b.tri(
          [x + dx - 0.05, y - 0.246 - j * 0.12, z + 0.07],
          [x + dx + 0.053, y - 0.253 - j * 0.12, z + 0.059],
          [x + dx, y - 0.369 - 0.119 * j, z + 0.073],
          wood
        );
      }
    else {
      b.stick([x, y - 0.24, z], [x + 0.022, y - 0.533, z + 0.032], 0.055, color, 0.087, 6);
      for (const d of sides) {
        const a = x + d * 0.148,
          c = y - 0.843 + 0.08 * d * sin(i);
        b.stick([x, y - 0.484, z], [a, c, z + 0.09], 0.059, color, 0.013, 4);
        string(b, [a, c, z + 0.09], [a + 0.071, c - 0.118, z + 0.143], 0.016, wood);
        b.tri(
          [x, y - 0.29, z],
          [x + 0.157 * d, y - 0.16, z + 0.04],
          [x + 0.077 * d, y - 0.064, z + 0.031],
          leaf
        );
      }
    }
    return;
  }
  const sea = id === 'kelp',
    stalk = id === 'grain';
  for (let k = 0; k < 8; k++) {
    const w = sea ? 0.101 : 0.061;
    const d = 0.206 * sin(k * 8),
      h = (sea ? 1.14 : 0.73) + 0.161 * sin(i + k * 1.86),
      t = k * 0.015;
    const c = sea ? (k % 2 ? '344632' : '6b733a') : stalk ? 'e3a631' : k % 2 ? leaf : 'a0ab59';
    const p = (u, v) => [x + u * w + d * v + 0.049 * sin(v * 5.6 + k), y - v * h, z + t + v * 0.062];
    for (let j = 0; j < 3; j++) {
      const a = j / 3,
        d = (j + 1) / 3;
      b.quad(
        p(-1, a),
        p(1, a),
        p(0.713, d),
        p(-0.76, d),
        tint(c, 0.89 + 0.17 * j),
        stalk ? 'weave' : 'paper'
      );
    }
  }
  string(b, [x - 0.116, y - 0.126, z + 0.196], [x + 0.123, y - 0.139, z + 0.181], 0.016, wood);
}
function scroll(b, x, y, z, w, h, id, rev) {
  const base = id === 'ink' || id === 'woodcut' ? milk : 'b8cfbd';
  const left = x - w * 0.5,
    low = y - h;
  band(b, x, y - h / 2, z, w, h, base);
  for (const v of [y, low]) b.stick([left - 0.049, v, z], [left + w + 0.047, v, z], 0.025, wood, 0.025, 5);
  const at = (u, v, k = 1) => [left + w * (rev ? 1 - u : u), low + h * v, z + k * 0.008];
  for (let i = 0; i < 6; i++) {
    const u = i * 0.154 + 0.142,
      h = i % 2 ? 0.451 : 0.263;
    b.tri(
      at(u - 0.142, 0.19),
      at(u, h + sin(i * 7.3) * 0.12),
      at(u + 0.098, 0.208),
      i % 2 ? '4b5953' : '758478'
    );
  }
  if (id === 'ink')
    for (let k = 0; k < 4; k++) {
      const u = 0.271 + 0.104 * k;
      b.tri(at(u - 0.016, 0.692), at(u + 0.168, 0.756), at(u, 0.74), ink);
      b.tri(at(u + 0.021, 0.681), at(u - 0.026, 0.529), at(u - 0.043, 0.619), ink);
    }
  const [u, v, d] = at(0.723, 0.63);
  spot(b, u, v, d, 0.132, 0.132, red);
  band(b, left + 0.098, low + 0.117, z + 0.02, 0.057, 0.081, red);
}

function lacquer(b, x, y, z, w, id, j) {
  const chest = id === 'box';
  const h = chest ? w * 0.46 : w * 0.392,
    c = chest ? '243637' : j % 2 ? '892d1b' : '5e281b';
  if (chest) {
    b.box(x, y + h * 0.5, z, w, h, w * 0.607, c, 'paper');
    b.box(x, y + h, z, w * 1.079, 0.037, w * 0.638, '221f1d');
    for (const d of sides) {
      const u = x + d * w * 0.261,
        v = y + h * 0.5;
      star(b, u, v, z + w * 0.31, h * 0.394, d > 0 ? 'd8a48d' : 'a0c7cd', 'fee5ac');
      string(
        b,
        [u, v - h * 0.11, z + w * 0.31],
        [u + d * w * 0.173, v - h * 0.39, z + w * 0.316],
        0.008,
        'd2e7d2'
      );
    }
    b.box(x, y + 0.61 * h, z + 0.311 * w, 0.066, h * 0.44, 0.021, 'd6ab53');
  } else {
    b.box(x, y + h, z, w, 0.052, w * 0.69, c, 'timber');
    b.box(x, y + h - 0.067, z, w * 0.891, 0.101, w * 0.633, tint(c, 0.76), 'timber');
    for (const d of sides) {
      for (const l of sides) {
        const u = x + d * w * 0.376;
        b.stick([u, y + h, z + l * 0.232 * w], [u + d * w * 0.048, y, z + l * 0.271 * w], 0.033, c, 0.025, 5);
      }
      band(b, x + d * w * 0.282, y + h - 0.073, z + w * 0.327, w * 0.218, 0.048, 'ce7450');
    }
  }
}
function bottle(b, x, y, z, w, h, id, i) {
  const c =
    id === 'oil'
      ? i % 2
        ? '839b8c'
        : '49605c'
      : id === 'honey'
        ? i % 2
          ? 'b46b36'
          : '885126'
        : ['6d4335', '885537', '504438', 'bb7c54'][(i + 4) % 4];
  const neck = id === 'oil' ? 0.294 : id === 'pot' && i % 2 ? 0.866 : 0.665;
  b.turn(
    x,
    y,
    z,
    [
      [w * 0.665, 0],
      [w, h * 0.417],
      [w * 0.969, h * 0.68],
      [neck * w, h * 0.872],
      [neck * w, h],
      [w * (neck + 0.099), h * 1.034]
    ],
    c,
    'paper',
    9
  );
  b.turn(
    x,
    y + h * 1.031,
    z,
    [
      [w * (neck + 0.076), 0],
      [w * neck, 0.026]
    ],
    id === 'pot' ? '2e2520' : wood,
    'timber',
    9
  );
  if (id !== 'pot') {
    b.turn(
      x,
      y + h * 0.835,
      z,
      [
        [w * (neck + 0.154), 0],
        [w * neck, 0.037],
        [w * neck, 0.064]
      ],
      straw,
      'weave',
      9,
      false
    );
    b.tri(
      [x - 0.04, y + h * 0.83, z + w * neck],
      [x + 0.03, y + h * 0.862, z + w * neck],
      [x + 0.084, y + h * 0.33, z + w * 1.04],
      id === 'oil' ? straw : red
    );
  } else band(b, x, y + h * 0.56, z + w * 1.012, w * 0.399, h * 0.104, 'b09972');
}
function basket(b, x, y, z, w, id, k) {
  const c =
    colour[id] ??
    (roots.includes(id) ? 'e2bf8a' : dry.includes(id) ? '637637' : id === 'pollock' ? 'bc9857' : '82988b');
  const h = w * 0.34;
  const isBag = id === 'salt' || id === 'flour';
  if (isBag) {
    b.turn(
      x,
      y,
      z,
      [
        [w * 0.882, 0],
        [w, h],
        [w * 0.87, h * 3.46],
        [w * 0.351, h * 4],
        [w * 0.34, h * 4.3],
        [w * 0.463, h * 4.69]
      ],
      id === 'flour' ? 'd2bf9b' : 'a0845c',
      'weave',
      9
    );
    b.turn(
      x,
      y + h * 4,
      z,
      [
        [w * 0.389, 0],
        [w * 0.394, 0.036]
      ],
      wood,
      'timber',
      8
    );
    b.turn(
      x,
      y + h * 4.65,
      z,
      [
        [w * 0.398, 0],
        [w * 0.062, 0.042]
      ],
      c,
      'paper',
      7
    );
    spot(b, x, y + h * 1.9, z + w * 0.951, w * 0.83, w * 0.89, red);
    return;
  }
  b.turn(
    x,
    y,
    z,
    [
      [w * 0.79, 0],
      [w, h],
      [w * 1.039, h + 0.039]
    ],
    'c9a062',
    'weave',
    10
  );
  b.turn(
    x,
    y + h + 0.031,
    z,
    [
      [w * 0.935, 0],
      [w * 0.376, h * 0.97],
      [w * 0.101, h * 1.076]
    ],
    c,
    'paper',
    8
  );
  if (id === 'grain' || id === 'pine') return;
  if (id === 'pollock') {
    for (let i = -1; i <= 1; i++) {
      const v = z + i * 0.126,
        a = [x - 0.213, y + 0.216, v];
      b.stick(a, [x + 0.207, y + 0.25, v + 0.032], 0.028, 'c59257', 0.049, 6);
      b.tri([x - 0.283, y + 0.286, v], [x - 0.183, y + 0.204, v], [x - 0.31, y + 0.159, v], 'c6a870');
      spot(b, x + 0.181, y + 0.252, v + 0.084, 0.026, 0.028, ink);
    }
    return;
  }
  if (id === 'anchovy' || id === 'kelp' || id === 'clam') {
    for (let i = 0; i < 11; i++) {
      const u = x + sin(i * 7.614) * w * 0.72,
        v = z + cos(i * 1.63) * w * 0.57;
      b.tri(
        [u - w * 0.25, y + h * 1.51, v + 0.08],
        [u + w * 0.156, y + h * 2.43, v + 0.021],
        [u + w * 0.411, y + h * 1.194, v - 0.056],
        tint(c, 1.17 + 0.171 * sin(i * 8))
      );
    }
    return;
  }
  for (let j = 0; j < 7; j++) {
    const a = (TAU * j) / 6 + k * 0.338;
    const u = j < 6 ? x + cos(a) * w * 0.645 : x;
    const v = j < 6 ? z + sin(a) * w * 0.651 : z;
    const top = y + h * (j < 6 ? 1.773 : 2.242),
      r = w * 0.287;
    if (dry.includes(id) || id === 'roots' || id === 'ginseng') {
      for (let n = 0; n < 4; n++) {
        const t = n * 2.18;
        b.tri(
          [u, top - r, v],
          [u + r * 0.6, top, v + r * 0.6],
          [u + cos(t) * r * 1.56, top + r * 2.16, v + sin(t) * r * 1.71],
          tint(leaf, 0.805 + 0.26 * n)
        );
      }
    } else {
      const hue = tint(c, 1 + 0.242 * sin(j * 5.77));
      const squash = id === 'sweet' ? 0.55 : 1;
      b.turn(
        u,
        top - r * squash,
        v,
        [
          [r * 0.38, 0],
          [r, r * squash],
          [r * 0.604, 1.69 * r * squash]
        ],
        hue,
        'paper',
        5
      );
      if (id === 'orange' || id === 'nut')
        b.tri(
          [u, top + r * 0.47, v],
          [u - r * 0.362, top + r * 1.28, v + 0.021],
          [u + r * 1.232, top + r * 1.051, v + 0.06],
          leaf
        );
      else if (id === 'sweet') b.flat(u, top + r * 0.391, v, r * 0.62, r * 0.57, straw);
    }
  }
}
function bamboo(b, x, y, z, w, h) {
  for (let j = 0; j < 3; j++) {
    const v = y + (h * j) / 2;
    b.turn(
      x,
      v,
      z,
      [
        [w, 0],
        [w, 0.035]
      ],
      straw,
      'weave',
      7,
      false
    );
  }
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    for (const d of sides) {
      const p = [x + sin(a) * w, y, z + cos(a) * w];
      string(
        b,
        p,
        [x + sin(a + (d * PI) / 4) * w, y + h, z + cos(a + (d * PI) / 4) * w],
        0.019,
        j % 2 ? '9d8b37' : 'e5cc87'
      );
    }
  }
}
function garment(b, x, y, z, id, i) {
  const hat = id === 'cap',
    color = hat ? (i % 2 ? '7b5642' : '3b3636') : [red, blue, '926b35', '6f4d74'][(i + 4) % 4];
  if (hat) {
    b.turn(
      x,
      y - 0.249,
      z,
      [
        [0.206, 0],
        [0.217, 0.206],
        [0.125, 0.298],
        [0.05, 0.317]
      ],
      color,
      'paper',
      8
    );
    b.turn(
      x,
      y - 0.231,
      z,
      [
        [0.216, 0],
        [0.246, 0.092],
        [0.215, 0.143]
      ],
      i % 2 ? 'bba68b' : 'dcc6a2',
      'weave',
      9
    );
    for (const d of sides) b.box(x + d * 0.19, y - 0.311, z, 0.084, 0.206, 0.214, color, 'weave');
  } else {
    b.turn(
      x,
      y - 0.28,
      z,
      [
        [0.054, 0],
        [0.153, 0.069],
        [0.104, 0.21],
        [0.051, 0.251],
        [0.071, 0.292]
      ],
      color,
      'paper',
      8
    );
    star(b, x, y - 0.196, z + 0.153, 0.068, milk, straw);
    string(b, [x, y - 0.26, z], [x + 0.021, y - 0.43, z + 0.051], 0.008, red);
    b.tri(
      [x + 0.021, y - 0.415, z + 0.052],
      [x - 0.036, y - 0.573, z + 0.049],
      [x + 0.076, y - 0.573, z + 0.06],
      straw
    );
  }
}
function shelves(b, id) {
  for (let row = 0; row < 3; row++) {
    const y = [0.898, 1.427, 1.978][row];
    b.box(0, y - 0.039, 0.241, 1.802, 0.062, 0.208, '725036', 'boards');
    const n = row === 2 ? 3 : 4;
    for (let j = 0; j < n; j++) {
      const x = ((j - (n - 1) / 2) * 1.689) / n,
        v = (j + row) % 3;
      const c = bolts[id]?.[v] ?? (v === 1 ? 'ceb586' : v === 2 ? '978062' : 'c9a478');
      if (id === 'box' || id === 'table') {
        b.box(x, y + 0.097, 0.21, 0.346, 0.192, 0.26, id === 'box' ? '273a38' : '72281b');
        band(b, x, y + 0.145, 0.345, 0.34, 0.025, straw);
        band(b, x, y + 0.093, 0.35, 0.057, 0.09, v === 1 ? 'cbe9d3' : straw);
      } else if (id === 'orange' || id === 'nut' || id === 'sweet' || id === 'garlic') {
        b.turn(
          x,
          y,
          0.223,
          [
            [0.137, 0],
            [0.179, 0.103],
            [0.178, 0.126]
          ],
          straw,
          'weave',
          6
        );
        for (let k = -1; k <= 1; k++)
          spot(b, x + k * 0.093, y + 0.14 + (k === 0 ? 0.04 : 0), 0.312, 0.152, 0.137, colour[id] ?? milk);
      } else if (
        vessels.includes(id) ||
        dry.includes(id) ||
        roots.includes(id) ||
        id === 'grain' ||
        id === 'pine'
      ) {
        b.turn(
          x,
          y,
          0.224,
          [
            [0.106, 0],
            [0.147, 0.104],
            [0.128, 0.199],
            [0.071, 0.275]
          ],
          v === 0 ? '9d633b' : v === 1 ? '968978' : '635242',
          'paper',
          6
        );
        band(b, x, y + 0.14, 0.379, 0.086, 0.108, milk);
        band(b, x, y + 0.14, 0.384, 0.021, 0.078, red);
      } else if (id === 'round' || id === 'fold') {
        for (let k = -1; k <= 1; k++) {
          b.tri(
            [x + 0.035 * k, y, 0.245],
            [x + 0.114 * k - 0.043, y + 0.354, 0.215],
            [x + 0.114 * k + 0.044, y + 0.358, 0.219],
            k === 0 ? straw : c
          );
        }
        band(b, x, y + 0.087, 0.272, 0.221, 0.064, red);
      } else if (masks.includes(id)) {
        if (row === 2) continue;
        mask(b, x, y + 0.21, 0.17, 0.164, id, v);
      } else {
        const h = 0.16 + v * 0.057;
        b.box(x, y + h * 0.5, 0.18, 0.341, h, 0.225, c, 'paper');
        band(b, x, y + h * 0.5, 0.3, 0.041, h, id === 'silk' || id === 'satin' ? milk : ink);
        band(b, x, y + h * 0.64, 0.306, 0.341, 0.024, id === 'paper' ? blue : red);
      }
    }
  }
}
// An exterior rack can hang on the shop, the tea house or the front of
// the opposite thatched cottage. The hooks attach to one existing beam.
function rack(b, id, x, y, z, span, n, echo) {
  const wide = bolts[id] || paint.includes(id) || id === 'round' || id === 'fold' || masks.includes(id);
  if (
    id === 'orange' ||
    id === 'nut' ||
    id === 'pine' ||
    id === 'oil' ||
    id === 'tea' ||
    (id === 'sachet' && echo)
  ) {
    for (const d of sides) branch(b, x + d * span * 0.5, y - 0.199, z + 0.036, -d, id, span / 3.55);
    if (id !== 'oil' && id !== 'tea') return;
  }
  if (id === 'bamboo') {
    for (let j = 0; j < 6; j++) {
      const a = x + ((j - 2.5) * span) / 6;
      b.stick([a, y - 1.569, z], [a + 0.142, y, z], 0.052, leaf, 0.049, 6, 'weave');
      for (let k = 0; k < 5; k++) {
        const v = y - k * 0.246 - 0.185;
        b.tri(
          [a + 0.074, v, z],
          [a + 0.083, v - 0.064, z + 0.016],
          [a + 0.364 * (k % 2 ? 1 : -1), v + 0.146, z + 0.094],
          k % 2 ? '858d3f' : '345a35'
        );
      }
    }
    return;
  }
  const onlyShelf = ['honey', 'pot', 'oil', 'box', 'table', 'sweet', 'salt', 'flour', 'tea'].includes(id);
  const high = onlyShelf ? y - 0.739 : y;
  reed(b, x, high, z, span + 0.126, onlyShelf ? 0.753 : 0.229);
  if (onlyShelf) b.box(x, high, z - 0.16, span + 0.073, 0.078, 0.372, '674433', 'timber');
  for (let j = 0; j < n; j++) {
    const step = span / n;
    const u = x + (j + 0.5 - n * 0.5) * step,
      a = high - 0.116 - 0.07 * sin(j * 4.71);
    const i = echo ? j + 1 : j;
    if (wide || id === 'cap' || id === 'sachet' || water.includes(id))
      string(b, [u, high + 0.023, z], [u, a - 0.06, z + 0.043], 0.011, wood);
    const q = Math.min(0.361, step * 0.405);
    if (bolts[id])
      flowerMat(
        b,
        u,
        high,
        z + 0.034,
        step * 0.887,
        Math.min(1.749, 1.09 + step * 0.59 + 0.12 * cos(i * 8)),
        id,
        i % 4
      );
    else if (id === 'round' || id === 'fold')
      fan(b, u, a - 0.29, z + 0.046, id === 'fold' ? q * 1.236 : q, id === 'fold', i);
    else if (masks.includes(id)) mask(b, u, a - q * 1.15, z + 0.039, q * 0.921, id, i);
    else if (paint.includes(id)) scroll(b, u, a, z + 0.05, step * 0.865, step * 1.433, id, i % 2);
    else if (id === 'pollock' || id === 'anchovy' || id === 'clam') {
      if (id === 'clam')
        for (let k = 0; k < 6; k++) {
          const v = a - k * 0.114;
          if (k === 0) string(b, [u, a, z], [u, a - 0.68, z], 0.014);
          b.tri(
            [u - 0.074, v, z + 0.073],
            [u + 0.088, v, z + 0.092],
            [u, v - 0.111, z + 0.063],
            k % 2 ? 'd2a982' : 'a1764b'
          );
        }
      else hangingFish(b, u, a, z + 0.062, id === 'pollock' ? 0.927 : 0.588, i, id === 'anchovy');
    } else if (id === 'sachet' || id === 'cap') garment(b, u, a, z + 0.048, id, j);
    else if (vessels.includes(id)) bottle(b, u, high + 0.039, z - 0.136, 0.12, 0.38 + 0.093 * sin(i), id, i);
    else if (id === 'box' || id === 'table') lacquer(b, u, high + 0.039, z - 0.159, step * 0.763, id, i);
    else if (onlyShelf) basket(b, u, high + 0.039, z - 0.148, 0.176, id, i);
    else hangingHerbs(b, u, high, z + 0.025, id, i);
  }
}
function table(b, id) {
  for (let j = -1; j <= 1; j++) {
    const x = 0.913 * j;
    if (masks.includes(id)) {
      b.box(x, 0.877, 1.12, 0.44, 0.081, 0.29, wood, 'timber');
      b.stick([x, 0.892, 1.12], [x, 1.235, 1.12], 0.024, wood);
      mask(b, x, 1.219, 1.162, 0.234, id, j);
    } else if (id === 'fold' || id === 'round') {
      b.box(x, 0.897, 1.1, 0.32, 0.136, 0.21, wood, 'timber');
      fan(b, x, 1.277, 1.16, id === 'fold' ? 0.369 : 0.293, id === 'fold', j);
    } else if (bolts[id]) {
      const colors = bolts[id];
      for (let k = 0; k < (id === 'paper' ? 5 : 3); k++) {
        const y = 0.877 + k * 0.087;
        b.box(
          x + 0.037 * sin(k * 6.87),
          y,
          1.111,
          0.734,
          0.084,
          0.566,
          colors[(j + k + 1) % 4],
          id === 'mat' ? 'weave' : 'paper'
        );
        for (const d of sides) b.box(x + d * 0.224, y + 0.04, 1.111, 0.025, 0.011, 0.572, k % 2 ? red : ink);
      }
    } else if (id === 'bamboo') bamboo(b, x, 0.837, 1.12, 0.184, 0.697 + 0.129 * j);
    else if (id === 'cap' || id === 'sachet') garment(b, x, 1.12, 1.112, id, j);
    else if (vessels.includes(id)) {
      for (let k = 0; k < 2; k++)
        bottle(
          b,
          x + (k - 0.5) * 0.384,
          0.824,
          1.096,
          0.172,
          (id === 'oil' ? 0.555 : 0.377) + 0.118 * k,
          id,
          j + k
        );
    } else if (id === 'table' || id === 'box') lacquer(b, x, 0.824, 1.09, 0.716, id, j);
    else if (paint.includes(id)) {
      const pad = id === 'slate' || id === 'stone';
      const c = id === 'slate' ? '727f77' : id === 'stone' ? '44484b' : 'ece3d1';
      for (let k = 0; k < 3; k++)
        b.box(x, 0.883 + k * 0.103, 1.124, 0.676, 0.106, 0.533, c, pad ? 'stone' : 'paper');
      if (pad) {
        b.flat(x, 1.145, 1.139, 0.513, 0.379, '293435');
        b.flat(x + 0.136, 1.149, 1.163, 0.193, 0.316, '657675');
      } else for (let k = 0; k < 3; k++) b.box(x + (k - 1) * 0.171, 1.179, 1.129, 0.126, 0.061, 0.442, ink);
      b.stick([x - 0.24, 1.193, 1.336], [x + 0.198, 1.19, 1.032], 0.023, straw, 0.026, 6);
    } else if (
      fruit.includes(id) ||
      dry.includes(id) ||
      roots.includes(id) ||
      ['salt', 'flour', ...water].includes(id)
    )
      basket(b, x, 0.824, 1.112, 0.321, id, j);
    else throw Error('No counter for ' + id);
  }
}
function order(id, w) {
  const step = water.includes(id)
    ? 0.263
    : roots.includes(id)
      ? 0.341
      : id === 'sachet'
        ? 0.29
        : bolts[id]
          ? 0.63
          : ['fold', 'round', 'table', 'box', ...paint, ...masks].includes(id)
            ? 0.843
            : 0.566;
  return Math.max(2, Math.floor(w / step));
}
export function counter(stop, side, width, height, shade) {
  const id = carrier(stop).parcel;
  return {
    shade: shade ? (bolts[id]?.[1] ?? (water.includes(id) ? '3f7082' : hues[stop.province])) : null,
    sign:
      stop.id === 'jeju' || stop.id === 'hanyang' || stop.id === 'danyang' || stop.id === 'gongju'
        ? '商'
        : undefined,
    lime: limes[stop.province],
    simple: 'street',
    display(b) {
      table(b, id);
      shelves(b, id);
      const signHeight = shade ? Math.max(2.36, height - 1.04) : height - 0.567;
      const front = shade ? 2.007 : 0.431;
      b.box(0, signHeight, front, 1.784, 0.578, 0.116, '67452c', 'timber');
      inscription(b, shopSign(stop.id), 0, signHeight, front + 0.063, 1.726, 0.524);
      for (const d of sides)
        string(b, [d * 0.706, signHeight + 0.179, front], [d * 0.706, height - 0.242, 0.132], 0.024);
      const w = Math.min(1.85, width * 0.236);
      for (const d of sides) {
        const x = d * (width * 0.5 - 1.717);
        const z = d === side ? 0.422 : 0.513;
        rack(b, id, x, height - 0.859, z, w, order(id, w), false);
      }
    }
  };
}
export function opposite(b, stop, building) {
  const id = carrier(stop).parcel;
  const [y, z, w] =
    building === 'cottage'
      ? [2.084, 2.163, 3.684]
      : building === 'pavilion'
        ? [2.775, 2.255, 4.356]
        : [2.423, 0.496, 4.532];
  if (building === 'tea') {
    for (const d of sides) rack(b, id, 2.147 * d, y, z, 1.994, order(id, 1.994), true);
  } else {
    rack(b, id, 0, y, z, w, order(id, w), true);
  }
}
