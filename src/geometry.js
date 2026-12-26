// Batch by street block. Each batch transforms local coordinates into world space.
import * as THREE from 'three';
import { rects } from './art.js';

const rgb = new Map();

function color(col) {
  if (Array.isArray(col)) return col;
  const saved = rgb.get(col);
  if (saved) return saved;
  const e = parseInt(col.replace('#', ''), 16);
  const value = [e >> 16, (e >> 8) & 255, e & 255];
  rgb.set(col, value);
  return value;
}
export const tint = (i, e) => color(i).map((t) => Math.min(t * e, 255));
export const PI = Math.PI;
export const TAU = PI * 2;
export const { sin, cos } = Math;
export const mix = (i, e, t) => i + (e - i) * t;
const corners = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1]
];

// Two short-lived builders (walls and shadows) alternate on most streets.
// Reuse their scratch space. Never retain the array buffers owned by a mesh,
// as they can be transferred out of the worker before the next village.
const pool = [];
function page(capacity) {
  return {
    positions: new Float32Array(capacity * 3),
    uvs: new Float32Array(capacity * 2),
    colors: new Uint8Array(capacity * 4),
    capacity
  };
}

export class InkBatch {
  constructor() {
    this.scratch = null;
    this.count = 0;
    this.indices = [];
    this.frame();
  }
  grow() {
    const prev = this.scratch;
    const next = prev ? page(prev.capacity * 2) : (pool.pop() ?? page(512));
    if (prev) {
      next.positions.set(prev.positions);
      next.uvs.set(prev.uvs);
      next.colors.set(prev.colors);
    }
    this.scratch = next;
  }
  // Use the other texture sheet for a signboard or a spray of leaves.
  panelCoords(l, t, r, b) {
    this.scratch.uvs.set([l, t, r, t, r, b, l, b], this.count * 2 - 8);
  }
  frame(x = 0, z = 0, yaw = 0, base = 0) {
    this.x = x;
    this.z = z;
    this.c = cos(yaw);
    this.s = sin(yaw);
    this.base = base;
  }
  world(x, z) {
    return [this.x + x * this.c + z * this.s, this.z + z * this.c - x * this.s];
  }
  vertex(point, col, texture, u, v, alpha = 1) {
    const n = this.count++;
    if (!this.scratch || n === this.scratch.capacity) this.grow();
    const { positions, colors, uvs } = this.scratch;
    const x = point[0],
      z = point[2],
      i = n * 3,
      j = n * 4,
      k = n * 2;
    positions[i] = this.x + x * this.c + z * this.s;
    positions[i + 1] = point[1] + this.base;
    positions[i + 2] = this.z + z * this.c - x * this.s;
    const c = color(col),
      r = rects[texture];
    colors[j] = c[0];
    colors[j + 1] = c[1];
    colors[j + 2] = c[2];
    colors[j + 3] = Math.round(255 * alpha);
    uvs[k] = r[0] + r[2] * u;
    uvs[k + 1] = r[1] + r[3] * v;
  }
  quad(a, b, c, d, col, texture = 'white', coords = corners, alpha = 1) {
    const index = this.count;
    this.vertex(a, col, texture, coords[0][0], coords[0][1], alpha);
    this.vertex(b, col, texture, coords[1][0], coords[1][1], alpha);
    this.vertex(c, col, texture, coords[2][0], coords[2][1], alpha);
    this.vertex(d, col, texture, coords[3][0], coords[3][1], alpha);
    this.indices.push(index, index + 1, index + 2, index, index + 2, index + 3);
  }
  tri(a, b, c, col) {
    const index = this.count;
    this.vertex(a, col, 'white', 0.5, 0.5);
    this.vertex(b, col, 'white', 0.5, 0.5);
    this.vertex(c, col, 'white', 0.5, 0.5);
    this.indices.push(index, index + 1, index + 2);
  }
  panel(x, y, z, width, height, col, texture = 'paper') {
    this.quad(
      [x - width / 2, y + height / 2, z],
      [x + width / 2, y + height / 2, z],
      [x + width / 2, y - height / 2, z],
      [x - width / 2, y - height / 2, z],
      col,
      texture
    );
  }
  flat(x, y, z, width, depth, col, texture = 'white', alpha = 1) {
    this.quad(
      [x - width / 2, y, z - depth / 2],
      [x + width / 2, y, z - depth / 2],
      [x + width / 2, y, z + depth / 2],
      [x - width / 2, y, z + depth / 2],
      col,
      texture,
      corners,
      alpha
    );
  }
  box(x, y, z, width, height, depth, col, texture = 'white', closed = true) {
    const left = x - width / 2;
    const right = x + width / 2;
    const bottom = y - height / 2;
    const top = y + height / 2;
    const front = z + depth / 2;
    const back = z - depth / 2;
    const coords =
      texture === 'timber' && width > height ? [corners[1], corners[2], corners[3], corners[0]] : corners;
    this.quad(
      [left, top, front],
      [right, top, front],
      [right, bottom, front],
      [left, bottom, front],
      col,
      texture,
      coords
    );
    this.quad(
      [right, top, back],
      [left, top, back],
      [left, bottom, back],
      [right, bottom, back],
      tint(col, 0.87),
      texture,
      coords
    );
    this.quad(
      [right, top, front],
      [right, top, back],
      [right, bottom, back],
      [right, bottom, front],
      tint(col, 0.78),
      texture
    );
    this.quad(
      [left, top, back],
      [left, top, front],
      [left, bottom, front],
      [left, bottom, back],
      tint(col, 0.92),
      texture
    );
    this.flat(x, top, z, width, depth, tint(col, 1.17), texture);
    if (closed) {
      this.flat(x, bottom, z, width, depth, tint(col, 0.57), texture);
    }
  }
  stick(start, end, radius, col, endRadius = radius, sides = 4, texture = 'white') {
    const [x, y, z] = start;
    const dx = end[0] - x;
    const dy = end[1] - y;
    const dz = end[2] - z;
    const length = Math.hypot(dx, dy, dz) || 1;
    const horizontal = Math.hypot(dx, dz);
    const normalX = horizontal > 0.00001 ? dz / horizontal : 1;
    const normalZ = horizontal > 0.00001 ? -dx / horizontal : 0;
    const incline = dy / length;
    const point = (A, R, D) => {
      const S = sin(R) * D;
      const M = cos(R) * D;
      return [
        A[0] + M * normalX + S * incline * normalZ,
        A[1] + (S * horizontal) / length,
        A[2] + M * normalZ - S * incline * normalX
      ];
    };
    let near = start.slice();
    let far = end.slice();
    near[0] += normalX * radius;
    near[2] += normalZ * radius;
    far[0] += normalX * endRadius;
    far[2] += normalZ * endRadius;
    for (let A = 1; A <= sides; A++) {
      const R = (A * TAU) / sides;
      const D = point(start, R, radius);
      const S = point(end, R, endRadius);
      this.quad(far, S, D, near, tint(col, 0.91 + 0.13 * cos(R + 1)), texture);
      near = D;
      far = S;
    }
  }
  turn(x, y, z, profile, col, texture = 'white', sides = 12, closed = true) {
    const height = profile[profile.length - 1][1] || 1;
    let previous;
    for (let d = 0; d < profile.length; d++) {
      const [u, p, g] = profile[d];
      const _ = 1 - p / height;
      const m = [];
      for (let f = 0; f <= sides; f++) {
        const E = (TAU * f) / sides;
        m.push([x + sin(E) * u, y + p, z + cos(E) * u]);
        if (f && d) {
          const y = f / sides;
          const v = (f - 1) / sides;
          this.quad(
            m[f - 1],
            m[f],
            previous[f],
            previous[f - 1],
            tint(g || col, 0.85 + 0.16 * cos(E + 0.82)),
            texture,
            [
              [v, _],
              [y, _],
              [y, 1 - profile[d - 1][1] / height],
              [v, 1 - profile[d - 1][1] / height]
            ]
          );
        }
      }
      previous = m;
    }
    if (closed)
      for (let d = 0; d < sides; d++) this.tri(previous[d], previous[d + 1], [x, y + height, z], col);
  }
  geometry() {
    const geometry = new THREE.BufferGeometry();
    const { count, scratch } = this;
    const { positions, colors, uvs } = scratch ?? page(0);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, count * 3), 3));
    geometry.setAttribute('tint', new THREE.BufferAttribute(colors.slice(0, count * 4), 4, true));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs.slice(0, count * 2), 2));
    const Indices = count > 65535 ? Uint32Array : Uint16Array;
    geometry.setIndex(new THREE.BufferAttribute(new Indices(this.indices), 1));
    geometry.computeBoundingSphere();
    if (scratch && pool.length < 3 && scratch.capacity <= 65536) pool.push(scratch);
    this.scratch = this.indices = null;
    return geometry;
  }
}
