import { coastline } from './shore.js';
import { realm, rivers } from './borders.js';
import { random } from '../art.js';

const ridges = [
  [
    [128.12, 42.12],
    [128.24, 41.45],
    [128.39, 40.74],
    [127.62, 40.35],
    [127.17, 39.93],
    [127.38, 39.35],
    [127.46, 38.72],
    [128.14, 38.34],
    [128.47, 38.13],
    [128.65, 37.64],
    [128.97, 37.16],
    [129.11, 36.52],
    [129.15, 35.92],
    [129.06, 35.41]
  ],
  [
    [128.97, 37.18],
    [128.48, 36.92],
    [128.05, 36.77],
    [127.85, 36.48],
    [127.79, 36.04],
    [127.69, 35.5],
    [127.53, 35.31],
    [127.38, 35.09]
  ],
  [
    [127.34, 38.48],
    [127.24, 38.14],
    [127.05, 37.8],
    [126.92, 37.61]
  ],
  [
    [127.12, 39.91],
    [126.35, 40.34],
    [125.85, 40.51],
    [125.54, 40.09],
    [124.98, 39.96]
  ],
  [
    [127.32, 39.36],
    [126.68, 38.98],
    [126.33, 38.56],
    [125.58, 38.37]
  ],
  [
    [127.68, 35.65],
    [127.19, 35.37],
    [126.96, 35.15],
    [126.88, 34.69]
  ],
  [
    [127.63, 36.36],
    [127.01, 36.74],
    [126.58, 36.67]
  ],
  [
    [127.91, 42.27],
    [126.27, 42.93],
    [125.67, 42.56],
    [124.58, 41.47],
    [123.52, 40.11],
    [122.64, 39.8]
  ],
  [
    [128.46, 41.65],
    [129.13, 41.7],
    [129.39, 41.99],
    [130.03, 42.21]
  ],
  [
    [128.41, 42.31],
    [128.04, 43.38],
    [128.13, 44.11],
    [127.72, 45.01],
    [127.29, 45.57]
  ],
  [
    [130.03, 43.03],
    [130.36, 43.52],
    [130.16, 44.31],
    [129.71, 45.14],
    [129.2, 45.48]
  ]
];
const routes = {
  7: [
    [123.3, 41.2],
    [126.16, 41.16]
  ],
  9: [
    [123.8, 41.9],
    [126.14, 41.16]
  ],
  10: [
    [127.12, 37.53],
    [125.75, 39.02]
  ],
  11: [
    [126.16, 41.16],
    [127.11, 37.62],
    [129.23, 35.84]
  ],
  13: [
    [126.16, 41.16],
    [125.75, 39.02]
  ],
  14: [
    [125.75, 39.02],
    [127.12, 37.53],
    [127.11, 36.46]
  ],
  16: [
    [127.1, 36.46],
    [126.92, 36.28]
  ],
  17: [
    [126.92, 36.28],
    [127.12, 37.53]
  ],
  18: [
    [127.9, 37],
    [127.12, 37.53]
  ],
  20: [
    [122, 41],
    [124.39, 40.1],
    [125.77, 39.01]
  ],
  21: [
    [124.94, 36.01],
    [126.72, 36.02],
    [126.92, 36.28]
  ],
  22: [
    [123.13, 39.93],
    [125.75, 39.02]
  ],
  24: [
    [129.17, 44.13],
    [130.31, 42.83]
  ],
  26: [
    [127.21, 38.27],
    [126.55, 37.97]
  ],
  27: [
    [126.55, 37.97],
    [128.74, 36.55]
  ],
  29: [
    [124.39, 40.11],
    [125.75, 39.02],
    [126.55, 37.97]
  ],
  32: [
    [126.55, 37.97],
    [126.48, 37.74]
  ],
  34: [
    [126.48, 37.74],
    [126.26, 34.48],
    [126.5, 33.43]
  ],
  37: [
    [124.45, 40.08],
    [126.55, 37.97]
  ],
  38: [
    [126.55, 37.97],
    [126.98, 37.57]
  ],
  41: [
    [129.06, 35.12],
    [128.16, 36.48],
    [127.91, 37],
    [126.98, 37.57],
    [125.75, 39.02]
  ],
  42: [
    [128.72, 35.1],
    [127.38, 35.41]
  ],
  43: [
    [124.41, 40.1],
    [125.78, 39.07],
    [127.17, 37.47]
  ],
  45: [
    [127, 37.21],
    [127.01, 37.28]
  ],
  51: [
    [126.62, 37.48],
    [126.96, 37.55]
  ],
  54: [
    [126.98, 37.57],
    [126.98, 36.86]
  ],
  59: [
    [126.92, 36.28],
    [129.06, 35.12],
    [130.36, 33.79]
  ]
};
const ink = '#403a2f',
  red = '#a53522',
  blue = '#38626b',
  colors = [ink, '#286664', '#9b4530', '#93611c', '#5a4c77'];
const names = [
  ['백두산', 128.02, 42.26],
  ['금강산', 128.17, 38.57],
  ['지리산', 127.48, 35.44],
  ['한라산', 126.51, 33.36],
  ['울릉도', 130.9, 37.52],
  ['독도', 131.88, 37.25],
  ['압록강', 125.53, 40.86],
  ['두만강', 129.36, 42.8],
  ['대동강', 126.19, 39.43],
  ['한강', 127.67, 37.54],
  ['낙동강', 128.33, 36.11],
  ['금강', 127.13, 36.62],
  ['송화강', 126.37, 44.72]
];
export function capitals(y) {
  const list = [];
  if (y >= 3 && y < 668) list.push(y < 427 ? [126.16, 41.16] : [125.75, 39.02]);
  if (y >= 314 && y < 660) list.push(y < 475 ? [127.12, 37.53] : y < 538 ? [127.12, 36.46] : [126.92, 36.28]);
  if (y >= 314 && y < 935) list.push([129.22, 35.84]);
  if ((y >= 756 && y < 785) || (y >= 794 && y < 926)) list.push([129.18, 44.11]);
  if (y >= 900 && y < 936) list.push([127.15, 35.82]);
  if (y >= 901 && y < 1910) {
    if (y >= 905 && y < 919) list.push([127.21, 38.27]);
    else if (y >= 1232 && y < 1270) list.push([126.48, 37.74]);
    else if (y < 1394 || (y >= 1399 && y < 1405)) list.push([126.55, 37.97]);
    else list.push([126.98, 37.57]);
  }
  return list;
}

// Extra water outside the core block for wide phones and portrait scrolls.
const extent = 2360,
  margin = (extent - 1600) / 2;
const unit = 105,
  xy = (x, z) => [800 + (x - 127.3) * unit * 0.79, 800 + (39 - z) * unit];
const spurs = [
  [
    [124.98, 39.96],
    [125.16, 39.34],
    [125.92, 39.4]
  ],
  [
    [125.61, 38.3],
    [125.25, 38.05],
    [125.43, 37.94]
  ],
  [
    [127.28, 39.7],
    [126.96, 39.4],
    [126.46, 39.66],
    [126.2, 40.13]
  ],
  [
    [126.86, 41.53],
    [127.05, 40.76],
    [126.26, 40.23]
  ],
  [
    [128.06, 40.59],
    [128.76, 41.24],
    [129.36, 41.2]
  ],
  [
    [129.37, 41.58],
    [129.14, 40.95],
    [128.7, 40.71]
  ],
  [
    [127.62, 38.81],
    [127.01, 38.41],
    [126.58, 38.21]
  ],
  [
    [128.38, 37.94],
    [128.1, 37.89],
    [127.72, 37.64],
    [127.57, 37.59]
  ],
  [
    [128.87, 37.33],
    [128.33, 37.44],
    [127.99, 37.32]
  ],
  [
    [128.1, 36.83],
    [128.71, 36.68],
    [129.13, 36.71]
  ],
  [
    [128.97, 35.92],
    [128.73, 35.94],
    [128.54, 36.14]
  ],
  [
    [127.04, 36.76],
    [126.63, 36.36],
    [126.77, 36.05]
  ],
  [
    [127.76, 36.16],
    [127.44, 35.89],
    [127.29, 35.82]
  ],
  [
    [127.91, 37.02],
    [127.4, 37.16],
    [127.01, 37.23],
    [126.91, 37.46]
  ],
  [
    [126.95, 35.46],
    [126.64, 35.54],
    [126.53, 35.3]
  ],
  [
    [128.02, 35.75],
    [128.32, 35.72],
    [128.59, 35.52]
  ],
  [
    [127.58, 35.36],
    [127.83, 35.05],
    [128.31, 35.11]
  ],
  [
    [123.01, 39.52],
    [123.93, 40.53],
    [124.3, 40.9],
    [124.08, 41.41],
    [125.2, 42.24]
  ],
  [
    [125.95, 42.73],
    [125.75, 43.35],
    [126.14, 43.54]
  ],
  [
    [128.94, 42.77],
    [129.51, 43.17],
    [129.17, 44.2]
  ],
  [
    [131.05, 44.63],
    [130.92, 44.13],
    [131.76, 43.16]
  ],
  [
    [132.5, 45.16],
    [132.7, 44.32],
    [133.61, 43.22]
  ],
  [
    [129.99, 33.96],
    [130.76, 33.36],
    [131.03, 32.4]
  ],
  [
    [130.76, 33.32],
    [132.18, 33.05],
    [132.81, 33.52]
  ],
  [
    [131.1, 34.04],
    [131.64, 34.37],
    [132.63, 34.65],
    [133.46, 35.11],
    [134.43, 35.33]
  ],
  [
    [119.91, 36.42],
    [120.62, 36.88],
    [121.5, 37.13],
    [122.26, 37.27]
  ]
];

// A wash with fine contour strokes underneath the engraved relief. All land
// features use the same projection, including the northern half of the chart.
function relief(size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { alpha: false });
  const rng = random(891);
  c.scale(size / extent, size / extent);
  c.translate(margin, margin);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const line = (p, color, w = 1) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(p);
  };
  function wash(x, z, w, h, color) {
    c.save();
    c.translate(x, z);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  c.fillStyle = '#d6dfc9';
  c.fillRect(-margin, -margin, extent, extent);
  for (let i = 0; i < 175; i++)
    wash(
      rng() * extent - margin,
      rng() * extent - margin,
      80 + rng() * 260,
      50 + rng() * 150,
      i % 2 ? '#447c7e46' : '#ffefcb78'
    );
  // Unbroken wave bands and a few white crests, in the style of a wood cut.
  for (let j = 0; j < 826; j++) {
    const x = rng() * extent - margin,
      y = rng() * extent - margin;
    for (let k = 0; k < 5; k++) {
      const p = new Path2D();
      const z = y + k * 3.8,
        a = x + k * 2.8;
      p.moveTo(a, z);
      for (let t = 0; t < 4; t++)
        p.bezierCurveTo(a + 5 + t * 24, z - 1, a + 13 + t * 24, z - 6 + rng() * 2, a + 24 + t * 24, z);
      line(p, k === 0 ? '#fff7d9d4' : '#3f76765c', k === 0 ? 1.7 : 0.78);
    }
  }
  const land = new Path2D();
  for (const island of coastline) {
    island.forEach(([x, y], i) => land[i ? 'lineTo' : 'moveTo'](...xy(x, y)));
    // Close the cropped mainland outside the projection, not through
    // eastern China where a diagonal seam would be mistaken for a coast.
    if (island === coastline[0]) land.lineTo(...xy(111, 22));
    land.closePath();
  }
  for (const loc of [
    [130.9, 37.51],
    [131.87, 37.24]
  ]) {
    const [a, b] = xy(...loc);
    land.moveTo(a + 3, b);
    land.arc(a, b, 3, 0, Math.PI * 2);
  }
  for (const [w, col] of [
    [26, '#4d838448'],
    [21, '#e2e6c9'],
    [18, '#8fada0'],
    [14, '#a0c3b7'],
    [10, '#fff5d5'],
    [5, '#32545a']
  ])
    line(land, col, w);
  c.fillStyle = '#f5e5bd';
  c.fill(land);
  c.save();
  c.clip(land);
  for (let i = 0; i < 475; i++)
    wash(
      rng() * extent - margin,
      rng() * extent - margin,
      40 + rng() * 120,
      95,
      i % 2 ? '#ad84484c' : '#fff6d7a4'
    );
  line(land, '#a57e454a', 12);
  line(land, '#453924', 2.7);
  // Mountains face the same light. Draw in depth order, then add individual
  // strokes to the shaded side, so a close view still has visible brushwork.
  const peaks = [];
  for (const ridge of [...ridges, ...spurs]) {
    const side = spurs.includes(ridge);
    const p = new Path2D();
    ridge.forEach(([lon, lat], i) => p[i ? 'lineTo' : 'moveTo'](...xy(lon, lat)));
    line(p, '#73784725', side ? 19 : 37);
    for (let i = 1; i < ridge.length; i++) {
      const [a, b] = xy(...ridge[i - 1]),
        [u, v] = xy(...ridge[i]);
      const n = Math.ceil(Math.hypot(u - a, v - b) / (side ? 10 : 8));
      for (let j = 0; j < n; j++) {
        const x = a + ((u - a) * j) / n,
          y = b + ((v - b) * j) / n;
        peaks.push([x + rng() * 6 - 3, y, (side ? 9 : 16) * (0.5 + rng() * 0.9), side]);
        if (!side) peaks.push([x + rng() * 44 - 22, y + rng() * 19 - 8, 5 + rng() * 8, true]);
      }
    }
  }
  peaks.push([...xy(126.53, 33.36), 12, false], [...xy(128.06, 41.95), 26, false]);
  for (const [x, y, w, small] of peaks.sort((a, b) => a[1] - b[1])) {
    const h = w * (0.74 + rng() * 0.94),
      a = x - w,
      b = x + w,
      top = x + (rng() - 0.5) * w * 0.48;
    const p = new Path2D();
    p.moveTo(a, y);
    p.bezierCurveTo(a + w * 0.65, y - h * 0.36, top - w * 0.35, y - h * 0.97, top, y - h);
    p.bezierCurveTo(top + w * 0.22, y - h * 1.03, b - w * 0.4, y - h * 0.19, b, y - 1);
    c.fillStyle = small ? '#b3ac7aa3' : '#bdba86eb';
    c.fill(p);
    line(p, small ? '#4d553abc' : '#323f36ed', small ? 1.17 : 1.78);
    const q = new Path2D();
    q.moveTo(a + 1, y - 1);
    q.lineTo(top, y - h + 1);
    q.lineTo(x + w * 0.23, y - h * 0.35);
    q.lineTo(x, y - h * 0.2);
    c.fillStyle = '#fff4cda3';
    c.fill(q);
    for (let i = 0; i < 6; i++) {
      const f = i / 8,
        path = new Path2D();
      path.moveTo(top + w * f * 0.87, y - h * (1 - f * 0.97) + 1);
      path.quadraticCurveTo(x + w * (f - 0.14), y - h * 0.47, x + w * f, y - rng() * h * 0.23);
      line(path, i % 2 ? '#474232ae' : '#38493ec7', rng() * 1.2 + 0.55);
    }
    if (!small) {
      c.fillStyle = '#253d32a0';
      for (let n = 0; n < 7; n++) c.fillRect(a + rng() * w * 1.93, y - rng() * 3, 1 + rng() * 2, 1.6);
    }
  }
  for (const river of rivers) {
    const p = new Path2D();
    river.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](...xy(x, y)));
    line(p, '#f8eed5', 7);
    line(p, '#396875', 5);
    line(p, '#b2d3c3', 2.6);
  }
  c.restore();
  // Small merchant sailboats, drawn once on the sea plate.
  for (const [lon, lat, s] of [
    [123.76, 37.48, 1],
    [123.29, 37.2, 0.62],
    [125.49, 35.26, 0.74],
    [130.28, 38.51, 0.83],
    [130.84, 38.32, 0.52],
    [130.45, 35.74, 1.1],
    [128.01, 33.78, 0.62]
  ]) {
    c.save();
    c.translate(...xy(lon, lat));
    c.scale(s, s);
    const hull = new Path2D('M-22 -4 Q0 2 22 -5 L15 4 Q-6 8 -17 3Z');
    c.fillStyle = '#85512d';
    c.fill(hull);
    line(hull, '#413321', 1.4);
    for (const [a, h] of [
      [-10, 23],
      [4, 34]
    ]) {
      const sail = new Path2D();
      sail.moveTo(a, -h);
      sail.quadraticCurveTo(a - 11, -h * 0.6, a - 9, -7);
      sail.lineTo(a + 4, -8);
      sail.lineTo(a + 2, -h);
      sail.closePath();
      c.fillStyle = '#fdf1c9';
      c.fill(sail);
      line(sail, '#6c522d', 1.1);
      const mast = new Path2D();
      mast.moveTo(a, -h - 3);
      mast.lineTo(a, 0);
      for (let i = 0; i < 4; i++) {
        mast.moveTo(a - 9 + i, -10 - i * 4);
        mast.lineTo(a + 3, -11 - i * 4);
      }
      line(mast, ink, 0.88);
    }
    line(new Path2D('M-32 8 Q-10 12 28 7 M-11 13 L14 12'), '#507d72', 1.4);
    c.restore();
  }
  c.fillStyle = '#8e603123';
  for (let i = 0; i < 41200; i++)
    c.fillRect(rng() * extent - margin, rng() * extent - margin, 0.55 + rng() * 3, 1.42);
  return { canvas, land, size };
}

const hills = [
  ['묘향산', 126.28, 40.01],
  ['구월산', 125.3, 38.53],
  ['설악산', 128.57, 38.12],
  ['북한산', 126.89, 37.82],
  ['태백산', 129.01, 37.13],
  ['소백산', 128.34, 36.88],
  ['속리산', 127.82, 36.49],
  ['계룡산', 127.17, 36.32],
  ['무등산', 126.94, 35.18],
  ['팔공산', 128.67, 36.04],
  ['개마고원', 127.66, 40.87],
  ['장백산맥', 127.83, 43.47],
  ['청천강', 125.33, 39.62],
  ['임진강', 126.99, 38.12],
  ['섬진강', 127.51, 35.16],
  ['영산강', 126.66, 34.94],
  ['북한강', 127.78, 38.16],
  ['요하', 122.99, 42.38],
  ['진도', 126.18, 34.48],
  ['거제도', 128.65, 34.78],
  ['대마도', 129.35, 34.41],
  ['제주도', 126.55, 33.1],
  ['강화도', 126.31, 37.71],
  ['백령도', 124.64, 37.99]
];
// Text is typeset after scaling. At reading distance the small inland places
// appear as ink circles, visually distinct from the clickable paper slips.
const closeUp = [
  ['관악산', 126.96, 37.44],
  ['치악산', 128.06, 37.36],
  ['오대산', 128.54, 37.8],
  ['가야산', 128.12, 35.82],
  ['추자도', 126.31, 33.95],
  ['가거도', 125.12, 34.07],
  ['흑산도', 125.44, 34.68],
  ['압해도', 126.31, 34.85],
  ['덕유산', 127.75, 35.86],
  ['월악산', 128.11, 36.89],
  ['주왕산', 129.17, 36.39],
  ['주흘산', 128.08, 36.79],
  ['내장산', 126.89, 35.48],
  ['팔당', 127.28, 37.54],
  ['재령강', 125.76, 38.42],
  ['예성강', 126.49, 38.13],
  ['남한강', 127.72, 37.22],
  ['금호강', 128.59, 35.91],
  ['남강', 128.08, 35.18],
  ['동진강', 126.82, 35.71],
  ['만경강', 126.92, 35.91],
  ['두륜산', 126.62, 34.48],
  ['비슬산', 128.52, 35.72],
  ['유달산', 126.37, 34.79],
  ['남산', 126.99, 37.55],
  ['삼각산', 126.99, 37.69],
  ['교동도', 126.25, 37.78],
  ['운악산', 127.32, 37.88],
  ['송악산', 126.56, 38.01]
];
function hamlets(y) {
  if (y < 314) return [];
  if (y < 936)
    return [
      [y < 475 ? '한성' : '옛 한성', 127.12, 37.53],
      ['평양', 125.75, 39.02],
      ['국내성', 126.16, 41.16],
      ['월성', 129.22, 35.84],
      ['웅진', 127.12, 36.46],
      ['사비', 126.92, 36.28],
      ['계림', 129.25, 35.81],
      [y < 532 ? '금관가야' : y < 757 ? '금관' : '김해', 128.89, 35.23],
      ...(y >= 757 ? [[y < 930 ? '고창' : '안동', 128.73, 36.57]] : []),
      ...(y >= 757
        ? [
            ['완산주', 127.15, 35.82],
            ['송악', 126.55, 37.97],
            ['명주', 128.88, 37.75]
          ]
        : [])
    ];
  return [
    [y < 1392 ? '개경' : '개성', 126.55, 37.97],
    [y < 1392 ? '서경' : '평양', 125.75, 39.02],
    [y >= 1910 ? '경성' : y >= 1897 ? '한성' : '한양', 126.98, 37.57],
    ['의주', 124.53, 40.2],
    ['청주', 127.48, 36.65],
    ['전주', 127.15, 35.82],
    ['공주', 127.12, 36.46],
    ['안동', 128.73, 36.57],
    ['경주', 129.22, 35.84],
    ['나주', 126.72, 35.02],
    ['진주', 128.08, 35.19],
    ['상주', 128.15, 36.41],
    ['충주', 127.92, 37.01],
    ['원주', 127.95, 37.34],
    ['동래', 129.09, 35.2],
    ['광주', 126.92, 35.15],
    ['남원', 127.38, 35.41],
    ['황주', 125.78, 38.67],
    ['해주', 125.72, 38.04],
    ['강화', 126.48, 37.74],
    ...(y >= 1392
      ? [
          ['강릉', 128.88, 37.75],
          ['함흥', 127.54, 39.91],
          ['한산도', 128.48, 34.78],
          ['수원', 127.01, y < 1789 ? 37.21 : 37.28],
          ['춘천', 127.73, 37.88],
          ['대구', 128.6, 35.87],
          ['철원', 127.21, 38.27],
          ['순천', 127.48, 34.95],
          ['밀양', 128.75, 35.49],
          ['봉산', 125.79, 38.49]
        ]
      : [])
  ];
}

const ports = (y) =>
  [
    [129.05, 35.1, 1876],
    [127.44, 39.16, 1880],
    [126.61, 37.47, 1883]
  ].filter((p) => p[2] <= y);

// One high-resolution landscape, and a transparent plate for ink that changes
// at historical cuts. No redraw or image encode between identical editions.
export function printer() {
  const size = navigator.deviceMemory <= 2 ? 1664 : matchMedia('(pointer:coarse)').matches ? 2176 : 2944;
  const surface = relief(size);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  const pt = ({ lon, lat }) => xy(lon, lat).map((v) => ((v + margin) * size) / extent);
  const toPixel = (v) => (v * size) / extent;
  let previous;
  const type = (lines, kind) => lines.map(([name, lon, lat]) => ({ name, point: pt({ lon, lat }), kind }));
  const terrainNames = type(names, 0).concat(type(hills, 1), type(closeUp, 2));
  function periodPrint(y, stops, event = null, compare = null) {
    const layer = realm(y);
    const seats = capitals(y);
    const open = ports(y);
    const key = JSON.stringify([layer, open, event?.id, compare, y >= 1899]);
    const repaint = key !== previous;
    previous = key;
    const chart = {
      size,
      canvas,
      terrain: surface.canvas,
      repaint,
      points: stops.map(pt),
      toponyms: terrainNames,
      villages: type(hamlets(y), 3),
      seats: seats.map(([lon, lat]) => pt({ lon, lat })),
      regions: layer.names.map(([name, lon, lat, col]) => ({ name, col, point: pt({ lon, lat }) })),
      focus: event && pt(event),
      unit: toPixel(unit),
      center: pt({ lon: 127.35, lat: 38.26 })
    };
    if (!repaint) return chart;
    c.setTransform(size / extent, 0, 0, size / extent, 0, 0);
    c.translate(margin, margin);
    c.clearRect(-margin, -margin, extent, extent);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    function label(t, a, b, n, col = ink, f = 'Batang', align = 'center') {
      c.save();
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.font = n + 'px "' + f + '",Batang,serif';
      c.strokeStyle = '#f8edd4e3';
      c.lineWidth = n * 0.18;
      c.strokeText(t, a, b);
      c.fillStyle = col;
      c.fillText(t, a, b);
      c.restore();
    }
    function line(route, col, w, dash = [], arrow = false) {
      const coords = route.map((pair) => xy(...pair));
      c.beginPath();
      coords.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.strokeStyle = col;
      c.lineWidth = w;
      c.setLineDash(dash);
      c.stroke();
      c.setLineDash([]);
      if (arrow) {
        const [a, b] = coords.at(-1),
          [x, z] = coords.at(-2);
        c.save();
        c.translate(a, b);
        c.rotate(Math.atan2(b - z, a - x));
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(10, 0);
        c.lineTo(-21, -13);
        c.lineTo(-17, 0);
        c.lineTo(-21, 13);
        c.fill();
        c.restore();
      }
    }
    const { fronts, wash, paths } = layer;
    c.save();
    c.clip(surface.land);
    for (const [x, z, w, h, col] of wash) {
      c.save();
      c.translate(...xy(x, z));
      c.scale(w * 0.79 * unit, h * unit);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, colors[col] + '87');
      g.addColorStop(0.66, colors[col] + '4a');
      g.addColorStop(1, colors[col] + '00');
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.beginPath();
      c.arc(0, 0, 0.83, 0, Math.PI * 2);
      c.clip();
      c.rotate(col * 0.71);
      c.fillStyle = colors[col] + '32';
      for (let i = -12; i <= 12; i++) c.fillRect(i / 14, -1, 0.007, 2);
      c.restore();
    }
    if (compare) for (const [path] of realm(compare).fronts) line(path, '#643496bb', 6, [3, 12]);
    for (const [path, soft] of fronts) {
      line(path, '#af482724', 20);
      line(path, '#fffae59c', 7);
      line(path, red, soft ? 3.68 : 3.38, soft ? [9, 6] : []);
    }
    c.restore();
    for (const path of paths) {
      line(path, y >= 1899 ? ink : blue, y >= 1899 ? 4 : 3, y >= 1899 ? [] : [3, 9], y < 1899);
      if (y >= 1899) line(path, ink, 12, [1, 10]);
    }

    if (open.length) {
      for (const p of open) {
        const [x, z] = xy(...p);
        c.strokeStyle = blue;
        c.lineWidth = 4;
        c.beginPath();
        c.arc(x, z, 15, 0, Math.PI * 2);
        c.stroke();
        line(
          [
            [p[0] - 0.08, p[1]],
            [p[0] + 0.08, p[1]]
          ],
          blue,
          4
        );
      }
    }
    for (const [t, x, z] of [
      ['동해', 130.85, 37.18],
      ['서해', 124.51, 36.67],
      ['남해', 127.65, 34.05]
    ]) {
      for (const [i, char] of [...t].entries()) label(char, ...xy(x, z - i * 0.42), 45, blue, 'Dokdo');
    }
    if (event) {
      if (routes[event.id]) line(routes[event.id], red, 7, [14, 9], true);
      const [x, z] = xy(event.lon, event.lat);
      c.strokeStyle = red;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, z, 47, 0, 2 * Math.PI);
      c.stroke();
      c.fillStyle = red + '24';
      c.fill();
    }

    return chart;
  }
  return periodPrint;
}
