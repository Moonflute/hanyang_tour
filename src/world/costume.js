// Tailoring space is in metres. +Z is the nose, the hair knot sits behind it.
// Vertices on successive rings share a seam. Clothes hang from the body,
// instead of being extruded from a silhouette of a standing person.
import * as THREE from 'three';
import { swatch } from './attire.js';
import { goods } from './marketgoods.js';
import { InkBatch, sin, cos, TAU, PI, tint } from '../geometry.js';

const ink = '27252a',
  hair = '28232a',
  white = 'fff2d5',
  log = '795039',
  gold = 'd8a051',
  red = 'bc4635',
  jade = '498079';
const fabric = [
  ['eddcb2', '535575', '894249'],
  ['a6b39d', 'b2bfab', '455862'],
  ['bd884c', 'e6d2ac', '6d4831'],
  ['eeae81', 'ae473c', '703848'],
  ['678194', 'eadfcd', '87674d'],
  ['8a8784', '9d9ca1', '42393b'],
  ['aaa86a', '66683d', '642d2c'],
  ['f4dfbd', 'c2a280', '5c4035'],
  ['a03931', 'b54230', '263f53'],
  ['f0cc78', '307069', '9a393b'],
  ['91867f', '696361', '8c473a'],
  ['8598a6', 'eeddbd', '956e4a'],
  ['444c6b', '46485f', '302635'],
  ['dccdb4', '424353', '52687b'],
  ['e2d9bf', 'e4d9c4', '63534a'],
  ['aa5140', 'ccb58e', '785141'],
  ['397484', 'd99033', '9e3230'],
  ['bd5740', '964333', '477569'],
  ['297979', '358988', '252c42'],
  ['a6d0c3', '649cab', 'e4998f'],
  [],
  ['657187', 'b5483b', 'ce9557'],
  ['286184', '225778', 'efb442'],
  ['798750', '846954', 'ab4030']
];
const skinColors = [
  'f4bf96',
  'daad87',
  'cf8e59',
  'f6c49f',
  'c18454',
  'd19f7d',
  'ebaf80',
  'c48758',
  'd49a73',
  'f4be93',
  'd9a279',
  'c6885d',
  'd49568',
  'd5996c',
  'daa277',
  'db9f72',
  'e69b68',
  'e9a77a',
  'f5b387',
  'ffe1c7',
  'eda243',
  'e3a878',
  'e0a174',
  'e8a46d'
];
// Pivots are shared by the sculptor and the pose animator.
export const pivots = [
  [0, 0.92, 0],
  [0, 1.405, 0],
  [-0.204, 1.331, 0],
  [0.204, 1.331, 0],
  [-0.1, 0.8, 0],
  [0.1, 0.8, 0],
  [-0.1, 0.441, 0],
  [0.1, 0.441, 0],
  [0, 1.062, 0.256],
  [0, 0.76, 0],
  [0, 0.48, -0.196],
  [0, 1.496, 0], // eyelids
  [0, 1.447, 0] // lips
];
const leftArm = 2,
  rightArm = 3,
  load = 8,
  hem = 9,
  tail = 10;
const sides = [-1, 1];

class Tailor extends InkBatch {
  joint = 0;
  joints = [];
  vertex(point, col, texture, u, v, alpha) {
    super.vertex(point, col, texture, u, v, alpha);
    this.joints.push(this.joint);
  }
  finish() {
    const model = this.geometry();
    model.setAttribute('joint', new THREE.Uint8BufferAttribute(this.joints, 1));
    model.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.998, 0), 1.49);
    return model;
  }
  // Elliptical horizontal sections. Vary depth, centre line, pleat depth,
  // brush value and the hue of a single edge independently.
  cloth(rows, c, n = 12, fold = 0, tex = 'white') {
    const begin = this.count;
    rows.forEach(([y, w, d = w, x = 0, z = 0, value = 1, col = c, pleat = fold], row) => {
      for (let i = 0; i <= n; i++) {
        const a = (i * TAU) / n;
        const notch = i % 2 === 0 ? -1 : 1;
        const ripple = pleat * notch * (1 + 0.2 * sin(3 * a));
        const k = 1 + ripple;
        const t = 0.885 + 0.12 * cos(a + 0.79) + 0.036 * sin(3 * a) + ripple * 1.14;
        this.vertex(
          [x + w * k * sin(a), y + ripple * 0.046, z + d * k * cos(a)],
          tint(col, value * t),
          tex,
          i / n,
          1 - row / (rows.length - 1)
        );
        if (!row || !i) continue;
        const v = begin + row * (n + 1) + i;
        this.indices.push(v - n - 2, v - n - 1, v, v - n - 2, v, v - 1);
      }
    });
  }
  bead(x, y, z, w, h, d, c, n = 8) {
    this.cloth(
      [
        [-1, 0, 0.66],
        [-0.5, 0.9, 0.81],
        [0.3, 1, 1],
        [1, 0, 1.14]
      ].map(([v, s, k]) => [y + h * v, w * s, d * s, x, z, k]),
      c,
      n
    );
  }
  stroke(points, r, c = ink, finish = r * 0.2, n = 4) {
    for (let i = 1; i < points.length; i++)
      this.stick(
        points[i - 1],
        points[i],
        i === 1 ? r * 0.65 : r,
        c,
        i === points.length - 1 ? finish : r,
        n
      );
  }
  // A tapered calligraphic stroke across a curved skin or textile surface.
  line(points, c) {
    let a = this.count;
    for (let i = 0; i < points.length; i++, a += 2) {
      const [x, y, z, r] = points[i];
      this.vertex([x, y - r, z], c, 'white', 0.5, 0.5);
      this.vertex([x, y + r, z], c, 'white', 0.5, 0.5);
      if (i) this.indices.push(a - 2, a - 1, a, a - 1, a + 1, a);
    }
  }
}

// Wrapping a painted eye and eyebrow around a curved face keeps both profiles
// intact. A recessed jaw, hairline and ears allow the head to turn freely.
function head(b, i, skin, lady, spirit, elder, goblin, profile = 0, cloth = null, bundle = 0, cut) {
  b.joint = 1;
  const silver = profile > 0 && (profile % 11 === 0 || profile === 9 || profile === 40);
  const pale = [5, 10, 17, 21].includes(i);
  const hue = pale ? '9a8e80' : silver ? '7c7164' : profile % 7 === 5 ? '473930' : hair;
  const face = goblin ? 1.16 : profile ? 0.915 + 0.044 * (profile % 5) : lady ? 0.99 : 1;
  const brow = profile ? 0.0026 * (((profile * 3) % 7) - 3) : 0;
  const width = profile ? 0.79 + 0.072 * (profile % 6) : 1;
  const chin = profile ? 0.047 + 0.005 * (profile % 6) : 0.058;
  const arch = profile ? 0.0021 * ((profile % 5) - 2) : 0;
  const lip = profile ? 0.831 + 0.082 * (profile % 5) : 1;
  const jaw = profile ? 0.95 + 0.032 * ((profile * 3) % 5) : 1;
  b.cloth(
    [
      [1.397, 0.029, 0.049, 0, 0.053, 0.68],
      [1.411, chin, 0.079, 0, 0.033, 0.82],
      [1.462, 0.092 * face * jaw, 0.101, 0, 0.02, 0.99],
      [1.518, 0.105 * face, 0.113, 0, 0.01, 1.08],
      [1.598, 0.101 * face, 0.106, 0, 0.004, 1.035],
      [1.65, 0.068, 0.083, 0, 0, 0.92],
      [1.672, 0, 0]
    ],
    skin,
    16
  );
  for (const d of sides) {
    b.bead(0.103 * d * face, 1.482, -0.005, 0.017, 0.037, 0.023, skin);
    b.stick([d * 0.105 * face, 1.492, 0.015], [d * 0.111 * face, 1.461, 0.011], 0.005, 'a5644d', 0.001);
    if (lady && i !== 13)
      b.bead(0.115 * d * face, 1.452, 0.002, 0.009, 0.015, 0.008, i === 19 ? jade : gold, 6);
    const curve = (a) => a.map(([x, y, z, w]) => [x * d * face, y, z, w]);
    b.line(
      curve([
        [0.012, 1.53, 0.126, 0],
        [0.029, 1.539 + brow, 0.121, 0.0045 * width],
        [0.053, 1.54 + arch, 0.109, 0.004 * width],
        [0.079, 1.532 - brow, 0.086, 0]
      ]),
      hue
    );
    b.joint = 11;
    b.line(
      curve([
        [0.017, 1.504, 0.126, 0],
        [0.035, 1.511 + arch * 0.375, 0.119, 0.0038 * width],
        [0.051, 1.511 + arch * 0.65, 0.111, 0.0034 * width],
        [0.072, 1.513 + arch * 1.618, 0.095, 0]
      ]),
      ink
    );
    if (!goblin) b.bead(0.041 * d * face, 1.503 + arch * 0.36, 0.116, 0.0057 * width, 0.0063, 0.0036, ink, 6);
    b.joint = 1;
    b.line(
      curve([
        [0.017, 1.496, 0.125, 0],
        [0.039, 1.494, 0.119, 0.0017],
        [0.066, 1.5, 0.098, 0]
      ]),
      elder ? 'a87156' : 'b37256'
    );
    if (lady || goblin)
      b.line(
        curve([
          [0.035, 1.479, 0.117, 0],
          [0.053, 1.479, 0.11, 0.008],
          [0.079, 1.478, 0.081, 0]
        ]),
        'd8866a'
      );
    if (elder || silver)
      b.line(
        curve([
          [0.058, 1.492, 0.107, 0],
          [0.075, 1.494, 0.092, 0.0015],
          [0.084, 1.49, 0.083, 0]
        ]),
        '986548'
      );
    b.tri(
      [0, 1.514, 0.122],
      [0, 1.47, 0.131 + 0.013 * width],
      [d * 0.018, 1.466, 0.12],
      tint(skin, d < 0 ? 1.12 : 0.836)
    );
    b.stick([0, 1.466, 0.142], [d * 0.016, 1.466, 0.124], 0.0029, 'a96047', 0.001, 3);
  }
  const smile = goblin || i === 21 || (profile > 0 && profile % 4 === 3);
  b.joint = 12;
  const lips = lady ? (profile % 2 ? '94352e' : 'b15546') : '764038';
  b.line(
    [
      [-0.037 * lip, 1.453 + arch, 0.111, 0],
      [-0.019, 1.444, 0.12, 0.004],
      [0.002, 1.442, 0.123, smile ? 0.015 : 0.0055],
      [0.025, 1.446, 0.118, 0.004],
      [0.037 * lip, 1.453 + arch, 0.112, 0]
    ],
    lips
  );
  b.line(
    [
      [-0.031, 1.45, 0.115, 0],
      [0, 1.444, 0.124, smile ? 0.005 : 0.0017],
      [0.033, 1.452, 0.112, 0]
    ],
    smile ? white : ink
  );
  b.joint = 1;
  if (!lady && i !== 10 && !(profile % 7 === 4 && !elder && !goblin)) {
    const beard = i === 17 ? 'fdf1cf' : i === 22 ? '393339' : hue;
    for (const d of sides) {
      b.line(
        [
          [0, 1.457, 0.127, 0],
          [d * 0.016, 1.457, 0.125, 0.006],
          [d * 0.034, 1.451, 0.118, 0.006],
          [d * 0.063, 1.442, 0.101, 0]
        ],
        beard
      );
      b.stroke(
        [
          [d * 0.017, 1.457, 0.126],
          [d * 0.043, 1.448, 0.115],
          [d * (elder ? 0.096 : 0.061), elder ? 1.383 : 1.431, 0.118]
        ],
        elder ? 0.007 : 0.003,
        beard
      );
    }
    const h =
      i === 17
        ? 0.46
        : i === 22
          ? 0.34
          : i === 5
            ? 0.19
            : goblin
              ? 0.044
              : i === 1
                ? 0.114
                : profile
                  ? 0.028 + (profile % 5) * 0.02
                  : 0.066;
    b.cloth(
      [
        [1.41 - h, 0.001, 0.001, 0.014, 0.135 + h * 0.15],
        [1.401 - h * 0.56, h * 0.142 + 0.01, 0.024, 0, 0.123 + h * 0.19],
        [1.405, 0.042, 0.024, 0.001, 0.103],
        [1.426, 0.034, 0.018, 0, 0.106]
      ],
      beard,
      10,
      0.08
    );
    for (const d of sides)
      b.stroke(
        [
          [d * 0.071, 1.44, 0.093],
          [d * 0.043, 1.399, 0.111],
          [d * 0.013 + 0.013, 1.402 - h, 0.138 + h * 0.15]
        ],
        0.007,
        beard
      );
  }
  if (i === 10) return;
  b.cloth(
    [
      [1.408, 0.057, 0.044, 0, -0.056],
      [1.501, 0.109 * face, 0.082, 0, -0.04],
      [1.563, 0.114 * face, 0.112, 0, -0.018],
      [1.607, 0.106 * face, 0.122, 0, -0.007],
      [1.669, 0.081, 0.093, 0, -0.01],
      [1.683, 0.006, 0.007]
    ],
    hue,
    16,
    0.016
  );
  for (const d of sides) {
    b.stroke(
      [
        [d * 0.032, 1.618, 0.112],
        [d * 0.088 * face, 1.566, 0.071],
        [d * 0.096 * face, 1.484, 0.03]
      ],
      0.014,
      hue
    );
    b.stroke(
      [
        [0, 1.573, 0.116],
        [d * 0.068, 1.6, 0.093],
        [d * 0.102, 1.589, 0.034]
      ],
      0.018,
      hue
    );
  }
  if (cut) return periodHat(b, cut, lady, i);
  if (lady || elder || goblin) {
    const y = elder || goblin ? 1.669 : profile ? 1.487 + (profile % 4) * 0.034 : 1.538,
      z = elder || goblin ? -0.053 : -0.131;
    b.bead(0, y, z, 0.105, 0.081, 0.095, hue, 12);
    if (i !== 13) {
      b.stick([-0.155, y - 0.02, z - 0.037], [0.168, y + 0.042, z - 0.037], 0.0072, gold, 0.012, 7);
      b.bead(0.151, y + 0.039, z - 0.037, 0.019, 0.017, 0.017, jade);
      b.bead(0.174, y + 0.047, z - 0.036, 0.012, 0.011, 0.012, red);
    }
    if (i === 9 || i === 19 || ((bundle || cloth) && (bundle || profile) % 5 === 1))
      for (let j = 0; j < 6; j++)
        b.bead(
          -0.112,
          1.612 + sin(j * 1.26) * 0.027,
          cos(j * 1.26) * 0.029,
          0.014,
          0.017,
          0.016,
          j === 5 ? gold : (cloth ?? (profile && profile % 2 === 0 ? 'dfc094' : red)),
          6
        );
  } else b.bead(0, 1.686, -0.012, 0.056, 0.061, 0.05, hair);
  if (bundle && lady) hairWrap(b, bundle, hue, false);
  else if (lady && cloth && i !== 13) hairWrap(b, profile, hue, false, cloth);
  if (goblin) {
    for (const d of sides)
      b.stroke(
        [
          [0.076 * d, 1.6, 0.052],
          [0.094 * d, 1.663, 0.061],
          [0.075 * d, 1.737, 0.037]
        ],
        0.027,
        'e4b273',
        0.002,
        8
      );
  }
  if ([1, 4, 8, 14, 18].includes(i)) {
    const military = i === 8,
      straw = i === 4;
    const felt = cloth ?? (straw ? 'bb935a' : military ? 'a0372b' : '343138');
    const w = straw ? 0.285 + 0.018 * (profile % 5) : military ? 0.276 : i === 18 ? 0.31 : 0.29;
    const cone = straw || military;
    b.cloth(
      [
        [1.594, 0.12],
        [1.608, w],
        [1.619, w * 1.007, w * 1.007, 0, 0, 1.06, straw ? log : ink],
        [1.624, w * 0.94],
        [cone ? 1.719 : 1.645, cone ? 0.125 : 0.133],
        [cone ? 1.795 : i === 18 ? 1.873 : 1.809, cone ? 0.013 : 0.112],
        [cone ? 1.802 : i === 18 ? 1.879 : 1.82, 0]
      ],
      felt,
      24,
      straw ? 0.018 : 0
    );
    for (const d of sides) {
      b.stroke(
        [
          [d * 0.129, 1.61, 0.02],
          [d * 0.107, 1.454, 0.059],
          [d * 0.035, 1.353, 0.102]
        ],
        0.004,
        straw ? log : ink,
        0.003
      );
      if (i !== 4)
        for (let k = 0; k < 5; k++)
          b.bead(
            d * (0.117 - 0.003 * k),
            1.562 - 0.022 * k,
            0.03 + k * 0.005,
            0.0068,
            0.009,
            0.0068,
            k % 2 ? ink : '835646',
            4
          );
    }
    if (military) {
      b.bead(0, 1.793, 0, 0.032, 0.041, 0.032, ink);
      b.stroke(
        [
          [0, 1.813, 0],
          [0.155, 1.849, -0.031],
          [0.297, 1.812, -0.071],
          [0.344, 1.711, -0.107]
        ],
        0.015,
        '223e46'
      );
      b.bead(0.301, 1.789, -0.092, 0.029, 0.046, 0.016, jade);
    }
  } else if ([5, 12].includes(i)) {
    b.cloth(
      [
        [1.568, 0.118, 0.124],
        [1.704, 0.122, 0.132],
        [1.792, 0.15, 0.109],
        [1.799, 0, 0]
      ],
      '35323a',
      8
    );
    b.box(0, 1.681, 0.117, 0.028, 0.104, 0.012, '524949');
  } else if (i === 22) {
    b.turn(
      0,
      1.563,
      0,
      [
        [0.114, 0],
        [0.135, 0.024],
        [0.131, 0.079]
      ],
      gold,
      'white'
    );
    for (let j = 0; j < 9; j++)
      b.stick(
        [sin(j * 0.7) * 0.104, 1.62, cos(j * 0.7) * 0.104],
        [sin(j * 0.7) * 0.151, 1.76 + 0.04 * cos(j * 2.8), cos(j * 0.7) * 0.151],
        0.029,
        gold,
        0.001,
        5
      );
    b.bead(0, 1.66, 0.134, 0.029, 0.046, 0.018, red);
  } else if ((!lady && !elder && !goblin) || i === 13) {
    const c = cloth ?? (i === 13 || i === 11 ? '505e76' : white);
    b.cloth(
      [
        [1.554, 0.108, 0.12],
        [1.575, 0.118, 0.122],
        [1.639, 0.111, 0.119],
        [1.657, 0.093, 0.109]
      ],
      c,
      14,
      0.024
    );
    b.bead(0.1, 1.602, -0.081, 0.045, 0.038, 0.046, c);
    for (const d of sides)
      b.stroke(
        [
          [0.103, 1.606, -0.078],
          [0.154, 1.531, -0.111],
          [0.144 + d * 0.065, 1.426, -0.162]
        ],
        0.022,
        c,
        0.014
      );
  }
}
function legs(b, i, lower, skirt, long, black) {
  const boot = i === 8;
  for (const d of sides) {
    const x = d * 0.1;
    b.joint = d === -1 ? 4 : 5;
    const pants = skirt || long ? white : lower;
    b.cloth(
      [
        [0.356, 0.059, 0.062, x],
        [0.441, 0.094, 0.106, x],
        [0.562, 0.119, 0.124, x, 0, 1.03],
        [0.733, 0.11, 0.122, x, 0, 0.96],
        [0.882, 0.102, 0.116, x, 0, 0.81]
      ],
      pants,
      10,
      0.057
    );
    b.joint = d === -1 ? 6 : 7;
    b.cloth(
      [
        [0.025, 0.052, 0.05, x],
        [0.207, 0.048, 0.055, x],
        [0.338, 0.067, 0.077, x]
      ],
      boot ? black : white,
      8
    );
    b.cloth(
      [
        [0.224, 0.046, 0.05, x],
        [0.249, 0.066, 0.067, x, 0, 0.82],
        [0.254, 0.071, 0.073, x, 0, 1.17],
        [0.282, 0.063, 0.06, x],
        [0.308, 0.099, 0.101, x],
        [0.418, 0.12, 0.111, x],
        [0.488, 0.099, 0.11, x]
      ],
      pants,
      12,
      0.063
    );
    b.stick([x, 0.275, 0.06], [x + d * 0.051, 0.185, 0.032], 0.008, white, 0.005);
    const shoe = boot ? ink : skirt ? '5e352c' : '5c4030';
    b.cloth(
      [
        [0.001, 0, 0, x, 0.045],
        [0.004, 0.063, 0.142, x, 0.045, 0.6],
        [0.028, 0.07, 0.152, x, 0.049, 1.11],
        [0.068, 0.067, 0.14, x, 0.039],
        [0.106, 0.054, 0.078, x, -0.007]
      ],
      shoe,
      10
    );
    b.stroke(
      [
        [x, 0.044, 0.109],
        [x, 0.054, 0.173],
        [x, 0.082, 0.206]
      ],
      0.018,
      shoe
    );
    if (skirt || i === 2 || i === 11)
      b.stick([x - 0.057, 0.062, 0.146], [x + 0.057, 0.062, 0.146], 0.009, gold);
  }
}

function tailoring(b, i, body, lower, ribbon, skin, lady, goblin) {
  const long = [1, 5, 8, 10, 12, 14, 17, 18, 19, 22].includes(i);
  const skirt = lady && i !== 13;
  const wide = skirt ? 0.357 : long ? 0.282 : 0.224;
  const waist = skirt ? 1.169 : 1.009;
  const end = skirt ? 0.093 : i === 8 ? 0.428 : long ? 0.226 : 0.737;
  legs(b, i, lower, skirt, long, ink);
  b.joint = hem;
  const skirtColor = skirt || long ? lower : body;
  b.cloth(
    [
      [end, wide, wide * 0.86, 0, -0.031, 0.72],
      [end + 0.018, wide, wide * 0.88, 0, -0.03, 1.08],
      [end + 0.044, wide, wide * 0.87, 0, -0.025, 0.92],
      [end + (waist - end) * 0.38, wide * 0.94, wide * 0.788, 0, -0.02, 1.04],
      [end + (waist - end) * 0.75, wide * 0.72 + 0.03, wide * 0.61 + 0.029, 0, -0.006, 1],
      [waist + 0.034, 0.166, 0.133, 0, 0, 0.82, skirtColor, 0.015]
    ],
    skirtColor,
    24,
    0.063
  );
  // Thin brush lines on the deep folds, contrasting hems and embroidered drops.
  if (skirt || long)
    for (let j = 0; j < 12; j++) {
      const u = sin((j * PI) / 6),
        v = cos((j * PI) / 6);
      b.stroke(
        [
          [0.171 * u, waist, 0.128 * v],
          [wide * 0.902 * u, end + (waist - end) * 0.39, wide * 0.756 * v - 0.022],
          [wide * 0.945 * u, end + 0.038, wide * 0.827 * v - 0.026]
        ],
        0.004,
        tint(skirtColor, 0.55)
      );
      if ([8, 17, 19, 22].includes(i)) {
        const x = wide * 1.018 * u,
          z = wide * 0.883 * v - 0.026;
        b.bead(x, end + 0.111, z, 0.014, 0.022, 0.014, i === 19 ? 'f7aca9' : gold, 5);
      }
    }
  if (i === 7) {
    b.cloth(
      [
        [0.443, 0.218, 0.17],
        [0.492, 0.227, 0.179],
        [0.938, 0.184, 0.168],
        [1.041, 0.172, 0.152]
      ],
      ribbon,
      15,
      0.028
    );
    b.box(0, 1.126, 0.14, 0.268, 0.251, 0.028, ribbon);
  }
  if (!skirt && long) {
    for (const d of sides)
      b.stroke(
        [
          [d * 0.015, waist, 0.144],
          [d * 0.022, (waist + end) * 0.5, 0.204],
          [d * 0.032, end, 0.238]
        ],
        0.007,
        tint(lower, 0.55),
        0.004
      );
  }
  b.joint = 0;
  b.cloth(
    [
      [waist - 0.025, 0.179, 0.147],
      [waist + 0.075, 0.169, 0.143, 0, 0, 0.95],
      [1.267, 0.198, 0.148, 0, 0, 1.04],
      [1.328, 0.229, 0.124, 0, -0.009, 1.02],
      [1.365, 0.204, 0.115],
      [1.406, 0.086, 0.081]
    ],
    body,
    16,
    0.018
  );
  b.cloth(
    [
      [1.349, 0.069, 0.076, 0, 0, 0.74],
      [1.474, 0.074, 0.076],
      [1.497, 0.061, 0.058]
    ],
    skin,
    10
  );
  // Dongjeong and asymmetrical overlapping lapels. The knot hangs to one side.
  for (const side of [1, -1]) {
    const d = side;
    const a = [d * 0.065, 1.409, 0.041],
      c = [d * 0.088, 1.377, 0.084],
      e = [-d * 0.024, 1.211, 0.162];
    b.quad(a, c, e, [d * 0.036, 1.251, 0.163], ribbon);
    b.stroke([a, c, [0, 1.245, 0.157], e], 0.016, white, 0.012, 5);
    b.stroke(
      [
        [d * 0.069, 1.408, 0.057],
        [d * 0.084, 1.387, 0.069],
        [d * 0.069, 1.393, -0.059],
        [0, 1.395, -0.08]
      ],
      0.013,
      ribbon,
      0.014
    );
  }
  b.stroke(
    [
      [-0.083, 1.354, 0.1],
      [0.025, 1.218, 0.164],
      [0.129, waist + 0.019, 0.108]
    ],
    0.022,
    ribbon,
    0.016
  );
  b.cloth(
    [
      [waist - 0.021, 0.18, 0.154],
      [waist + 0.014, 0.187, 0.159],
      [waist + 0.041, 0.179, 0.148]
    ],
    ribbon,
    16,
    0.012
  );
  b.bead(0.086, waist + 0.033, 0.136, 0.032, 0.029, 0.032, ribbon);
  for (const d of sides)
    b.stroke(
      [
        [0.086, waist + 0.021, 0.142],
        [0.111 + d * 0.047, waist - 0.096, 0.161],
        [0.087 + d * 0.053, waist - (skirt ? 0.36 : 0.245), skirt ? 0.252 : 0.19]
      ],
      0.022,
      d === 1 ? ribbon : tint(ribbon, 1.27),
      0.015
    );
  if (!goblin && (i === 2 || i === 13 || i === 10 || i === 12 || i === 8)) {
    for (const d of i === 2 ? sides : [1]) {
      b.stroke(
        [
          [-d * 0.14, 1.331, -0.118],
          [-d * 0.122, 1.378, 0.034],
          [-d * 0.097, 1.334, 0.123],
          [d * 0.111, waist, 0.15],
          [d * 0.185, 0.91, 0.008]
        ],
        i === 10 ? 0.062 : 0.026,
        i === 10 ? '965646' : ribbon,
        0.028,
        6
      );
    }
  }
}

function arm(b, i, d, color, ribbon, skin, hand) {
  const [x, y, z] = hand;
  b.joint = d < 0 ? leftArm : rightArm;
  const loose = [1, 5, 10, 12, 14, 17, 18, 19, 22].includes(i);
  const elbow = [d * 0.268, 1.066, 0.074];
  const cuff = [x + 0.024 * d, y - 0.02, z - 0.043];
  const size = loose ? 0.131 : 0.097;
  const sleeve = i === 7 ? skin : color;
  b.cloth(
    [
      [0.953, 0.054, 0.061, d * 0.266, 0.051, 0.73],
      [1.047, size, size * 1.13, d * 0.258, 0.055, 0.861],
      [1.206, 0.091, 0.115, d * 0.23, 0.007],
      [1.314, 0.089, 0.097, d * 0.202, 0, 1.053],
      [1.362, 0.051, 0.071, d * 0.185, -0.017],
      [1.368, 0.002, 0.004, d * 0.18, 0]
    ],
    color,
    12,
    0.033
  );
  b.stick(elbow, cuff, size, sleeve, size * 0.823, 10);
  if (loose) {
    const a = [elbow[0], 0.84, 0.062],
      c = [cuff[0], y - 0.236, cuff[2]];
    for (const q of sides) {
      b.quad(
        [elbow[0] + q * 0.11, 1.091, 0.09],
        [cuff[0] + q * 0.067, y + 0.018, cuff[2]],
        [c[0] + q * 0.062, c[1], c[2]],
        a,
        q === d ? color : tint(color, 0.8)
      );
    }
    b.stroke([a, [d * 0.272, 0.796, 0.13], c], 0.018, tint(color, 0.84), 0.009);
  }
  b.stick(
    cuff,
    [x + 0.013 * d, y - 0.006, z - 0.017],
    size * 0.79,
    i === 8 ? ribbon : white,
    size * 0.65,
    10
  );
  b.stick(
    [x + 0.013 * d, y - 0.006, z - 0.017],
    [x, y, z + 0.003],
    size * 0.657,
    tint(color, 0.69),
    0.027,
    9
  );
  b.bead(x, y, z + 0.004, 0.054, 0.053, 0.053, skin);
  b.stick([x + 0.009 * d, y - 0.02, z - 0.024], [x, y, z + 0.016], 0.058, skin, 0.046, 7);
  b.stick(
    [x - d * 0.022, y + 0.009, z + 0.028],
    [x - d * 0.011, y + 0.041, z + 0.059],
    0.016,
    skin,
    0.011,
    5
  );
  for (let j = -1; j < 3; j++)
    b.stick(
      [x + 0.014 * d, y - j * 0.012, z + 0.037],
      [x - 0.017 * d, y - j * 0.011, z + 0.045],
      0.008,
      tint(skin, 1 - j * 0.038),
      0.005,
      4
    );
}

function fan(b, x, y, z, round) {
  const r = round ? 0.132 : 0.213;
  y += round ? 0.21 : 0.021;
  const foot = [x, y - (round ? 0.277 : 0.067), z];
  b.stick(foot, [x, y + 0.045, z], 0.009, log);
  for (let j = 0; j < 18; j++) {
    const a = (j - 9) * (round ? PI / 9 : 0.14);
    const p = (a, k, front = 0) => [x + r * sin(a) * k, y + r * cos(a) * k, z + 0.031 * cos(a) * k + front];
    const e = a + (round ? PI / 9 : 0.14);
    b.tri([x, y, z], p(a, 1), p(e, 1), j % 2 ? 'f1dbad' : 'fff0ca');
    b.stick(p(a, 1), p(e, 1), 0.0038, log);
    if (!round) b.stick(p(a, 0.016, 0.002), p(a, 0.66, 0.003), 0.0037, '946a39', 0.001, 3);
    if (round && j < 6)
      b.bead(x + 0.046 * cos(j * 1.25), y + 0.038 * sin(j * 1.25), z + 0.014, 0.015, 0.018, 0.01, red, 5);
  }
  if (!round) {
    for (let j = 0; j < 6; j++) {
      const u = x - 0.123 + j * 0.04;
      b.tri(
        [u, y + 0.104, z + 0.029],
        [u + 0.038, y + 0.135 + 0.031 * sin(j * 4.1), z + 0.03],
        [u + 0.068, y + 0.102, z + 0.031],
        j % 2 ? '8a8d79' : '727968'
      );
    }
  }
}

function basket(b, x, y, z, w, h, fruit) {
  b.turn(
    x,
    y,
    z,
    [
      [w * 0.66, 0],
      [w, 0.816 * h],
      [w * 0.98, h],
      [w * 0.928, h]
    ],
    'b38755',
    'weave',
    12
  );
  for (const a of [0.18, 0.83, 1])
    b.turn(
      x,
      y + a * h,
      z,
      [
        [w * (0.72 + 0.274 * a), 0],
        [w * (0.76 + 0.25 * a), 0.012]
      ],
      '68412c',
      'white',
      12,
      false
    );
  if (fruit)
    for (let j = 0; j < 8; j++)
      b.bead(
        x + w * 0.6 * sin(j),
        y + h + 0.014 + (j === 7 ? 0.03 : 0),
        z + w * 0.584 * cos(j),
        0.044,
        0.046,
        0.045,
        ['ce5729', 'cc7a24', 'd9472d', '93a645'][j % 4],
        7
      );
}
function belonging(b, i, l, r) {
  b.joint = load;
  if (i === 0 || i === 13) {
    basket(b, 0, 1.019, 0.302, 0.196, 0.142, i === 0);
    if (i === 13) {
      for (let k = 0; k < 8; k++)
        b.stroke(
          [
            [sin(k) * 0.08, 1.119, 0.314],
            [sin(k) * 0.19, 1.218, 0.307 + cos(k) * 0.131],
            [sin(k) * 0.21, 0.918, 0.309 + cos(k) * 0.17]
          ],
          0.024,
          k % 2 ? jade : '384533'
        );
      b.joint = 0;
      b.bead(0.232, 0.874, -0.103, 0.172, 0.175, 0.177, 'de7432', 12);
      for (const d of sides)
        b.stroke(
          [
            [-0.101, 1.358, -0.052],
            [0.075, 1.209, -0.255],
            [0.227 + d * 0.101, 0.977, -0.19]
          ],
          0.012,
          log
        );
    }
  }
  if (i === 1 || i === 3 || i === 18) {
    b.joint = rightArm;
    fan(b, ...[r[0], r[1] + 0.02, r[2] + 0.027], i === 3);
    if (i === 18) {
      b.joint = 0;
      b.bead(-0.177, 0.892, 0.156, 0.064, 0.06, 0.065, 'ac6a25');
      b.bead(-0.177, 0.798, 0.156, 0.091, 0.099, 0.091, 'd28d33');
    }
  }
  if (i === 2) {
    b.joint = 0;
    for (const d of sides) {
      b.stick([d * 0.192, 0.62, -0.219], [d * 0.172, 1.727, -0.366], 0.021, log);
      b.stick([d * 0.181, 1.092, -0.27], [d * 0.229, 1.223, -0.601], 0.023, log);
    }
    basket(b, 0, 1.046, -0.344, 0.224, 0.429);
    for (let j = 0; j < 3; j++) {
      const y = 1.483 + 0.102 * j;
      b.stick([-0.238, y, -0.328], [0.238, y, -0.328], 0.075, [jade, red, 'cda477'][j], 0.078, 9, 'weave');
      for (const d of sides) b.bead(d * 0.241, y, -0.328, 0.018, 0.078, 0.079, 'cdb383', 7);
    }
    for (const d of sides)
      b.stroke(
        [
          [d * 0.131, 1.082, -0.502],
          [d * 0.125, 1.719, -0.418],
          [d * 0.124, 1.683, -0.243],
          [d * 0.13, 1.38, -0.129]
        ],
        0.014,
        log,
        0.012
      );
    b.joint = rightArm;
    b.stick([0.344, 0.088, 0.316], [0.297, 1.181, 0.32], 0.018, log, 0.024, 6);
  }
  if (i === 4) {
    b.joint = leftArm;
    b.stick(l, [l[0], 0.857, 0.347], 0.006, log);
    for (const d of sides) {
      const x = l[0] + d * 0.049;
      b.stick([x, 0.76, 0.347], [l[0], 1.061, 0.347], 0.003, log);
      b.bead(x, 0.786, 0.347, 0.044, 0.139, 0.032, d < 0 ? '768372' : '769799');
      b.tri([x, 0.876, 0.348], [x + 0.046, 0.956, 0.348], [x - 0.04, 0.953, 0.348], jade);
      b.bead(x, 0.71, 0.374, 0.009, 0.009, 0.006, ink, 5);
    }
    b.joint = rightArm;
    basket(b, 0.308, 0.661, 0.259, 0.141, 0.202);
    b.stroke([[0.18, 0.83, 0.227], r, [0.43, 0.83, 0.237]], 0.01, log, 0.009);
  }
  if (i === 5) {
    for (const d of sides) {
      const corner = (p, y, u = 0) => [d * 0.153 * p, y, 0.352 - 0.067 * p + u];
      b.quad(corner(0, 1.093), corner(1, 1.107), corner(1, 1.319), corner(0, 1.314), '414f66');
      for (let k = 0; k < 4; k++)
        b.stick(corner(0.21 + 0.05 * k, 1.283, 0.005), corner(0.21 + 0.05 * k, 1.202, 0.005), 0.003, white);
      b.stick(corner(0, 1.314), corner(1, 1.319), 0.007, white);
    }
  }
  if (i === 6 || i === 14) {
    const n = i === 6 ? 3 : 1;
    for (let j = 0; j < n; j++) {
      const y = 1.042 + j * 0.089;
      b.stick(
        [-0.224, y, 0.268],
        [0.224, y + 0.026, 0.268],
        0.054,
        n === 1 ? 'e2c59d' : [red, '517386', white][j],
        0.054,
        10,
        'paper'
      );
      for (const d of sides) b.bead(0.223 * d, y + 0.013 + 0.013 * d, 0.268, 0.012, 0.055, 0.055, white, 8);
    }
    b.stick([0, 1.002, 0.317], [0, 1.042 + n * 0.09, 0.321], 0.011, red);
    if (i === 14) {
      b.joint = leftArm;
      const [x, y, z] = l;
      b.stick([x - 0.131, y + 0.174, z], [x + 0.07, y - 0.12, z], 0.009, log);
      b.stick([x + 0.072, y - 0.115, z], [x + 0.109, y - 0.143, z], 0.013, ink, 0.001);
    }
  }
  if (i === 7 || i === 16 || i === 23) {
    b.joint = leftArm;
    const [x, y, z] = l;
    const wild = i === 16;
    b.stick(
      [x + 0.047, y - 0.113, z],
      [x - 0.086, y + 0.279, z + 0.043],
      0.019,
      log,
      wild ? 0.041 : 0.019,
      7
    );
    if (i === 7) b.box(x - 0.084, y + 0.24, z + 0.042, 0.173, 0.076, 0.091, '514740');
    else if (wild) {
      b.bead(x - 0.086, y + 0.292, z + 0.043, 0.101, 0.126, 0.106, 'b87826', 10);
      for (let j = 0; j < 8; j++)
        b.bead(
          x - 0.086 + 0.095 * sin(0.785 * j),
          y + 0.282,
          z + 0.043 + 0.101 * cos(0.785 * j),
          0.021,
          0.022,
          0.021,
          gold,
          6
        );
    } else {
      b.bead(x - 0.086, y + 0.279, z + 0.043, 0.033, 0.036, 0.036, red);
      b.joint = rightArm;
      const [x2, y2, z2] = r;
      b.stick([x2, y2, z2], [x2, y2 + 0.195, z2], 0.016, log);
      b.stick([x2, y2 + 0.211, z2 - 0.072], [x2, y2 + 0.211, z2 + 0.024], 0.169, red, 0.169, 16);
      b.bead(x2, y2 + 0.211, z2 + 0.024, 0.161, 0.161, 0.024, 'eed8a3', 14);
      for (const d of sides)
        b.bead(
          x2 + 0.023 * d,
          y2 + 0.213 + d * 0.03,
          z2 + 0.045,
          0.065,
          0.051,
          0.012,
          d === 1 ? red : '39547a'
        );
      b.stroke(
        [
          [x2 + 0.14, y2 + 0.186, z2],
          [x2 + 0.191, y2 + 0.043, z2],
          [x2 + 0.279, y2 - 0.073, z2]
        ],
        0.021,
        red,
        0.012
      );
    }
  }
  if (i === 8) {
    b.joint = leftArm;
    b.stick([-0.299, 0.08, 0.291], [-0.299, 2.042, 0.291], 0.018, log, 0.019, 8);
    b.stick([-0.299, 2.01, 0.291], [-0.299, 2.251, 0.291], 0.048, '696e71', 0.001, 5);
    for (const d of sides)
      b.stroke(
        [
          [-0.299, 1.997, 0.291],
          [-0.291 + d * 0.03, 1.879, 0.274],
          [-0.274 + d * 0.045, 1.77, 0.286]
        ],
        0.022,
        red
      );
    b.joint = 0;
    b.box(0, 1.194, 0.159, 0.195, 0.176, 0.019, '2e4860');
    for (let k = 0; k < 6; k++)
      b.stick(
        [sin(k) * 0.051, 1.201 + cos(k) * 0.052, 0.173],
        [sin(k + 1) * 0.052, 1.201 + cos(k + 1) * 0.052, 0.173],
        0.008,
        gold
      );
    b.stick([0.236, 0.426, -0.419], [0.241, 1.179, 0.23], 0.028, ink, 0.024, 6);
  }
  if (i === 9) {
    b.bead(0.103, 1.002, 0.304, 0.095, 0.082, 0.107, '824927', 10);
    b.stick([0.102, 1.022, 0.296], [0.179, 1.73, 0.244], 0.015, log, 0.019, 7);
    for (const j of [1.546, 1.623]) b.stick([0.095, j, 0.268], [0.233, j, 0.268], 0.009, log, 0.013, 6);
    b.stick([0.101, 1.051, 0.409], [0.182, 1.631, 0.312], 0.002, white);
    b.joint = leftArm;
    b.stick([-0.398, 1.117, 0.349], [0.279, 1.05, 0.392], 0.01, log, 0.005, 5);
  }
  if (i === 10)
    for (let j = 0; j < 20; j++) {
      b.bead(
        0.068 * sin((j * PI) / 10),
        0.953 + 0.168 * cos((j * PI) / 10),
        0.315,
        0.021,
        0.022,
        0.021,
        j % 3 ? log : '523329',
        6
      );
    }
  if (i === 11) {
    b.joint = leftArm;
    b.stick([-0.222, 0.861, 0.303], [-0.204, 1.231, 0.353], 0.017, log);
    b.stroke(
      [
        [-0.204, 1.214, 0.353],
        [-0.286, 1.185, 0.356],
        [-0.341, 1.103, 0.361],
        [-0.351, 1.042, 0.362]
      ],
      0.021,
      '727071'
    );
    b.joint = rightArm;
    for (let j = 0; j < 11; j++) {
      const t = sin(j * 3.45),
        u = 0.29 + 0.139 * t;
      b.stroke(
        [
          [0.166 + t * 0.029, 0.866, 0.25],
          r,
          [u, 1.387 + 0.089 * cos(j), 0.304],
          [u + 0.097, 1.352 + 0.077 * cos(j), 0.416]
        ],
        0.007,
        'b38938'
      );
      b.bead(u + 0.077, 1.366 + 0.079 * cos(j), 0.411, 0.026, 0.051, 0.023, j % 2 ? gold : 'b99b3f', 5);
    }
  }
  if (i === 12) {
    b.joint = rightArm;
    const [x, y, z] = r;
    for (const d of sides) b.stick([x + 0.063 * d, y - 0.121, z], r, 0.011, log);
    b.box(x, y - 0.228, z, 0.314, 0.245, 0.154, '74442b', 'timber');
    b.box(x, y - 0.143, z, 0.333, 0.023, 0.163, log);
    for (const d of [-1, 0, 1]) b.box(x + d * 0.108, y - 0.234, z + 0.083, 0.021, 0.231, 0.015, gold);
  }
  if (i === 15) {
    b.turn(
      0,
      0.924,
      0.279,
      [
        [0.096, 0],
        [0.161, 0.111],
        [0.152, 0.185],
        [0.093, 0.239],
        [0.109, 0.256],
        [0.112, 0.274],
        [0.086, 0.277]
      ],
      '573a2b',
      'paper',
      14
    );
    b.turn(
      0,
      1.049,
      0.279,
      [
        [0.163, 0],
        [0.16, 0.013]
      ],
      'aa8859',
      'white',
      14,
      false
    );
  }
  if (i === 17) {
    b.joint = leftArm;
    b.stroke([[-0.32, 0.08, 0.338], l, [-0.324, 1.641, 0.322], [-0.284, 1.767, 0.315]], 0.028, log, 0.031, 7);
    b.bead(-0.298, 1.786, 0.323, 0.074, 0.076, 0.075, 'f68473', 10);
  }
  if (i === 19) {
    for (let k = 0; k < 10; k++)
      b.bead(
        0.063 * sin(0.628 * k),
        1.194 + 0.025 * cos(k * 4),
        0.298 + 0.063 * cos(0.628 * k),
        0.029,
        0.059,
        0.032,
        k % 2 ? 'd26769' : 'f4a5a5',
        6
      );
    b.bead(0, 1.227, 0.301, 0.044, 0.052, 0.041, gold);
    for (const d of sides)
      b.stroke(
        [
          [d * 0.193, 1.317, 0.004],
          [d * 0.331, 1.341, -0.176],
          [d * 0.422, 1.086, -0.332],
          [d * 0.371, 0.884, -0.419],
          [d * 0.512, 0.754, -0.411]
        ],
        0.043,
        'a5cdc3',
        0.008
      );
  }
  if (i === 21 || i === 22) {
    b.joint = rightArm;
    const [x, y, z] = r;
    if (i === 21) {
      b.stroke([[x - 0.091, y - 0.149, z], r, [x + 0.092, y - 0.149, z]], 0.008, ink, 0.008);
      b.turn(
        x,
        y - 0.417,
        z,
        [
          [0.047, 0],
          [0.097, 0.038],
          [0.139, 0.119],
          [0.126, 0.198],
          [0.077, 0.247]
        ],
        'ffb853',
        'lantern',
        12
      );
      b.stick([x, y - 0.415, z], [x, y - 0.546, z], 0.018, red, 0.024, 7);
    } else b.bead(x, y + 0.104, z, 0.073, 0.082, 0.076, 'ffe69e', 12);
  }
}

// The folk tiger has its own four legged silhouette, a curved banded tail,
// a broad open grin and a small magpie perched above its shoulder.
function tiger(b) {
  const orange = 'e29a35',
    cream = 'f9d897';
  b.cloth(
    [
      [0.123, 0.136, 0.204],
      [0.317, 0.34, 0.31],
      [0.521, 0.362, 0.316],
      [0.852, 0.289, 0.226, 0, 0.033],
      [1.021, 0.106, 0.107]
    ],
    orange,
    16
  );
  b.bead(0, 0.637, 0.225, 0.244, 0.409, 0.127, cream, 14);
  for (const d of sides) {
    b.bead(d * 0.351, 0.274, -0.066, 0.16, 0.247, 0.239, orange);
    b.bead(d * 0.214, 0.346, 0.233, 0.122, 0.314, 0.091, orange);
    b.bead(d * 0.213, 0.109, 0.306, 0.149, 0.114, 0.185, cream, 10);
    for (let j = 0; j < 3; j++)
      b.stroke(
        [
          [d * 0.153 + j * 0.051, 0.152, 0.395],
          [d * 0.153 + j * 0.052, 0.079, 0.46]
        ],
        0.008,
        ink
      );
    for (let j = 0; j < 5; j++) {
      const y = 0.36 + j * 0.106;
      b.stroke(
        [
          [d * 0.073, y, -0.268],
          [d * (0.359 - j * 0.012), y - 0.064, -0.003],
          [d * 0.274, y - 0.103, 0.21],
          [d * 0.14, y - 0.064, 0.325]
        ],
        0.029,
        ink
      );
    }
  }
  b.joint = tail;
  for (let j = 0; j < 14; j++) {
    const p = (k) => [
      -0.232 - 0.482 * sin(k * 0.158),
      0.213 + 0.082 * cos(k * 0.32),
      -0.355 + (0.719 * k) / 14
    ];
    b.stick(p(j), p(j + 1), 0.079, j % 2 ? ink : orange, 0.08, 8);
  }
  b.bead(-0.61, 0.194, 0.371, 0.08, 0.083, 0.078, ink);
  b.joint = 1;
  b.bead(0, 1.069, 0.116, 0.38, 0.319, 0.295, orange, 18);
  for (const d of sides) {
    b.bead(d * 0.276, 1.282, 0.082, 0.102, 0.106, 0.083, ink);
    b.bead(d * 0.275, 1.287, 0.104, 0.07, 0.076, 0.078, cream);
    b.bead(d * 0.139, 1.15, 0.346, 0.099, 0.088, 0.046, cream);
    b.bead(d * 0.113, 1.158, 0.385, 0.032, 0.049, 0.027, ink);
    b.bead(d * 0.107, 1.182, 0.409, 0.009, 0.013, 0.009, white, 5);
    for (let j = 0; j < 3; j++)
      b.stroke(
        [
          [d * 0.221, 1.153 - j * 0.047, 0.319],
          [d * 0.343, 1.202 - j * 0.08, 0.209],
          [d * 0.367, 1.18 - 0.073 * j, 0.112]
        ],
        0.021,
        ink
      );
    b.bead(d * 0.082, 1.026, 0.379, 0.123, 0.077, 0.052, cream);
    for (let j = 0; j < 3; j++)
      b.stroke(
        [
          [d * 0.084, 1.033, 0.436],
          [d * 0.247, 1.061 - 0.033 * j, 0.391],
          [d * 0.406, 1.043 - 0.061 * j, 0.331]
        ],
        0.004,
        ink
      );
  }
  b.bead(0, 0.962, 0.345, 0.166, 0.102, 0.08, '52261f', 12);
  b.bead(0, 0.923, 0.422, 0.082, 0.034, 0.016, 'dc645b');
  b.bead(0, 1.08, 0.436, 0.053, 0.039, 0.032, ink);
  b.stroke(
    [
      [-0.14, 1.245, 0.304],
      [0, 1.211, 0.359],
      [0.137, 1.247, 0.304]
    ],
    0.019,
    ink
  );
  b.stroke(
    [
      [0, 1.33, 0.234],
      [0, 1.265, 0.317],
      [0, 1.194, 0.38]
    ],
    0.017,
    ink
  );
  b.joint = load;
  b.bead(-0.361, 1.01, -0.05, 0.069, 0.134, 0.062, ink);
  b.bead(-0.348, 1.001, -0.009, 0.055, 0.079, 0.034, white);
  b.bead(-0.337, 1.117, -0.028, 0.061, 0.063, 0.056, ink);
  b.stick([-0.315, 1.115, -0.019], [-0.249, 1.107, 0.059], 0.026, ink, 0.001, 5);
  b.stick([-0.388, 0.978, -0.069], [-0.539, 0.76, -0.117], 0.027, '203841', 0.012);
}

const hands = [
  [
    [-0.173, 1.071, 0.302],
    [0.173, 1.071, 0.302]
  ],
  [
    [-0.146, 1.014, 0.281],
    [0.056, 1.087, 0.306]
  ],
  [
    [-0.138, 1.162, 0.172],
    [0.299, 1.056, 0.32]
  ],
  [
    [-0.151, 0.991, 0.246],
    [0.139, 1.099, 0.296]
  ],
  [
    [-0.256, 1.211, 0.313],
    [0.308, 0.976, 0.259]
  ],
  [
    [-0.147, 1.133, 0.308],
    [0.147, 1.133, 0.308]
  ],
  [
    [-0.146, 1.08, 0.302],
    [0.175, 1.066, 0.314]
  ],
  [
    [-0.211, 1.1, 0.321],
    [0.187, 0.983, 0.188]
  ],
  [
    [-0.299, 1.145, 0.291],
    [0.184, 0.978, 0.198]
  ],
  [
    [-0.248, 1.107, 0.346],
    [0.154, 1.261, 0.268]
  ],
  [
    [-0.032, 1.103, 0.266],
    [0.052, 1.123, 0.296]
  ],
  [
    [-0.212, 1.012, 0.318],
    [0.192, 1.154, 0.296]
  ],
  [
    [-0.163, 0.988, 0.253],
    [0.302, 0.902, 0.15]
  ],
  [
    [-0.177, 1.086, 0.284],
    [0.187, 1.084, 0.299]
  ],
  [
    [-0.136, 1.182, 0.304],
    [0.15, 1.055, 0.283]
  ],
  [
    [-0.154, 1.073, 0.266],
    [0.154, 1.073, 0.27]
  ],
  [
    [-0.25, 1.106, 0.283],
    [0.193, 0.964, 0.192]
  ],
  [
    [-0.295, 1.202, 0.309],
    [0.179, 1.09, 0.266]
  ],
  [
    [-0.107, 1.074, 0.276],
    [0.299, 1.189, 0.282]
  ],
  [
    [-0.066, 1.128, 0.278],
    [0.066, 1.128, 0.297]
  ],
  null,
  [
    [-0.142, 1.012, 0.292],
    [0.253, 1.207, 0.249]
  ],
  [
    [-0.18, 0.986, 0.268],
    [0.269, 1.221, 0.232]
  ],
  [
    [-0.144, 1.164, 0.314],
    [0.198, 1.097, 0.233]
  ]
];

// Tools share the same pivots and bones as the worker's fingers. Where
// one object is held by both hands both arms follow the same movement.
const wet = [
  [-0.245, 1.041, 0.448],
  [0.245, 1.041, 0.448]
];
const working = [
  [-0.167, 1.064, 0.404],
  [0.167, 1.014, 0.418]
];
const striking = [
  [-0.197, 1.138, 0.417],
  [0.076, 1.074, 0.425]
];
export const cuffs = [
  [-0.411, 1.223, 0.249],
  [0.411, 1.223, 0.249]
];
const flowing = [
  [-0.399, 1.207, 0.226],
  [0.399, 1.207, 0.226]
];
function reach(job, i) {
  if(job==='carry')return [[-.212,1.368,.157],[.263,1.01,.152]];
  if(job==='give')return [[-.14,1.278,.422],[.149,1.25,.414]];
  if(job==='forge')return [[-.166,1.14,.44],[.176,1.064,.423]];
  if(job==='circle')return [[-.488,1.017,.041],[.488,1.017,.041]];
  if(job==='horn')return [[-.038,1.409,.274],[.018,1.436,.402]];
  if(job==='ensign')return [[-.246,1.132,.174],[.23,1.01,.142]];
  if(job==='equestrian')return [[-.185,1.1,.359],[.185,1.1,.359]];
  if(job==='child'||job==='parent')return [[-.27,1,.14],[.27,1.02,.14]];
  if(job==='whip')return [[-.24,1.11,.401],[.27,1.03,.16]];
  if(job==='ssireum')return [[-.25,1.17,.396],[.286,.949,.411]];
  if(job==='drummer')return [[-.24,1.21,.356],[.243,1.196,.348]];
  if (!job) return hands[i];
  if (job === 'lamp')
    return [
      [-0.345, 1.276, 0.346],
      [0.226, 1.026, 0.195]
    ];
  if (job === 'bongsan' || job === 'sandae') return flowing;
  return ['paper', 'grain', 'salt', 'tea'].includes(job)
    ? wet
    : ['stone', 'mask', 'bamboo', 'raft', 'inkstone'].includes(job)
      ? striking
      : working;
}
function masque(b, role, variant, far) {
  const bongsan = role === 'bongsan';
  const bright = variant ? ivoryMask : bongsan ? 'ad3520' : 'c6552e';
  b.joint = 1;
  b.cloth(
    [
      [1.329, 0.022, 0.024, 0, 0.127, 0.73],
      [1.353, 0.115, 0.051, 0, 0.114],
      [1.473, 0.162, 0.097, 0, 0.089],
      [1.577, 0.156, 0.107, 0, 0.089],
      [1.667, 0.133, 0.107, 0, 0.066],
      [1.712, 0.047, 0.047, 0, 0.069]
    ],
    bright,
    far ? 8 : 14
  );
  b.bead(0, 1.474, 0.21, 0.056, 0.086, 0.069, variant ? 'edad80' : red, 8);
  for (const q of sides) {
    b.bead(0.103 * q, 1.462, 0.172, 0.043, 0.049, 0.028, variant ? red : gold, 5);
    b.stroke(
      [
        [q * 0.037, 1.539, 0.202],
        [q * 0.086, 1.559, 0.191],
        [q * 0.13, 1.542, 0.149]
      ],
      0.018,
      ink,
      0.006
    );
    b.stroke(
      [
        [0, 1.402, 0.202],
        [q * 0.041, 1.409, 0.195],
        [q * 0.098, 1.432, 0.171]
      ],
      0.016,
      ink,
      0.006
    );
    if (!far) {
      b.stroke(
        [
          [q * 0.02, 1.584, 0.205],
          [q * 0.075, 1.621, 0.186],
          [q * 0.12, 1.608, 0.146]
        ],
        0.014,
        ink,
        0.005
      );
      b.stroke(
        [
          [q * 0.029, 1.628, 0.179],
          [q * 0.09, 1.65, 0.167],
          [q * 0.111, 1.643, 0.139]
        ],
        0.009,
        variant ? red : white,
        0.003
      );
      b.bead(q * 0.075, 1.525, 0.191, 0.026, 0.008, 0.011, white, 5);
      b.bead(q * 0.122, 1.598, 0.141, 0.019, 0.02, 0.014, white, 5);
    }
  }
  b.cloth(
    [
      [1.591, 0.132, 0.113, 0, -0.031],
      [1.693, 0.162, 0.143, 0, -0.022],
      [1.725, 0.144, 0.127],
      [1.744, 0.14, 0.115, 0, 0, 1, bongsan ? gold : red],
      [1.781, 0.089, 0.09],
      [1.813, 0, 0]
    ],
    ink,
    8
  );
  for (const q of sides) {
    // No carried goods or animal tail on a dancer. Use those two
    // joints for the long white hansam so each wrist can turn freely.
    b.joint = q < 0 ? load : tail;
    let p = cuffs[q < 0 ? 0 : 1],
      prev = [p[0], p[1] - 0.084, p[2]];
    const sections = far ? 6 : 12;
    for (let j = 1; j <= sections; j++) {
      const t = j / sections;
      const next = [
        q * (0.416 + 0.318 * t),
        1.217 - (bongsan ? 0.621 : 0.361) * t * t,
        0.249 + 0.105 * t + 0.046 * sin(t * 8.4)
      ];
      const fold = [next[0] + q * (0.036 + 0.091 * t), next[1] - 0.134 + 0.072 * t, next[2] + 0.074];
      b.quad(p, next, fold, prev, tint(white, 1 + 0.083 * sin(t * 13.6)), 'weave');
      if (!far) {
        b.stick(prev, fold, 0.0053, 'b2a68d', 0.005, 3);
        b.stick(p, next, 0.0037, 'fff8e7', 0.004, 3);
        if (j === sections) b.stick(next, fold, 0.0053, 'd9c89e', 0.0052, 4);
      }
      p = next;
      prev = fold;
    }
  }
}
const ivoryMask = 'f4d6a3';

// Thin bamboo ribs meet the wooden caps. The cord, tassel and body
// share a single arm joint so their silhouettes stay connected at a turn.
function carriedLamp(b, l, far) {
  const [x, y, z] = l;
  b.joint = 2;
  const cap = y - 0.157;
  const bottom = y - 0.51;
  b.turn(
    x,
    bottom,
    z,
    far
      ? [
          [0.083, 0.005],
          [0.141, 0.097],
          [0.134, 0.252],
          [0.083, 0.347]
        ]
      : [
          [0.081, 0],
          [0.124, 0.045],
          [0.147, 0.123],
          [0.143, 0.238],
          [0.116, 0.313],
          [0.081, 0.353]
        ],
    'ffc670',
    'lantern',
    far ? 7 : 16
  );
  for (const d of [-1, 1]) {
    b.stick([x + d * 0.042, y, z], [x + d * 0.081, cap, z], 0.008, ink, 0.008, 4);
    b.turn(
      x,
      d > 0 ? cap - 0.018 : bottom - 0.018,
      z,
      [
        [0.076, 0],
        [0.094, 0.026],
        [0.073, 0.049]
      ],
      '4f3932',
      'timber',
      far ? 6 : 12
    );
    if (far) continue;
    b.stick(l, [x + d * 0.067, y, z], 0.014, log, 0.011, 6);
    b.turn(
      x,
      d > 0 ? cap + 0.001 : bottom,
      z,
      [
        [0.096, 0],
        [0.095, 0.009]
      ],
      gold,
      'timber',
      12
    );
  }
  b.stick([x, bottom, z], [x, bottom - 0.147, z], 0.011, red, 0.03, 6);
  if (far) return;
  b.bead(x, bottom - 0.056, z, 0.022, 0.022, 0.022, jade, 7);
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4;
    const ribs = [
      [0.085, 0.001],
      [0.128, 0.046],
      [0.151, 0.126],
      [0.147, 0.237],
      [0.12, 0.315],
      [0.085, 0.352]
    ];
    b.stroke(
      ribs.map(([r, h]) => [x + r * sin(a), bottom + h, z + r * cos(a)]),
      0.0037,
      '974b29',
      0.0037
    );
  }
}
function tools(b, job, l, r, variant, far = false) {
  if(job==='forge'){
    b.joint=2;
    b.stick([l[0],l[1],l[2]-.13],[l[0],l[1],l[2]+.32],.027,log,.021,6);
    b.box(l[0],l[1],l[2]+.248,.147,.172,.167,'404544','stone');
    b.joint=3;
    for(const d of [-1,1])b.stick(r,[.063+.067*d,.953,.645],.016,'444340',.012,4);
    return;
  }
  if(job==='student'){
    b.joint=2;
    b.stick([l[0],l[1]+.23,l[2]],[l[0],l[1]-.128,l[2]],.017,log,.014,5);
    b.stick([l[0],l[1]-.128,l[2]],[l[0],l[1]-.181,l[2]],.02,ink,.002,5);
    return;
  }
  if(['carry','give','circle','equestrian','horn','ensign','child','parent','sort'].includes(job))return;
  if(job==='whip'||job==='rinse'){
    b.joint=2;
    const end=[l[0]+.13,l[1]-.161,l[2]+.39];
    b.stick(l,end,.019,log,job==='whip'?.012:.05,6);
    if(job==='whip')b.stick(end,[.27,.234,1.18],.008,'ad8664');
    return;
  }
  if(job==='sew'){
    b.joint=3;b.box(r[0],r[1],r[2],.27,.047,.28,'b15140','weave');
    b.joint=2;b.stick(l,[l[0]+.08,l[1]+.12,l[2]],.006,ink);
    return;
  }
  if(job==='ssireum'){
    b.joint=0;
    b.bead(0,.841,0,.283,.054,.226,variant?'c14931':'2b7a90',9);
    return;
  }
  if(job==='drummer'){
    b.joint=2;
    b.stick(l,[l[0]+.15,l[1]+.15,l[2]+.17],.018,log);
    b.bead(l[0]+.15,l[1]+.15,l[2]+.17,.034,.042,.044,log,6);
    return;
  }
  if(job==='march')return flag(b,l,far);
  if (job === 'lamp') return carriedLamp(b, l, far);
  const [x, y, z] = l;
  if (job === 'bongsan' || job === 'sandae') return masque(b, job, variant, far);
  b.joint = 2;
  if (['stone', 'mask', 'inkstone'].includes(job)) {
    b.stick([x - 0.07, y + 0.011, z - 0.069], [x + 0.127, y - 0.04, z + 0.137], 0.024, log, 0.021, 7);
    b.box(
      x + 0.127,
      y - 0.057,
      z + 0.137,
      0.089,
      0.196,
      0.104,
      job === 'stone' ? '45403e' : 'a57143',
      'timber'
    );
    b.joint = 3;
    b.stick(
      [r[0] - 0.028, r[1] + 0.083, r[2] + 0.018],
      [r[0] - 0.011, r[1] - 0.139, r[2] + 0.067],
      0.018,
      ink,
      0.014,
      6
    );
  } else if (['fan', 'round', 'paint', 'ledger', 'lacquer', 'shell', 'stars'].includes(job)) {
    b.stick([x - 0.066, y + 0.237, z - 0.012], [x + 0.025, y - 0.104, z + 0.059], 0.013, gold, 0.011, 5);
    b.stick([x + 0.025, y - 0.104, z + 0.059], [x + 0.049, y - 0.179, z + 0.066], 0.023, ink, 0.003, 7);
    if (!far) b.stick([x - 0.082, y + 0.201, z - 0.004], [x - 0.086, y + 0.259, z - 0.014], 0.017, ink);
  } else if (job === 'paper' || job === 'grain' || job === 'salt' || job === 'tea') {
    const strainer = job === 'paper';
    const w = strainer ? 0.344 : 0.277,
      h = y - 0.012;
    for (const q of sides) {
      b.box(q * w, h, z + 0.169, 0.047, 0.046, 0.512, log, 'timber');
      b.box(0, h, z + 0.168 + q * 0.229, w * 2, 0.038, 0.038, log);
    }
    b.box(
      0,
      h - 0.008,
      z + 0.159,
      w * 2 - 0.023,
      0.019,
      0.433,
      strainer ? white : job === 'tea' ? '788740' : 'cfa954',
      strainer ? 'paper' : 'weave'
    );
    if (strainer && !far)
      for (let j = -7; j <= 7; j++) b.box(j * 0.042, h + 0.004, z + 0.164, 0.004, 0.005, 0.427, 'ceb087');
  } else if (job === 'loom' || job === 'hemp' || job === 'silk') {
    b.stick([x - 0.164, y, z + 0.011], [x + 0.107, y, z + 0.034], 0.029, log, 0.014, 7);
    b.turn(
      x + 0.042,
      y - 0.033,
      z + 0.032,
      [
        [0.048, 0],
        [0.047, 0.066]
      ],
      white,
      'weave',
      7
    );
  } else if (job === 'type' || job === 'print') {
    b.box(x, y - 0.056, z + 0.03, 0.111, 0.069, 0.221, '8a5128', 'timber');
    b.box(x, y - 0.096, z + 0.04, 0.128, 0.028, 0.233, job === 'print' ? 'dfc89b' : ink);
  } else if (job === 'pot' || job === 'cap' || job === 'sachet') {
    b.bead(
      x + 0.058,
      y + 0.014,
      z + 0.045,
      0.073,
      0.063,
      0.069,
      job === 'pot' ? 'b87a58' : job === 'sachet' ? red : '6c4e39',
      6
    );
  } else if (job === 'net' || job === 'kelp' || job === 'fish') {
    b.stick([x - 0.056, y - 0.132, z + 0.013], [x + 0.08, y + 0.166, z + 0.042], 0.016, log, 0.009, 6);
    b.stroke([[x, y, z], [0, y - 0.17, z + 0.032], r], 0.008, job === 'kelp' ? jade : gold, 0.007, 3);
  } else if (['citrus', 'honeycake', 'chestnut', 'garlic', 'clam'].includes(job)) {
    const orange = job === 'citrus';
    b.bead(
      x + 0.048,
      y + 0.046,
      z + 0.03,
      0.063,
      0.061,
      0.059,
      orange ? 'fd8c16' : job === 'garlic' ? white : 'ae6c36',
      7
    );
    if (orange)
      b.tri(
        [x + 0.049, y + 0.092, z],
        [x + 0.063, y + 0.11, z + 0.071],
        [x + 0.137, y + 0.139, z + 0.048],
        jade
      );
  } else {
    b.stick(
      [x - 0.156, y + 0.028, z + 0.043],
      [x + 0.229, y - 0.018, z + 0.038],
      0.024,
      job === 'herbs' ? jade : gold,
      0.013,
      6
    );
    b.joint = 3;
    b.stick(
      [r[0] - 0.079, r[1] - 0.046, r[2] + 0.048],
      [r[0] + 0.093, r[1] + 0.094, r[2]],
      0.025,
      log,
      0.013,
      7
    );
  }
}

// Indigo hems, safflower ties and faded winter cotton. Vary the colour
// combinations on market days without introducing more textures.
function marketDyes(n) {
  const jackets = ['d1be91', 'bbbfa8', 'd7b08d', 'b46552', '839b96', 'c0985c', 'a1acc5', 'c6a492'];
  const skirts = ['516485', '793e39', '6f7155', '4a6367', '674451'];
  const ties = ['8e3323', '493541', 'f1d9b0', '443d56', '903e40', '70522b'];
  return [jackets[n % 8], skirts[(n * 3) % 5], ties[n % 6]];
}
function complexion(i, n) {
  return n >= 8 ? ['ebb98b', 'e7b597', 'deb08b', 'cc9068', 'ebc49b', 'd59773'][n % 6] : skinColors[i];
}
function hairWrap(b, profile, hue, far, ribbon) {
  const style = profile % 6;
  if (style === 0 || style === 3) {
    const cloth = ribbon ?? (style === 0 ? 'e4dcc1' : '365574');
    b.cloth(
      [
        [1.547, 0.123, 0.122, 0, -0.014],
        [1.622, 0.119, 0.133, 0, -0.014],
        [1.677, 0.111, 0.118, 0, -0.026],
        [1.693, 0.044, 0.089, 0, -0.044],
        [1.702, 0.012, 0.022, 0, -0.05]
      ],
      cloth,
      far ? 7 : 12,
      0.029
    );
    if (!far) {
      b.bead(-0.117, 1.561, -0.037, 0.045, 0.024, 0.034, cloth, 6);
      for (const d of sides) {
        b.tri(
          [-0.127, 1.566, -0.038],
          [-0.163 + d * 0.035, 1.477, -0.061],
          [-0.146 + d * 0.022, 1.473, -0.115],
          cloth
        );
      }
    }
  } else if (style === 4) {
    for (const d of sides) b.bead(d * 0.091, 1.535, -0.056, 0.062, 0.082, 0.079, hue, far ? 5 : 7);
  } else if (!far && style === 2) {
    b.stroke(
      [
        [0, 1.582, -0.151],
        [0.011, 1.481, -0.231],
        [0.03, 1.415, -0.197],
        [0.052, 1.334, -0.203]
      ],
      0.041,
      hue,
      0.018,
      7
    );
    b.bead(0.041, 1.373, -0.208, 0.033, 0.022, 0.022, red, 6);
  }
}
function dyes(i, variant, job, features, cut) {
  if(job==='equestrian')return ['ae3026','233b45','dfaf49'];
  if(job==='drummer'||job==='horn')return ['dc9a35','397478','922f27'];
  if(job==='ensign')return [variant%2?'346979':'923a2b','e3daca','e1a745'];
  if(job==='whip'||job==='child')return variant===1?['deb34f','ad5037','48756a']:['a53333','4f6d7e','eac477'];
  if (job==='march')return [white,i===6?'3e414c':'e6dfcf',ink];
  if (cut) {
    const [a,b,c,d]={
      hide:['9c7952','72472c','c9ad79','766250'], ancient:['ad5439','386369','ae803f','e1cd9c'],
      silk:['546369','924739','627969','e8c798'],coat:['3b4351','585759','e1dacc','55524c']
    }[cut];
    return [i===8?b:[a,d,c][(features+i)%3], i===6?b:d, b];
  }
  if (swatch(features)) return swatch(features);
  if (variant >= 8) return marketDyes(variant);
  if (job === 'bongsan' || job === 'sandae')
    return variant
      ? ['e8dcb9', 'ddd0ad', '665449']
      : job === 'bongsan'
        ? [red, white, jade]
        : ['49737d', 'd6a660', red];
  let [body, lower, ribbon] = fabric[i];

  if (variant && i < 16 && i !== 8) {
    const swatches = ['a08f74', '9da6a2', '7a8b98', 'ab7c5d', 'cec4a6', '778373'];
    body = swatches[(variant + i) % 6];
    if ([1, 5, 10, 12, 14].includes(i)) lower = body;
  }
  return [body, lower, ribbon];
}

export function costume(i, variant = 0, job, parcel, features = 0, cut) {
  const b = new Tailor();
  if (i === 20) tiger(b);
  else {
    const goblin = i === 16 || i === 23,
      lady = [0, 3, 6, 9, 13, 15, 19, 21].includes(i);
    const elder = [5, 17, 21].includes(i);
    const skin = complexion(i, variant);
    const [body, lower, ribbon, cloth] = dyes(i, variant, job, features, cut);
    tailoring(b, i, body, lower, ribbon, skin, lady, goblin);
    head(
      b,
      i,
      skin,
      lady,
      i >= 16,
      elder,
      goblin,
      features || (parcel ? variant : 0),
      cloth,
      parcel ? variant : 0, cut
    );
    const [l, r] = reach(job, i);
    arm(b, i, -1, body, ribbon, skin, l);
    arm(b, i, 1, body, ribbon, skin, r);
    if (parcel) {
      b.joint = load;
      goods(b, parcel, false);
    } else if (job) tools(b, job, l, r, variant);
    else belonging(b, i, l, r);
  }
  return b.finish();
}
// At village scale the eyes, buttons, rice grains and folds are narrower
// than one pixel. A second tailored shape uses the identical pivot palette.
export function distantCostume(i, variant = 0, job, parcel, features = 0, cut) {
  const b = new Tailor();
  if (i === 20) {
    b.bead(0, 0.55, 0.04, 0.429, 0.59, 0.343, 'c38232');
    b.joint = 1;
    b.bead(0, 1.056, 0.128, 0.38, 0.324, 0.299, 'e49b33');
    for (const d of sides) {
      b.bead(d * 0.246, 1.261, 0.076, 0.112, 0.114, 0.113, hair, 5);
      b.bead(d * 0.107, 1.057, 0.37, 0.153, 0.126, 0.046, 'f5d28f', 6);
      b.bead(d * 0.104, 1.148, 0.373, 0.031, 0.035, 0.016, ink, 4);
    }
    return b.finish();
  }
  const [coat, pants, band, cloth] = dyes(i, variant, job, features, cut);
  const lady = [0, 3, 6, 9, 15, 19, 21].includes(i);
  const long = [1, 5, 8, 10, 12, 14, 17, 18, 22].includes(i);
  const skin = complexion(i, variant);
  const hem = lady ? 0.15 : long ? 0.259 : 0.768;
  const w = lady ? 0.358 : long ? 0.277 : 0.239;
  const waist = lady ? 1.165 : 1;
  b.joint = hem;
  b.cloth(
    [
      [hem, w, w * 0.856],
      [0.4 * hem + 0.6 * waist, w * 0.917, w * 0.781],
      [waist, 0.174, 0.137]
    ],
    lady || long ? pants : coat,
    10,
    0.036
  );
  b.joint = 0;
  b.cloth(
    [
      [waist - 0.034, 0.177, 0.149],
      [waist + 0.038, 0.179, 0.146, 0, 0, 0.8, band],
      [1.314, 0.231, 0.153],
      [1.398, 0.082, 0.087]
    ],
    coat,
    8
  );
  b.stick([-0.059, 1.377, 0.089], [0.117, waist, 0.137], 0.018, white, 0.021, 3);
  for (const d of sides) {
    b.joint = d < 0 ? 4 : 5;
    if (!long && !lady) b.stick([d * 0.102, 0.798, 0], [d * 0.102, 0.379, 0], 0.105, pants, 0.123, 6);
    b.joint = d < 0 ? 6 : 7;
    if (!lady) b.stick([d * 0.104, 0.43, 0], [d * 0.103, 0.084, 0], 0.111, pants, 0.053, 6);
    b.bead(d * 0.1, 0.071, 0.047, 0.073, 0.079, 0.135, ink, 5);
    b.joint = d < 0 ? 2 : 3;
    const hand = reach(job, i)[d < 0 ? 0 : 1];
    b.stick([d * 0.195, 1.312, 0], [d * 0.265, 1.046, 0.037], 0.105, coat, 0.121, 6);
    b.stick([d * 0.265, 1.046, 0.037], hand, 0.126, coat, 0.08, 6);
    b.bead(...hand, 0.065, 0.054, 0.068, skin, 5);
  }
  b.joint = 1;
  b.cloth(
    [
      [1.384, 0.076, 0.074, 0, 0.021],
      [1.476, 0.11, 0.111],
      [1.564, 0.119, 0.131],
      [1.655, 0.075, 0.099, 0, 0, 1, i === 10 ? skin : hair],
      [1.678, 0, 0, 0, 0, 1, hair]
    ],
    skin,
    8
  );
  b.bead(0, 1.534, -0.066, 0.113, 0.135, 0.1, hair, 6);
  if (job==='bongsan' || job==='sandae') {
    b.bead(0,1.53,.095,.165,.2,.135,variant?ivoryMask:red,6);
    for(const d of sides){
      b.box(d*.062,1.54,.222,.046,.014,.021,ink);
      b.joint=d<0?load:tail;
      b.quad([d*.4,1.18,.24],[d*.5,1.3,.25],[d*.85,.62,.31],[d*.7,.59,.26],white,'weave');
      b.joint=1;
    }
    return b.finish();
  }
  if (cut) periodHat(b, cut, lady, i,true);
  else if ([1, 4, 8, 14, 18].includes(i)) {
    const straw = i === 4 || i === 8;
    b.cloth(
      [
        [1.569, 0.114],
        [1.592, 0.298],
        [1.613, 0.302],
        [straw ? 1.722 : 1.638, 0.128],
        [1.813, straw ? 0.003 : 0.112],
        [1.816, 0]
      ],
      cloth ?? (i === 8 ? red : i === 4 ? 'ad8049' : ink),
      10
    );
  } else if (i !== 10) b.bead(0, 1.634, -0.044, 0.098, 0.094, 0.121, hair, 6);
  // A face still has brushwork across the street. Five pairs of small
  // triangles cost much less than the close-up eyes, lips and nostrils.
  for (const d of sides) {
    b.tri([d * 0.011, 1.51, 0.118], [d * 0.071, 1.518, 0.085], [d * 0.043, 1.497, 0.11], ink);
    b.tri([d * 0.011, 1.541, 0.121], [d * 0.074, 1.545, 0.085], [d * 0.046, 1.555, 0.11], ink);
    b.tri([0, 1.481, 0.135], [0, 1.514, 0.119], [d * 0.021, 1.47, 0.118], tint(skin, 0.72));
  }
  b.tri([-0.044, 1.453, 0.098], [0, 1.439, 0.109], [0.044, 1.453, 0.098], lady ? '994836' : hair);
  if (lady && parcel) hairWrap(b, variant, hair, true);
  else if (lady && cloth) hairWrap(b, features, hair, true, cloth);
  if (job) {
    tools(b, job, ...reach(job, i), variant, true);
    return b.finish();
  }
  if (i === 2) b.box(0, 1.355, -0.344, 0.427, 0.582, 0.386, 'af7746');
  if (i === 8) {
    b.joint = leftArm;
    b.stick([-0.299, 0.08, 0.291], [-0.299, 2.187, 0.291], 0.024, log);
  }
  if ([1, 3, 18].includes(i)) {
    b.joint = rightArm;
    const [x, y, z] = hands[i][1];
    b.bead(x, y + 0.143, z + 0.032, 0.183, 0.136, 0.017, white, 6);
  }
  if ([0, 6, 13, 15].includes(i)) {
    b.joint = load;
    if (parcel) goods(b, parcel, true);
    else b.bead(0, 1.123, 0.277, 0.214, 0.142, 0.145, i === 15 ? '573a2b' : 'ad7658', 6);
  }
  return b.finish();
}

function periodHat(b, cut, lady, i, far=false) {
  b.joint=1;
  if(lady){
    b.bead(0,1.49,-.128,.117,.085,.085,hair,8);
    if(cut!=='coat')b.stick([-.132,1.486,-.161],[.13,1.5,-.17],.01,gold);
    return;
  }
  if(cut==='coat'){
    if(far){
      b.cloth([[1.575,.144],[1.637,.151],[1.706,0]],ink,6);
      b.box(0,1.58,.13,.21,.02,.11,ink);
      return;
    }
    b.cloth([[1.568,.113],[1.596,.152],[1.658,.14],[1.699,.095],[1.703,0]],ink,10);
    b.bead(0,1.582,.099,.131,.01,.091,ink,7);
    return;
  }
  const tall=i===8||cut==='silk';
  b.cloth([[1.562,.125],[1.591,.13],[1.622,.121],[tall?1.82:1.681,tall?.045:.088],[tall?1.846:1.697,0]],cut==='hide'?log:i===8?'6a4030':ink,10);
  b.cloth([[1.558,.126],[1.59,.133]],cut==='hide'?'b29265':i===8?red:'9c803a',10);
  if(i===8)for(const d of sides)b.stick([d*.04,1.747,0],[d*.122,1.971,-.123],.026,white,.003,4);
}

function flag(b,[x,y,z],far){
 b.joint=2;
 b.stick([x,y-.13,z],[x,y+1.19,z],.014,log);
 const u=x-.311,v=y+.953;
 b.box(u,v,z,.62,.417,.011,'fff6e6');
 for(const d of sides){
  const point=(a,r)=>[u+cos(a+.545)*r,v+Math.sin(a+.545)*r,z+.008*d];
  for(let j=0;j<20;j++)b.tri(point(0,0),point(j*PI/10,.103),point((j+1)*PI/10,.103),j<10?red:'314d82');
  if(!far)for(const q of sides)b.bead(u+q*.045,v+q*.027,z+d*.01,.052,.052,.003,q<0?red:'314d82',9);
  if(far){
   for(const t of sides)b.box(u+d*.18,v+t*.115,z,.061,.064,.015,ink);
   continue;
  }
  for(const t of sides)for(let i=-1;i<2;i++){
   const cx=u+d*(.18+.022*i),cy=v+t*(.115+.016*i);
   const bar=a=>[cx+d*a,cy-t*1.5*a,z];
   const split=d<0?(t<0&&i===0):(t<0||i!==0);
   if(split){b.stick(bar(-.027),bar(-.004),.009,ink);b.stick(bar(.004),bar(.027),.009,ink);}
   else b.stick(bar(-.027),bar(.027),.009,ink);
  }
 }
}
