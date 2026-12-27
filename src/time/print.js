import { coastline } from './shore.js';
import { realm, rivers } from './borders.js';
import { random } from '../art.js';
import { yearText } from './years.js';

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
const capitals = (y) =>
  y < 0
    ? []
    : y <= 554
      ? [
          [y < 427 ? 126.16 : 125.75, y < 427 ? 41.16 : 39.02],
          ...(y === 250
            ? []
            : [[129.22, 35.84], y === 372 ? [127.12, 37.53] : y === 476 ? [127.12, 36.46] : [126.92, 36.28]])
        ]
      : y <= 930
        ? [
            [129.22, 35.84],
            ...([830, 915].includes(y) ? [[129.18, 44.11]] : []),
            ...(y >= 915 ? [[127.15, 35.82], y === 915 ? [127.21, 38.27] : [126.55, 37.97]] : [])
          ]
        : y < 1392
          ? [y === 1251 ? [126.48, 37.74] : [126.55, 37.97]]
          : y >= 1910
            ? []
            : [[126.98, 37.57]];
let base;
// One cached relief block and one live overprint, at most, regardless of the number of turns.
function relief(size, xy, north) {
  const key = size + ':' + north;
  if (base?.key === key) return base;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { alpha: false, willReadFrequently: true }),
    rng = random(891);
  c.scale(size / 1600, size / 1600);
  c.fillStyle = '#d7e0d1';
  c.fillRect(0, 0, 1600, 1600);
  const line = (p, color, w = 1) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(p);
  };
  for (let i = 0; i < 4700; i++) {
    const x = rng() * 1600,
      y = rng() * 1600;
    const p = new Path2D();
    p.moveTo(x, y);
    p.quadraticCurveTo(x + 9, y - 4, x + 18, y);
    p.quadraticCurveTo(x + 25, y - 3, x + 37, y + 1);
    line(p, rng() < 0.5 ? '#33646632' : '#fff9d2a0', 0.5 + rng());
  }
  const land = new Path2D();
  for (const island of coastline) {
    island.forEach(([x, y], i) => land[i ? 'lineTo' : 'moveTo'](...xy(x, y)));
    land.closePath();
  }
  for (const [x, y] of [
    [130.9, 37.51],
    [131.87, 37.24],
    [126.55, 33.35]
  ]) {
    const [a, b] = xy(x, y);
    land.moveTo(a + 3, b);
    land.arc(a, b, 3, 0, Math.PI * 2);
  }
  line(land, '#5b999333', 21);
  line(land, '#e7ecd7', 12);
  line(land, blue, 5);
  c.fillStyle = '#f5e6c7';
  c.fill(land);
  c.save();
  c.clip(land);
  for (const ridge of ridges)
    for (let i = 1; i < ridge.length; i++) {
      const [x, z] = xy(...ridge[i - 1]),
        [u, v] = xy(...ridge[i]),
        n = Math.ceil(Math.hypot(u - x, v - z) / 7);
      for (let j = 0; j < n; j++)
        for (const offset of [-1, 1, 0]) {
          const a = x + ((u - x) * j) / n + (rng() - 0.5) * 62 * offset,
            b = z + ((v - z) * j) / n;
          const w = (0.36 + rng() * 0.8) * (offset ? 13 : 23),
            h = w * (0.62 + rng() * 0.78);
          const p = new Path2D();
          p.moveTo(a - w, b + 2);
          p.bezierCurveTo(a - w * 0.45, b - h * 0.42, a - w * 0.26, b - h, a, b - h);
          p.bezierCurveTo(a + w * 0.37, b - h * 0.8, a + w * 0.62, b - h * 0.14, a + w, b);
          c.fillStyle = offset ? '#90835423' : '#74745342';
          c.fill(p);
          line(p, offset ? '#74654882' : '#454834b0', 1.48);
          for (let t = 0; t < 5; t++) {
            const q = new Path2D(),
              f = t * 0.125;
            q.moveTo(a + w * f, b - h + h * f);
            q.lineTo(a - 2 + w * 0.84 * f, b - 0.31 * h);
            q.lineTo(a - 1 + w * f, b);
            line(q, '#6056377a', 1);
          }
        }
    }
  for (const river of rivers) {
    const p = new Path2D();
    river.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](...xy(x, y)));
    line(p, '#557671', 5.9);
    line(p, '#c2d9c8', 3.56);
  }
  c.restore();
  for (let i = 0; i < 14000; i++) {
    c.fillStyle = rng() < 0.56 ? '#8f65391f' : '#fffadd69';
    c.fillRect(rng() * 1600, rng() * 1600, 0.55 + rng() * 3, 1.42);
  }
  return (base = { canvas, key, land });
}

export function periodPrint(e, stops, event = null, compare = null) {
  const y = e.year,
    north = y <= 250 || (y >= 830 && y <= 930) || event?.lat > 43 || compare?.year <= 250;
  const size = matchMedia('(pointer:coarse)').matches ? 1536 : 2048;
  const unit = north ? 115 : 138,
    mid = north ? 39.59 : 38.35;
  const xy = (x, z) => [800 + (x - 127) * unit * 0.79, 800 + (mid - z) * unit];
  const pt = ({ lon, lat }) => xy(lon, lat).map((v) => (v * size) / 1600);
  const surface = relief(size, xy, north),
    canvas = (surface.overprint ??= document.createElement('canvas'));
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  c.drawImage(surface.canvas, 0, 0);
  c.scale(size / 1600, size / 1600);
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
  const { names: zones, fronts, wash, paths } = realm(y);
  c.save();
  c.clip(surface.land);
  for (const [x, z, w, h, col] of wash) {
    c.save();
    c.translate(...xy(x, z));
    c.scale(w * 0.79 * unit, h * unit);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, colors[col] + '76');
    g.addColorStop(0.66, colors[col] + '3d');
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
  if (compare) for (const [path] of realm(compare.year).fronts) line(path, '#643496bb', 6, [3, 12]);
  for (const [path, soft] of fronts) {
    line(path, '#af482724', 20);
    line(path, '#fffae59c', 7);
    line(path, red, soft ? 4 : 3.8, soft ? [12, 8] : []);
  }
  c.restore();
  for (const path of paths) {
    line(path, y >= 1900 ? ink : blue, y >= 1900 ? 4 : 3, y >= 1900 ? [] : [3, 9], y < 1900);
    if (y >= 1900) line(path, ink, 12, [1, 10]);
  }
  for (const [t, x, z] of names) label(t, ...xy(x, z), 20, '#475845');
  for (const [t, x, z, col] of zones) label(t, ...xy(x, z), t.length > 6 ? 47 : 62, colors[col], 'Dokdo');
  if (y >= 1887) {
    for (const p of [
      [126.61, 37.47],
      [129.05, 35.1],
      [127.44, 39.16]
    ]) {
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
  for (const loc of capitals(y)) {
    const [x, z] = xy(...loc);
    c.strokeStyle = red;
    c.lineWidth = 4;
    c.strokeRect(x - 11, z - 11, 22, 22);
    c.strokeRect(x - 6, z - 6, 12, 12);
  }
  for (const [t, x, z] of [
    ['동해', 131.28, 38.13],
    ['서해', 123.6, 36.71],
    ['남해', 128.15, 33.95]
  ]) {
    for (const [i, char] of [...t].entries()) label(char, ...xy(x, z - i * 0.39), 39, blue, 'Dokdo');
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
    const dx = x > 800 ? -1 : 1,
      l = Math.min(1410, Math.max(190, z - 127));
    const u = x + dx * 172;
    c.beginPath();
    c.moveTo(x, z - 47);
    c.lineTo(u, l);
    c.stroke();
    label(event.when, u, l, 33, red, 'Batang', dx > 0 ? 'left' : 'right');
  }
  c.strokeStyle = '#7a522b9f';
  c.lineWidth = 3;
  c.strokeRect(18, 18, 1564, 1564);
  c.strokeRect(26, 26, 1548, 1548);
  c.fillStyle = '#fbefd9ee';
  c.fillRect(49, 50, 387, 152);
  c.strokeStyle = '#684c36';
  c.strokeRect(49, 50, 387, 152);
  label(yearText(y), 242, 106, y < 0 ? 50 : 59, ink, 'Dokdo');
  label('시공유람  ·  역사 안내도', 242, 169, 25, red);
  label('北', 1509, 132, 48, ink, 'Hanja');
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(1509, 45);
  c.lineTo(1495, 95);
  c.lineTo(1509, 89);
  c.fill();
  c.fillStyle = '#fff4daee';
  c.fillRect(54, 1418, 477, 124);
  label('□ 도읍   ┄ 추정 경계   ─ 경계', 75, 1456, 29, red, 'Batang', 'left');
  label(
    compare ? '··· ' + yearText(compare.year) + ' 비교선' : '담채  영향권     점선  이동로',
    75,
    1505,
    29,
    compare ? '#643496' : blue,
    'Batang',
    'left'
  );
  const mini = document.createElement('canvas');
  mini.width = mini.height = 140;
  mini.getContext('2d', { willReadFrequently: true }).drawImage(canvas, 0, 0, 140, 140);
  return {
    timeline: true,
    size,
    canvas,
    preview: mini.toDataURL(),
    points: stops.map(pt),
    position: event
      ? pt(event)
      : pt(y >= 372 && y <= 676 ? { lon: 127.35, lat: 37.94 } : { lon: 127.16, lat: mid }),
    yaw: 0,
    magnify: event ? 2.1 : y >= 372 && y <= 676 ? 1.57 : 1.04
  };
}
