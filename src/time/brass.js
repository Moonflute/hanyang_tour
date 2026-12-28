// The brass is drawn once at opening. Only the transparent wheels turn, by
// compositor transforms. The small annulus of dated marks has its own layer.
import { random } from '../art.js';
import { recordYears, tooth } from './calendar.js';

import { fields } from '../history/catalog.js';
const special = new Set(fields.map((a) => a.year)),
  dates = new Set([...recordYears.keys(), ...special]);
const tau = Math.PI * 2,
  patina = '#312018',
  dark = '#251712',
  highlight = '#ffecae';
const brass = ['#673c19', '#cf9747', '#ffe6a0', '#97642a', '#dca355', '#754723', '#edc175', '#573116'];
const steel = ['#281d16', '#6d5137', '#352218', '#81572b', '#331b10'];
const gold = ['#6b401d', '#fff1af', '#edba66', '#875322', '#ffd479', '#976128', '#492b17'];
function material(c, r, tones, angle = -0.98) {
  const x = Math.sin(angle) * r,
    y = Math.cos(angle) * r;
  const g = c.createLinearGradient(x, y, -x, -y);
  tones.forEach((col, i) => g.addColorStop(i / (tones.length - 1), col));
  return g;
}
function paint(c, path, fill, stroke, lw = 1) {
  if (fill) {
    c.fillStyle = fill;
    c.fill(path, 'evenodd');
  }
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = stroke;
    c.stroke(path);
  }
}
function ring(c, r, fill, stroke, w) {
  const p = new Path2D();
  p.arc(0, 0, r, 0, tau);
  paint(c, p, fill, stroke, w);
}
function point(r, a) {
  return [Math.sin(a) * r, -Math.cos(a) * r];
}
function around(c, n, r, draw) {
  for (let i = 0; i < n; i++) {
    c.save();
    c.rotate((i * tau) / n);
    c.translate(0, -r);
    draw(i);
    c.restore();
  }
}
function relief(c, path, r, colors = brass) {
  c.save();
  c.translate(0, 2.2);
  paint(c, path, dark, '#190f09', 1.8);
  c.translate(0, -1.4);
  paint(c, path, material(c, r, steel), patina, 1.4);
  c.translate(0, -0.8);
  paint(c, path, material(c, r, colors), material(c, r, gold, 2.22), 1.15);
  c.restore();
}
function rivet(c, r, slot = false) {
  ring(c, r + 1, '#311d0d', '#f8d687', 0.6);
  ring(c, r, material(c, r, gold), patina, 0.7);
  if (slot) {
    c.save();
    c.rotate(-0.74);
    c.fillStyle = patina;
    c.fillRect(-0.82 * r, -0.58, 1.64 * r, 1.16);
    c.restore();
  }
}
function scratches(c, r, n) {
  const rng = random(443);
  for (let i = 0; i < n; i++) {
    const a = rng() * tau,
      [x, y] = point(Math.sqrt(rng()) * r, a);
    const p = new Path2D();
    p.moveTo(x, y);
    p.lineTo(x + rng() * 3, y - rng() * 1.8);
    paint(c, p, null, rng() < 0.45 ? '#401e1252' : '#ffffe651', 0.26 + rng() * 0.5);
  }
}
function cog(c, r, n, h, spokes = 0) {
  const p = new Path2D();
  for (let i = 0; i < n; i++)
    for (const [da, k] of [
      [-0.5, 0],
      [-0.29, 0],
      [-0.21, 1],
      [0.21, 1],
      [0.29, 0],
      [0.5, 0]
    ])
      p.lineTo(...point(r - h + h * k, ((i + da) * tau) / n));
  p.closePath();
  if (spokes) {
    for (let i = 0; i < spokes; i++) {
      const a = (tau / spokes) * i,
        b = (tau / spokes) * (i + 1);
      p.moveTo(...point(r * 0.33, a + 0.18));
      p.lineTo(...point(r * 0.68, a + 0.1));
      p.arc(0, 0, r * 0.68, a + 0.1 - Math.PI / 2, b - 0.1 - Math.PI / 2);
      p.lineTo(...point(r * 0.33, b - 0.18));
      p.closePath();
    }
  }
  relief(c, p, r);
  ring(c, r - h - 1, null, '#592f18', 1.1);
  ring(c, r - h - 2.2, null, '#ffdf91', 0.8);
}
function face(node, w, h, draw) {
  const d = 2;
  node.width = w * d;
  node.height = h * d;
  const c = node.getContext('2d');
  c.scale(d, d);
  c.translate(w * 0.5, h * 0.5);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  draw(c);
}
// Side plates, feet, screws and dark recessed wells for the two pinions.
function chest(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const wing = new Path2D(
      'M55 -55 Q90 -33 117 -25 C127 -22 140 -27 150 -30 Q143 -17 147 -9 Q164 -6 165 11 Q168 28 151 37 Q140 45 145 57 L104 73 L45 74 Z'
    );
    relief(c, wing, 167);
    const flute = new Path2D('M76 -38 Q113 -14 142 -23 Q131 -13 149 1 L137 39 L89 59 Z');
    paint(c, flute, material(c, 140, steel), '#f2c07a', 1);
    paint(
      c,
      new Path2D('M95 -29 Q110 -14 135 -19 M102 -23 Q115 -12 130 -16 M114 53 Q131 45 133 31'),
      null,
      '#e4b963',
      1
    );
    c.translate(128, 15);
    ring(c, 32, material(c, 40, steel), dark, 2);
    ring(c, 30, '#211b16', '#f5ca78', 1.2);
    ring(c, 26, null, '#806442', 0.9);
    c.translate(8, -30);
    rivet(c, 3, true);
    c.translate(0, 60);
    rivet(c, 3, true);
    c.restore();
  }
  const base = new Path2D();
  base.arc(0, 0, 103, 0, tau);
  relief(c, base, 105, steel);
  ring(c, 101, material(c, 102, gold), patina, 1.35);
  ring(c, 98, material(c, 98, steel), dark, 1.3);
  ring(c, 94, '#2b2016', highlight, 0.6);
  around(c, 96, 96.1, (i) => {
    if (i % 4 === 0) rivet(c, 1.24);
    else ring(c, 0.82, '#ca9549');
  });
}
function rotor(c) {
  cog(c, 94, 72, 5.3);
  ring(c, 86, material(c, 85, brass), dark, 1.2);
  ring(c, 82, null, '#643411', 1);
  ring(c, 79, material(c, 83, ['#2e2018', '#623619', '#23170e', '#59311b']), highlight, 1);
  around(c, 144, 87, () => {
    paint(c, new Path2D('M0 0 L0 4'), null, '#45290e', 0.94);
  });
  around(c, 72, 77, (i) => {
    if (i % 6 === 0) {
      paint(c, new Path2D('M0 -1L3 6L0 12L-3 6Z'), i % 18 === 0 ? '#c14327' : '#e9aa4b', highlight, 0.84);
    } else {
      paint(c, new Path2D(i % 2 ? 'M0 1V5' : 'M0 1V9'), null, '#f9ce81', i % 2 ? 0.94 : 1.56);
    }
  });
  ring(c, 63.3, null, '#deb268', 1);
  // Engraved lunar phases between the indexed and knurled bands.
  around(c, 12, 81, (i) => {
    ring(c, 2.85, '#4d2a11', '#fff2ad', 0.58);
    if (!i) return;
    const p = new Path2D();
    p.arc(0, 0, 2.25, -Math.PI / 2, Math.PI / 2);
    p.quadraticCurveTo(4.1 * Math.cos((i * tau) / 12), 0, 0, -2.25);
    paint(c, p, '#ffe497');
  });
  scratches(c, 92, 1400);
}
function bezel(c) {
  ring(c, 60, material(c, 59, gold), dark, 2);
  ring(c, 56, material(c, 57, steel), '#ffe6a4', 1.1);
  ring(c, 52, '#472612', '#2f1910', 1.6);
  const g = c.createRadialGradient(0, 0, 9, 0, 0, 52);
  ['#fff5d8', '#f7e2b2', '#e5ba74', '#af723b'].forEach((s, i) => g.addColorStop([0, 0.76, 0.94, 1][i], s));
  ring(c, 51, g, highlight, 0.83);
  ring(c, 46, null, '#955627', 0.89);
  ring(c, 43.5, null, '#ad794853', 0.6);
  scratches(c, 49, 1150);
  around(c, 12, 54.2, (i) => {
    if (i % 3 === 0) rivet(c, 1.4);
    else paint(c, new Path2D('M-5 0L0 1.7L5 0L0 -1.7Z'), '#e2b564');
  });
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    paint(
      c,
      new Path2D('M5 -93 Q19 -102 31 -93 Q29 -89 25 -91 Q26 -94 20 -94 L8 -87Z'),
      material(c, 18, gold),
      patina,
      1.47
    );
    c.translate(128, 15);
    ring(c, 17, material(c, 16, gold), dark, 1.3);
    ring(c, 14.5, '#49301e', '#e3b466', 1);
    paint(c, new Path2D('M-3 -6L4 0L-3 6'), null, '#ffe4a4', 2.55);
    c.restore();
  }
  relief(c, new Path2D('M-12 -96 Q0 -114 12 -96 L0 -76Z'), 104, gold);
  paint(c, new Path2D('M-7 -96 Q0 -105 7 -96 L0 -81Z'), '#a82e19', '#651806', 1);
  c.translate(0, -96);
  rivet(c, 2);
}
export function clockwork(el) {
  const piece = (name) => el.querySelector('.' + name);
  face(piece('chassis'), 342, 218, chest);
  const main = piece('rotor');
  face(main, 200, 200, rotor);
  const sides = [...el.querySelectorAll('.pinion')];
  sides.forEach((pin) => face(pin, 64, 64, (c) => cog(c, 28, 20, 4, 6)));
  face(piece('bezel'), 342, 218, bezel);
  const marks = piece('rubies');
  marks.width = marks.height = 400;
  const c = marks.getContext('2d');
  c.scale(2, 2);
  c.translate(100, 100);
  return (year, angle) => {
    main.style.transform = 'rotate(' + angle + 'deg)';
    sides.forEach((pin, i) => (pin.style.transform = 'rotate(' + (i * 9 - angle * 3.6) + 'deg)'));
    c.clearRect(-100, -100, 200, 200);
    for (const stamp of dates) {
      const offset = tooth(stamp) - tooth(year);
      if (Math.abs(offset) > 13) continue;
      c.save();
      c.rotate((-offset * tau) / 36);
      c.translate(0, -68);
      if (special.has(stamp)) {
        c.fillStyle = '#722219';
        c.strokeStyle = '#ffdf87';
        c.lineWidth = 1.45;
        c.beginPath();
        c.arc(0, 0, 5.63, 0, tau);
        c.fill();
        c.stroke();
      }
      paint(c, new Path2D('M0 -4L3.6 0L0 5L-3.6 0Z'), '#c32313', '#ffd797', 0.99);
      c.restore();
    }
  };
}
