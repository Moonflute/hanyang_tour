// Two fixed geometry buffers. A stroke is a world-space ribbon. Smoke is
// layered, depth-tested ink, so a gate, soldier or sail can pass in front.
import { DynamicDrawUsage } from 'three';
import { InkBatch, sin, cos, PI } from '../geometry.js';
import { prop } from '../leisure/living.js';
const clamp = (v) => Math.max(0, Math.min(1, v));
export const ease = (v) => {
  const q = clamp(v);
  return q * q * (3 - 2 * q);
};
export const frac = (x) => x - Math.floor(x);
export const sides = [-1, 1];
export const gold = 0xf6c65b,
  red = 0xac3022,
  navy = 0x174865,
  ivory = 0xffefc4,
  black = 0x392f2b;

function sheet(painting, n, soft, flora) {
  const b = new InkBatch();
  for (let i = 0; i < n; i++) b.flat(0, 0, 0, 0, 0, 'ffffff', soft ? 'shade' : 'white');
  const mesh = prop(painting, b, () => {}, soft);
  if (flora) mesh.userData.flora = flora;
  mesh.frustumCulled = false;
  mesh.geometry.userData.quadStream = true;
  const { position, tint } = mesh.geometry.attributes;
  position.setUsage(DynamicDrawUsage);
  tint.setUsage(DynamicDrawUsage);
  const p = position.array,
    c = tint.array;
  let count = 0,
    last = 0;
  return {
    quad(x, y, z, u, v, w, x1, y1, z1, u1, v1, w1, color, a = 1) {
      if (count === n) return;
      let j = count * 12,
        k = count * 16;
      p[j++] = x - u;
      p[j++] = y - v;
      p[j++] = z - w;
      p[j++] = x + u;
      p[j++] = y + v;
      p[j++] = z + w;
      p[j++] = x1 + u1;
      p[j++] = y1 + v1;
      p[j++] = z1 + w1;
      p[j++] = x1 - u1;
      p[j++] = y1 - v1;
      p[j++] = z1 - w1;
      for (let i = 0; i < 4; i++) {
        c[k++] = color >> 16;
        c[k++] = (color >> 8) & 255;
        c[k++] = color & 255;
        c[k++] = Math.max(1, Math.round(a * 255));
      }
      count++;
    },
    end(animation = true) {
      if (flora) {
        mesh.userData.flora = animation ? flora : null;
        mesh.userData.still = !animation;
      }
      if (count) {
        // Empty space reserved for the largest volley never travels to
        // the GPU. Clear pending ranges too if a frame was not presented.
        position.clearUpdateRanges();
        tint.clearUpdateRanges();
        position.addUpdateRange(0, count * 12);
        tint.addUpdateRange(0, count * 16);
        position.needsUpdate = true;
        tint.needsUpdate = true;
      }
      mesh.visible = count > 0;
      mesh.geometry.setDrawRange(0, count * 6);
      last = count;
      count = 0;
      return last;
    }
  };
}
export function ink(painting, capacity = 620, flora) {
  const pen = sheet(painting, capacity, false, flora),
    wash = sheet(painting, Math.ceil(capacity * 0.46), true, flora);
  let cx = 1,
    cz = 0,
    eyeX,
    eyeZ;
  const brush = {
    begin(player) {
      cx = cos(player.yaw);
      cz = sin(player.yaw);
      eyeX = player.x;
      eyeZ = player.z;
    },
    end(animation = true) {
      return [pen.end(animation), wash.end(animation)];
    },
    // Depth-tested tapered strokes on an inclined plane. The soft brush
    // feathers the edges of a shadow, footprint or drop on wet stone.
    ground(x, y, z, X, Y, Z, r, tip, col, alpha) {
      const dx = Z - z,
        dz = x - X,
        scale = 1 / (Math.hypot(dx, dz) || 1);
      wash.quad(
        x,
        y,
        z,
        dx * r * scale,
        0,
        dz * r * scale,
        X,
        Y,
        Z,
        dx * tip * scale,
        0,
        dz * tip * scale,
        col,
        alpha
      );
    },
    stroke(x, y, z, X, Y, Z, r, col, tip = 0.003) {
      const vertical = Math.abs(Y - y) > 0.55 * Math.hypot(x - X, z - Z);
      const u = vertical ? cx : 0,
        v = vertical ? 0 : 1,
        w = vertical ? cz : 0;
      pen.quad(x, y, z, u * r, v * r, w * r, X, Y, Z, u * tip, v * tip, w * tip, col);
    },
    mist(x, y, z, r, height, col, alpha) {
      wash.quad(x, y - height, z, cx * r, 0, cz * r, x, y + height, z, cx * r, 0, cz * r, col, alpha);
    },
    smoke(x, y, z, u, r, hot = false) {
      if (u < 0 || u >= 1) return;
      const k = r * (0.29 + u * 2.34);
      for (let j = 0; j < 5; j++) {
        const a = j * 2.4 + u * 1.8;
        this.mist(
          x + k * (0.67 * sin(a) + u * 0.81),
          y + r * u * 2.9 + 0.5 * k * cos(a),
          z + k * 0.53 * cos(j * 3),
          k * 1.43,
          k * (1.1 + 0.2 * cos(a)),
          hot ? (j % 2 ? 0x423938 : 0x685c52) : j % 2 ? 0xf4e6ca : 0xc2bbad,
          0.76 - u * 0.7
        );
      }
    },
    fire(x, y, z, t, s = 1) {
      for (let j = 0; j < 11; j++) {
        const u = frac(t * (0.84 + 0.09 * (j % 4)) + 0.233 * j);
        const a = x + s * (sin(12 * j) * 0.88 + 0.32 * u),
          v = y + s * (0.03 + u * u * 0.96),
          b = z + s * cos(j) * 0.38;
        this.stroke(
          a,
          v,
          b,
          a + s * (0.12 + 0.18 * sin(32 * u + j)),
          v + s * (1.63 - 1.48 * u),
          b - 0.12,
          s * (0.166 - 0.122 * u),
          j % 2 ? 0xca4423 : 0xef9229
        );
        this.stroke(a, v, b + 0.03, a + 0.22 * s, v + s * (1 - u), b + 0.04, s * 0.073, 0xffdd79);
        this.stroke(
          a + u * s,
          v + 2.68 * u * s,
          b,
          a + u * s + 0.043,
          v + 2.68 * u * s + 0.16,
          b,
          0.023,
          gold
        );
      }
      this.mist(x, y + 0.83 * s, z, 2 * s, 2 * s, 0xf7761e, 0.66);
      for (let i = 0; i < 4; i++)
        this.smoke(x + i * 0.1, y + 1.1 * s, z, frac(t * 0.18 + i * 0.25), 2.3 * s, true);
    },
    flash(x, y, z, u, r = 1) {
      if (u < 0 || u > 1) return;
      if (u < 0.11) {
        const k = r * (1 - u * 8);
        for (let j = 0; j < 9; j++)
          this.stroke(
            x,
            y,
            z,
            x + sin(j * 2.4) * k,
            y + cos(j * 2.4) * k,
            z + 0.16,
            k * 0.14,
            j % 2 ? ivory : gold
          );
        this.mist(x, y, z, 2 * k, 2 * k, 0xff9922, 0.96);
      }
      this.smoke(x, y, z, u, r);
    },
    arc(x, y, z, X, Y, Z, u, h, arrow = true) {
      if (u < 0 || u > 1) return;
      const t = Math.max(0, u - (arrow ? 0.056 : 0.125));
      const a = x + (X - x) * u,
        b = y + (Y - y) * u + 4 * h * u * (1 - u),
        d = z + (Z - z) * u;
      this.stroke(
        a,
        b,
        d,
        x + (X - x) * t,
        y + (Y - y) * t + 4 * h * t * (1 - t),
        z + (Z - z) * t,
        arrow ? 0.032 : 0.075,
        arrow ? black : 0x643a2e
      );
      if (!arrow) this.stroke(a, b - 0.111, d, a, b + 0.11, d, 0.112, black, 0.086);
    },
    spray(x, z, u, r = 1) {
      if (u < 0 || u > 1) return;
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4,
          v = u * r * (2 + 0.6 * cos(i)),
          h = Math.max(0, r * (3 + 0.95 * sin(i)) * 4 * u * (1 - u));
        const xx = x + v * sin(a),
          zz = z + v * cos(a);
        this.stroke(
          xx,
          -1.051 + h * 0.53,
          zz,
          xx + sin(a) * v * 0.4,
          -1.072 + h,
          zz + cos(a) * v * 0.34,
          (1 - u) * 0.19,
          i % 3 ? 0xfff5d7 : 0x96c8bd
        );
        this.stroke(xx, -1.04, zz, xx + 0.91, -1.04, zz + 0.21, 0.04, ivory);
      }
      this.mist(x, -0.88 + 0.91 * sin(PI * u), z, r * 2, r * 2, 0xffffef, 0.9 * (1 - u));
    },
    // The top and bottom seams flap differently. Pole and pennant share an anchor.
    flag(x, y, z, h, t, col, size = 1, side = 1) {
      const X = (j) => x + side * j * 0.264 * size,
        Y = (j) => y + h - size * (0.054 * j + 0.116 * sin(4 * t - j * 1.21 + x)),
        Z = (j) => z + size * 0.18 * sin(j * 1.21 - 4 * t);
      this.stroke(x, y, z, x, y + h + 0.2, z, 0.047, black, 0.024);
      this.stroke(x, y + h + 0.13, z, x, y + h + 0.47, z, 0.091, gold);
      for (let j = 0; j < 6; j++) {
        const v = Y(j),
          w = Y(j + 1),
          r = size * (j === 5 ? 0.19 : 0.42);
        pen.quad(X(j), v, Z(j), 0, 0.42 * size, 0, X(j + 1), w, Z(j + 1), 0, r, 0, col);
        this.stroke(
          X(j),
          v + 0.39 * size,
          Z(j) + 0.014,
          X(j + 1),
          w + r - 0.025,
          Z(j + 1) + 0.014,
          0.036,
          gold,
          0.031
        );
      }
      this.stroke(X(6), Y(6), Z(6), X(9), Y(9), Z(9), 0.082, col);
    },
    near(x, z, d) {
      return (x - eyeX) ** 2 + (z - eyeZ) ** 2 < d * d;
    }
  };
  return brush;
}
