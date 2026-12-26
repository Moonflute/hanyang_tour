import { sin, cos, tint } from '../geometry.js';

// Local goods are modelled in the same space as the carrier's two hands.
// One joint supports tray and contents. No extra materials or draw calls.
const ink = '392e2b',
  straw = 'b68a54',
  paper = 'f7e6c2',
  cord = '924126',
  leaf = '5c7845',
  charcoal = '4b4641';
const two = [-1, 1];
const cloth = {
  cotton: ['e2d7be', 'b2b4a3', 'f8f1e1'],
  ramie: ['dedbc0', 'f4ebcc', 'e8e2d5'],
  silk: ['cb6246', '44737d', 'f2c474'],
  satin: ['758697', 'e7ac71', 'edcbbc'],
  hemp: ['bc9f77', '90784b', 'd4bf96'],
  mat: ['ad874f', 'd0ac63', 'c09563']
};
const leaves = {
  herb: ['89a951', '426337'],
  tea: ['86a654', '546729'],
  kelp: ['454e31', '364b3e'],
  roots: ['867448', '715638']
};
const harvest = {
  orange: ['f99513', 'db6615'],
  nut: ['754120', '9c451a'],
  garlic: ['f6ecd6', 'e7dabd'],
  sweet: ['c07a35', '944726'],
  pine: ['e2c795', 'cfb47d'],
  clam: ['b29267', 'd4b391'],
  grain: ['eac058', 'd49a53']
};
export function goods(b, id, far) {
  const z = 0.332;
  const edge =
    cloth[id]?.[0] ||
    harvest[id]?.[0] ||
    leaves[id]?.[0] ||
    (['paper', 'woodcut', 'salt', 'flour'].includes(id) ? paper : straw);
  if (far) {
    b.box(0, 1.061, z, 0.386, 0.069, 0.25, '865938');
    b.bead(0, 1.149, z, 0.188, 0.096, 0.128, edge, 6);
    return;
  }
  b.box(0, 1.059, z, 0.401, 0.043, 0.272, '8d542f', 'timber');
  for (const d of two) {
    b.box(d * 0.193, 1.092, z, 0.017, 0.059, 0.259, straw, 'weave');
    b.box(0, 1.095, z + d * 0.127, 0.402, 0.067, 0.018, straw, 'weave');
    b.box(0, 1.13, z + d * 0.127, 0.406, 0.012, 0.022, '68482b');
  }
  if (cloth[id]) {
    const mat = id === 'mat';
    for (let i = 0; i < 3; i++) {
      const y = 1.134 + (i === 2 ? 0.091 : 0),
        w = z + (0.5 - i) * (i > 1 ? 0 : 0.112),
        color = cloth[id][i];
      b.stick([-0.187, y, w], [0.187, y, w], 0.058, color, 0.058, 10, mat ? 'weave' : 'paper');
      for (const d of two) {
        b.bead(d * 0.189, y, w, 0.007, 0.055, 0.056, tint(color, 1.07), 6);
        b.bead(d * 0.196, y, w, 0.004, 0.021, 0.021, tint(color, 0.55), 5);
        if (mat)
          for (let k = 0; k < 2; k++) {
            const x = d * (0.109 + k * 0.039);
            b.stick([x, y, w], [x + d * 0.016, y, w], 0.059, k ? '42695a' : cord, 0.059, 8);
          }
      }
    }
    for (const d of two) {
      const x = d * 0.062;
      b.stroke(
        [
          [x, 1.076, 0.465],
          [x, 1.174, 0.452],
          [x, 1.286, 0.36],
          [x, 1.285, 0.315],
          [x, 1.156, 0.193]
        ],
        0.009,
        ink,
        0.007
      );
    }
  } else if (leaves[id]) {
    for (let i = 0; i < 17; i++) {
      const x = sin(12.76 * i) * 0.117,
        w = z + 0.098 * cos(i * 1.44),
        h = id === 'kelp' ? 0.236 : 0.114 + 0.072 * sin(1.78 * i);
      const dx = 0.111 * sin(1.77 * i);
      const y = 1.103;
      const color = leaves[id][i % 2];
      b.stick(
        [x * 0.64, y, w],
        [x + dx * 0.52, y + h, w + 0.022],
        0.012,
        color,
        id === 'roots' ? 0.006 : 0.016,
        4
      );
      b.tri(
        [x * 0.71, y, w],
        [x + dx + 0.035, y + h - 0.04, w + 0.066],
        [x + dx * 0.44, y + h + 0.036, w + 0.018],
        tint(color, 1.26)
      );
    }
    b.stick([-0.14, 1.167, z + 0.105], [0.149, 1.159, z + 0.101], 0.009, straw);
  } else if (harvest[id]) {
    const small = id === 'pine' || id === 'grain';
    const row = small ? 6 : 4,
      size = small ? 0.027 : 0.045;
    for (let i = 0; i < (small ? 28 : 15); i++) {
      const x = ((i % row) - (row - 1) * 0.5) * size * 2.09,
        w = z + 0.086 * ((Math.floor(i / row) % 3) - 1);
      const y = 1.136 + 0.011 * sin(i * 7) + (i >= row * 3 ? 0.059 : 0);
      b.bead(x, y, w, size, id === 'sweet' ? 0.023 : size, size, harvest[id][i % 2], small ? 4 : 6);
      if (id === 'orange' || id === 'garlic' || id === 'nut') {
        b.stick([x, y + 0.031, w], [x - 0.006, y + 0.06, w], 0.008, straw, 0.004, 4);
        if (id === 'orange')
          b.tri([x, y + 0.05, w], [x + 0.041, y + 0.082, w + 0.024], [x + 0.034, y + 0.061, w - 0.019], leaf);
        if (id === 'nut') b.bead(x, y - 0.026, w + 0.006, 0.033, 0.019, 0.033, 'c69859', 4);
      }
      if (id === 'sweet') b.bead(x, y + 0.021, w, 0.01, 0.006, 0.01, 'f5df84', 4);
    }
  } else if (id === 'paper' || id === 'woodcut' || id === 'ink') {
    for (let i = 0; i < 6; i++)
      b.box(
        0.01 * cos(i * 3.81),
        1.119 + i * 0.022,
        z,
        0.341,
        0.022,
        0.239,
        i % 2 ? paper : 'dec795',
        'paper'
      );
    for (const d of two) b.box(0.13 * d, 1.178, z, 0.016, 0.149, 0.258, cord);
    if (id === 'ink') for (const d of two) b.box(0, 1.254, z + 0.048 * d, 0.216, 0.044, 0.057, ink);
    if (id === 'woodcut') {
      for (let i = -2; i < 3; i++) {
        const x = i * 0.047,
          y = 1.242;
        b.tri(
          [x - 0.018, y, z + 0.088],
          [x + 0.051, y, z + 0.087],
          [x + 0.006, y, z - 0.047 - 0.025 * cos(i)],
          charcoal
        );
      }
    }
  } else if (['salt', 'flour', 'sachet'].includes(id)) {
    const c = id === 'sachet' ? 'a55542' : id === 'salt' ? 'b59571' : paper;
    b.cloth(
      [
        [1.084, 0.088, 0.078, 0, z],
        [1.157, 0.164, 0.118, 0, z],
        [1.248, 0.122, 0.083, 0, z],
        [1.283, 0.026, 0.013, 0, z],
        [1.322, 0.077, 0.035, 0, z]
      ],
      c,
      10,
      0.08,
      'weave'
    );
    b.bead(0, 1.28, z, 0.045, 0.018, 0.049, '544730', 6);
    b.stroke(
      [
        [0, 1.28, z],
        [0.072, 1.222, z + 0.109],
        [0.117, 1.134, z + 0.135]
      ],
      0.008,
      'b67943',
      0.015
    );
  } else if (['honey', 'oil', 'pot'].includes(id)) {
    const c = id === 'oil' ? '648079' : id === 'honey' ? '935827' : '6e3e29';
    const h = id === 'oil' ? 1.12 : 1;
    b.turn(
      0,
      1.089,
      z,
      [
        [0.079, 0],
        [0.105, 0.04],
        [0.116, 0.145 * h],
        [0.058, 0.209 * h],
        [0.065, 0.222 * h],
        [0.043, 0.222 * h]
      ],
      c,
      'white',
      13
    );
    for (const offset of [0.08, 0.103])
      b.turn(
        0,
        1.09 + offset,
        z,
        [
          [0.115, 0],
          [0.115, 0.008]
        ],
        'd2aa72',
        'white',
        13,
        false
      );
    b.turn(
      0,
      1.086 + 0.224 * h,
      z,
      [
        [0.068, 0],
        [0.052, 0.026],
        [0.024, 0.031]
      ],
      id === 'honey' ? straw : c,
      'white',
      11
    );
  } else if (id === 'box' || id === 'table') {
    const chest = id === 'box';
    b.box(0, 1.173, z, 0.324, 0.149, 0.207, chest ? '323b39' : '752b20', 'timber');
    b.box(0, 1.253, z, 0.368, 0.021, 0.218, chest ? ink : 'a94c34');
    if (chest) {
      b.box(0, 1.198, z + 0.114, 0.033, 0.066, 0.017, 'c4964a');
      for (const d of two)
        for (let j = 0; j < 6; j++)
          b.bead(
            0.092 * d + 0.041 * cos(j * 1.047),
            1.175 + 0.035 * sin(j * 1.047),
            z + 0.11,
            0.021,
            0.017,
            0.006,
            j % 2 ? 'f3bda1' : '91c8b0',
            5
          );
    } else {
      b.box(0, 1.172, z + 0.104, 0.302, 0.087, 0.019, '46231f');
      for (let j = -2; j < 3; j++) b.bead(0.055 * j, 1.197, z + 0.112, 0.024, 0.025, 0.009, 'a85031', 5);
    }
  } else if (id === 'mask' || id === 'hahoe' || id === 'red') {
    const c = id === 'red' ? 'b83120' : id === 'mask' ? 'dcb377' : 'a6683f';
    b.bead(0, 1.202, z, 0.149, 0.147, 0.083, c, 10);
    for (const d of two) {
      b.bead(d * 0.057, 1.239, z + 0.079, 0.036, 0.012, 0.009, ink, 5);
      b.bead(d * 0.074, 1.202, z + 0.081, 0.021, 0.02, 0.009, 'cb4638', 5);
      b.stroke(
        [
          [d * 0.022, 1.257, z + 0.078],
          [d * 0.065, 1.285, z + 0.066],
          [d * 0.113, 1.264, z + 0.052]
        ],
        0.012,
        ink
      );
    }
    b.bead(0, 1.213, z + 0.091, 0.021, 0.033, 0.029, tint(c, 1.23), 6);
    b.stroke(
      [
        [-0.076, 1.18, z + 0.071],
        [0, 1.153, z + 0.08],
        [0.076, 1.18, z + 0.071]
      ],
      0.014,
      ink,
      0.006
    );
  } else if (id === 'pollock' || id === 'anchovy') {
    const n = id === 'anchovy' ? 9 : 2;
    for (let i = 0; i < n; i++) {
      const x = i % 2 ? -0.031 : 0.021,
        y = 1.127 + 0.044 * Math.floor(i / 3),
        w = id === 'anchovy' ? z + ((i % 3) - 1) * 0.071 : z + (i - 0.5) * 0.094,
        r = id === 'anchovy' ? 0.023 : 0.052;
      b.bead(x, y, w, 0.131, r, r, id === 'anchovy' ? '81979a' : 'c59257', 6);
      b.tri([x - 0.123, y, w], [x - 0.18, y + 0.042, w], [x - 0.18, y - 0.042, w], straw);
      b.bead(x + 0.092, y + 0.011, w + r * 0.68, 0.008, 0.008, 0.008, ink, 4);
    }
  } else if (id === 'bamboo' || id === 'fold') {
    for (const d of two) {
      const w = z + 0.05 * d;
      if (id === 'fold') {
        for (let j = 0; j < 4; j++)
          b.stick(
            [-0.154, 1.138, w],
            [0.16, 1.129 + j * 0.029, w + 0.02 * j],
            0.014,
            j % 2 ? paper : straw,
            0.019,
            5
          );
        b.stick([-0.17, 1.137, w], [0.166, 1.219, w + 0.061], 0.013, ink, 0.014, 5);
      } else {
        b.stick([-0.211, 1.166, w], [0.211, 1.166, w], 0.063, 'c0a963', 0.063, 9, 'weave');
        for (const x of [-0.17, 0, 0.17])
          b.stick([x, 1.166, w], [x + 0.016, 1.166, w], 0.068, '877131', 0.068, 9);
      }
    }
  } else if (id === 'round') {
    b.stick([0, 1.136, z], [0, 1.29, z], 0.011, straw);
    b.bead(0, 1.248, z, 0.14, 0.133, 0.023, paper, 12);
    for (const d of two)
      b.stroke(
        [
          [d * 0.094, 1.239, z + 0.02],
          [d * 0.033, 1.275, z + 0.022],
          [d * 0.063, 1.334, z + 0.018]
        ],
        0.008,
        leaf,
        0.002
      );
  } else if (id === 'stone' || id === 'slate') {
    b.box(0, 1.152, z, 0.281, 0.122, 0.206, id === 'stone' ? '404242' : '65716e', 'stone');
    b.box(0, 1.21, z, 0.224, 0.019, 0.152, '293230');
    b.bead(0, 1.222, z, 0.086, 0.008, 0.058, '819b98');
  } else if (id === 'ginseng') {
    for (let i = -1; i <= 1; i++) {
      const x = 0.108 * i,
        y = 1.182 + 0.019 * sin(i);
      b.bead(x, y, z, 0.041, 0.084, 0.036, 'dfc188', 6);
      for (const d of two) {
        b.stroke(
          [
            [x, y - 0.033, z],
            [x + 0.043 * d, y - 0.078, z + 0.044],
            [x + 0.02 * d, y - 0.107, z + 0.116]
          ],
          0.018,
          'dbbf86',
          0.005
        );
        b.tri([x, y + 0.056, z], [x + 0.06 * d, y + 0.109, z], [x + 0.034 * d, y + 0.065, z + 0.036], leaf);
      }
    }
  } else if (id === 'cap') {
    b.bead(0, 1.196, z, 0.156, 0.129, 0.112, '573928', 9);
    b.bead(0, 1.147, z, 0.17, 0.054, 0.127, 'dfc7a2', 10);
    for (const d of two) b.bead(d * 0.136, 1.174, z, 0.029, 0.086, 0.078, '785e41', 6);
  }
}
