// All the little brush marks fit in the bottom margin of the signboard texture.
// Each cluster is turned sideways as well as along the path, on real stems.
const columns = 6,
  height = 211;
export const lowerMargin = height + 6;

function stroke(ctx, x, y, X, Y, q, r, w, ink) {
  ctx.fillStyle = ink;
  const n = w / (Math.hypot(x - X, y - Y) || 1);
  const u = (Y - y) * n,
    v = (x - X) * n;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(q + u, r + v, X, Y);
  ctx.quadraticCurveTo(q - u, r - v, x, y);
  ctx.fill();
}

function grove(c, rng) {
  for (const sign of [-1, 1]) {
    const shade = sign < 0 ? '#c3c8a0' : '#f9fbe7';
    stroke(c, 79, 101, 100 + sign * 86, 81, 100 + sign * 41, 42, 3.4, '#929979');
    for (let i = 0; i < 6; i++) {
      const x = 100 + sign * (9 + i * 12.4),
        y = 88 - i * 9 + i * i * 1.5;
      const dx = sign * (14 + 17 * rng());
      stroke(c, x, y, x + dx, 103 + 78 * rng(), x + dx * 0.92, y + 15 + 18 * rng(), 5.1 + rng() * 4, shade);
      stroke(
        c,
        x - 2,
        y,
        x + dx * 0.83,
        10 + 52 * rng(),
        x + dx * 0.39,
        y - 18,
        3.3 + rng() * 3.7,
        i % 2 ? '#939984' : '#dcdcc3'
      );
    }
  }
}

function reeds(c, rng) {
  const colours = ['#d6ad71', '#f0cf95', '#ffefd1', '#fff4d5', '#ccb57a'];
  for (let j = 0; j < 19; j++) {
    const x = 22 + rng() * 133,
      y = 42 + rng() * 74,
      k = 24 * (rng() - 0.26);
    const t = x + k;
    stroke(c, x, 200, t, y - 2, x + k * 0.55, 98, 1.56, '#9f8348');
    for (const side of [-1, 1]) {
      const f = side * 23.72 * (0.68 + 0.64 * rng());
      const u = x + k * 0.24;
      stroke(c, u, 157, u + f, 88 + rng() * 59, u + f * 0.7, 120, 2.4 + rng() * 1.76, '#ad944f');
      stroke(c, u, 181, u + f, 126 + rng() * 41, u + f * 0.45, 157, 3.28, '#937642');
    }
    for (let l = 0; l < 17; l++) {
      const u = t + (rng() - 0.5) * 4,
        v = y - l * 0.913;
      stroke(
        c,
        u,
        v,
        t + 7 + 8 * rng(),
        y - 11 - 19 * rng(),
        u + rng() * 8,
        v - 6 - rng() * 10,
        1.6 + rng() * 1.72,
        colours[l % 5]
      );
    }
  }
}

function pine(c, rng) {
  for (let k = 0; k < 10; k++) {
    const m = 28 + 15.7 * k,
      n = 98 + 13 * Math.cos(k * 1.51) + 11 * rng();
    const w = 18 + rng() * 14;
    c.fillStyle = '#e7edf1';
    c.beginPath();
    c.ellipse(m, n, w, w * 0.69, Math.cos(k * 2.61) * 0.53, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 24; i++) {
      const a = rng() * 6.28,
        dx = Math.sin(a) * w,
        dy = Math.cos(a) * w * 0.87;
      stroke(
        c,
        m,
        n,
        m + dx,
        n + dy + 21 * rng(),
        m + dx * 0.62,
        n + dy * 0.61,
        2.4 + rng() * 4.19,
        i % 2 ? '#fefefa' : '#d7dde3'
      );
    }
  }
}

function sheaf(c, rng) {
  for (let j = 0; j < 63; j++) {
    const t = rng() - 0.5;
    const x = 100 + t * 162,
      top = 24 + rng() * 31,
      high = 171 + 27 * rng();
    const v = 100 + 95 * t;
    const a = ['#d5bb73', '#ffe5a0', '#e3c185', '#b59465', '#99723a'][j % 5];
    stroke(c, x, high, 100 + 36 * t, 55, x - t * 68, 133, rng() * 5 + 2.38, a);
    stroke(c, 100 + t * 28, 73, v, top, v, top + 17, rng() * 6 + 3.23, a);
    c.fillStyle = a;
    c.beginPath();
    c.ellipse(v, top, 2.08, 8, -t, 0, Math.PI * 2);
    c.fill();
  }
}

function meadow(c, rng) {
  for (let j = 0; j < 110; j++) {
    const u = rng() * 132 + 31,
      v = rng() * 77 + 41;
    const s = 58 * (rng() - 0.5);
    stroke(
      c,
      u,
      199,
      u + s,
      v,
      u + s * 0.86,
      107 + 48 * rng(),
      2.97 + rng() * 2.51,
      j % 2 ? '#c3c0a8' : '#e9cf9d'
    );
  }
}

export function dipBrush(ctx, rng) {
  const designs = [grove, reeds, pine, sheaf, meadow, grove];
  const scale = ctx.canvas.width / columns;
  for (const [i, f] of designs.entries()) {
    ctx.save();
    ctx.translate(i * scale + 5, ctx.canvas.height - height);
    ctx.scale((scale - 10) / 200, (height - 8) / 200);
    f(ctx, rng);
    ctx.restore();
  }
}

export function dab(h, b, id, p, q, r, s, colour) {
  b.quad(p, q, r, s, colour);
  const l = 2 + (id + 0.018) / columns,
    u = 2 + (id + 0.982) / columns;
  const top = 1 - height / h,
    end = 1 - 4 / h;
  b.uvs.splice(-8, 8, l, top, u, top, u, end, l, end);
}
