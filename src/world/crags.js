// Cracked ink and moss dots for a mountain face. Four studies share a strip
// of the lettering canvas. A whole ledge samples a continuous part of one
// study from crest to foot, instead of tiling a texture on each triangle.
export const cliffHeight = 424;

export function washCliffs(context, width, y0) {
  const c = context;
  let seed = 31728;
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (a, b) => a + (b - a) * rng();
  function stroke(x, y, u, v, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    const k = (x + u) * 0.5 + h;
    c.lineTo(k + w, (y + v) * 0.5);
    c.lineTo(u, v);
    c.lineTo(k - w * 0.52, (y + v) * 0.5);
    c.closePath();
    c.fill();
  }
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate((i * width) / 4, y0);
    c.scale(width / 1280, 1);
    c.beginPath();
    c.rect(0, 0, 320, cliffHeight);
    c.clip();
    c.fillStyle = ['#e3e2df', '#e5e5dd', '#dfdeda', '#f0eeeb'][i];
    c.fillRect(0, 0, 320, cliffHeight);
    const slope = [-0.31, 0.159, -0.055, 0.25][i];
    const lean = (y) => slope * y + Math.sin(0.028 * y + i * 2.393) * 11;
    for (let j = 0; j < 93; j++) {
      const x = range(-65, 385),
        y = range(-59, 463);
      const h = range(94, 336),
        w = range(8, 91);
      stroke(x, y, x + lean(y + h) - lean(y), y + h, w, range(-35, 44), j % 3 ? '#36332e0c' : '#ffffff29');
    }
    for (let j = 0; j < 17; j++) {
      const x = range(-27, 348),
        y = range(-156, 316);
      const h = range(78, 351);
      let u = x,
        v = y;
      for (let k = 0; k < 7; k++) {
        const t = y + ((k + 1) * h) / 7;
        const r = u + lean(t) - lean(v) + range(-10, 10);
        const grain = rng();
        stroke(u, v, r, t, 0.43 + grain * 1.11, range(-3, 3), k % 2 ? '#282a29aa' : '#423c355f');
        for (let n = 0; n < 11; n++) {
          const f = rng(),
            z = v + f * (t - v),
            a = u + f * (r - u) + range(-7, 4);
          const d = range(4, 41);
          stroke(
            a,
            z,
            a + lean(z + d) - lean(z) - range(1, 11),
            z + d,
            rng() * 3.3,
            range(-2, 2),
            n % 4 ? '#33312834' : '#fffdf785'
          );
        }
        if (grain > 0.724) {
          for (let m = 0; m < 13; m++) {
            const q = range(1, 5.383);
            c.beginPath();
            c.ellipse(
              u + range(-13, 20),
              v + range(-4.12, 7.46),
              q,
              q * rng() * 0.711,
              -0.19,
              0,
              Math.PI * 2
            );
            c.fillStyle = m % 3 ? '#323a30a6' : '#5b6543a6';
            c.fill();
          }
        }
        u = r;
        v = t;
      }
    }
    c.restore();
  }
}

export function washFace(b, y, h, choice, below, above, flip) {
  const u = 2 + (choice + 0.019) / 4,
    v = 2 + (choice + 0.981) / 4;
  const top = (y + 6 + (1 - above) * (cliffHeight - 12)) / h,
    bot = (y + 6 + (1 - below) * (cliffHeight - 12)) / h;
  b.panelCoords(flip ? v : u, top, flip ? u : v, bot);
}
