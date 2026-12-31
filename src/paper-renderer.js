// A small software rasterizer for browsers without WebGL 2. It consumes the
// same indexed meshes, joint poses and camera as the normal rendering path.
// The depth buffer stores 1 / eye distance. Every visible surface, including
// the distant roof tiles, is sampled with perspective-correct coordinates.
import * as THREE from 'three';
import { glint } from './life/glints.js';
import { paperKernel } from './paper-kernel.js';
import { PaperQuality } from './paper-quality.js';

const NEAR = 0.042;
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const byte = (x) => (x < 0 ? 0 : x > 255 ? 255 : x | 0);
const rgb = (r, g, b) => (byte(r) << 16) | (byte(g) << 8) | byte(b);
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
const mix = (a, b, t) => a + (b - a) * t;

function sheet(image, max, sky = false) {
  const c = document.createElement('canvas');
  const factor = Math.min(1, max / Math.max(image.width, image.height));
  const w = (c.width = Math.max(1, Math.round(image.width * factor)));
  const h = (c.height = Math.max(1, Math.round(image.height * factor)));
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('Canvas 2D unavailable');
  g.drawImage(image, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h).data;
  const out = { w, h, data };
  if (sky) {
    out.wash = new Float32Array(w * h);
    for (let i = 0, j = 0; i < w * h; i++, j += 4) {
      out.wash[i] = Math.max(
        -0.02,
        Math.min(0.71, 0.87 - (0.296 * data[j] + 0.587 * data[j + 1] + 0.117 * data[j + 2]) * 0.00384)
      );
    }
    delete out.data;
  } else {
    c.width = Math.ceil(w / 4);
    c.height = Math.ceil(h / 4);
    g.imageSmoothingQuality = 'high';
    g.drawImage(image, 0, 0, c.width, c.height);
    out.small = { w: c.width, h: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
  }
  c.width = c.height = 1;
  return out;
}

// Match both overlapping ridgelines in the WebGL panorama. The second
// peak only covers the eastern side, so skip it in other directions.
function mountains(sheet, lat, angle, shift) {
  const u = (angle + shift + 0.99) / Math.PI;
  const row = (clamp(0.932 - lat * 1.445) * (sheet.h - 1)) | 0;
  const col = ((1 - Math.abs(u - 2 * Math.floor(u * 0.5) - 1)) * (sheet.w - 1)) | 0;
  const primary = sheet.wash[row * sheet.w + col];
  if (angle <= 0.46 || angle >= 3.06) return primary;
  const v = (angle + shift - 0.19) / Math.PI;
  const y = (clamp(0.895 - lat * 1.72) * (sheet.h - 1)) | 0;
  const x = ((1 - Math.abs(v - 2 * Math.floor(v * 0.5) - 1)) * (sheet.w - 1)) | 0;
  return mix(
    primary,
    sheet.wash[y * sheet.w + x],
    smooth((angle - 0.46) / 0.69) * (1 - smooth((angle - 2.31) / 0.75)) * 0.73
  );
}

export class PaperRenderer {
  constructor(ctx, art) {
    this.ctx = ctx;
    this.atlas = sheet(art.atlas.image, 2048);
    this.letters = sheet(art.letters.image, 2048);
    this.mountains = sheet(art.panorama.image, 2048, true);
    this.grain = art.paper.image.data;
    this.matrix = new THREE.Matrix4();
    this.model = new THREE.Matrix4();
    this.transforms = Array.from({ length: 13 }, () => new THREE.Matrix4());
    this.projected = new Float32Array(0);
    this.regions = new WeakMap();
    this.clip = new Float64Array(4 * 5);
    this.fast = paperKernel(this);
    this.quality = new PaperQuality(!!this.fast);
    this.base = null;
  }
  resize(width, height, quality) {
    this.width = width;
    this.height = height;
    this.moving = quality < 1;
    this.level = this.quality.level;
    const area = Math.min(this.quality.area(this.moving), (this.fast?.maxPixels ?? 1050000) - 4096);
    const scale = Math.min(1, 2048 / Math.max(width, height), Math.sqrt(area / (width * height)));
    const w = Math.max(1, Math.round(width * scale)),
      h = Math.max(1, Math.round(height * scale));
    if (w === this.w && h === this.h) return;
    this.fast?.queue?.cancel();
    this.quality.reset();
    this.w = w;
    this.h = h;
    this.base = null;
    if (this.fast) {
      this.fast.resize(this, w, h);
      return;
    }
    this.image = this.ctx.createImageData(w, h);
    this.depth = new Float32Array(w * h);
    this.pigment = new Uint32Array(w * h);
    this.backDepth = new Float32Array(w * h);
    this.backPigment = new Uint32Array(w * h);
  }

  present(image) {
    // A resize clears the canvas. Keep the old picture until the new
    // pixels are available, even during the switch to async rendering.
    const canvas = this.ctx.canvas;
    if (canvas.width !== this.w) canvas.width = this.w;
    if (canvas.height !== this.h) canvas.height = this.h;
    this.ctx.putImageData(image, 0, 0);
    if (this.moving) this.quality.sample(performance.now());
  }
  render(painting, state) {
    if (this.level !== this.quality.level) this.resize(this.width, this.height, this.moving ? 0.7 : 1);
    const { camera, frustum, scene, viewProjection } = painting;
    this.field = painting.ink.uniforms.lights.value.image.data;
    this.eye = camera.position;
    const sameLens = this.matrix.equals(viewProjection);
    const stable =
      this.base === scene &&
      sameLens &&
      this.hazy === state.fog > 0.8 &&
      this.night === state.night > 0.29;
    this.fast?.begin(this, painting, stable);
    const { depth, pigment } = this;
    // Store the street while standing still. A moving puppet, passer-by,
    // boat or shadow never becomes part of the saved street.
    if (stable) {
      depth.set(this.backDepth);
      pigment.set(this.backPigment);
    } else {
      // A walking frame immediately changes perspective. Skip saving
      // two entire buffers until the camera holds still for one frame.
      // Keep caching a stationary live scene even at moving resolution.
      this.base = this.moving && !sameLens ? null : scene;
      this.hazy = state.fog > 0.8;
      this.night = state.night > 0.29;
      this.matrix.copy(viewProjection);
      depth.fill(0);
      pigment.fill(0);
    }
    const parts = scene.children;
    for (let layer = 0; layer <= 2; layer++) {
      if (layer === 0 && stable) continue;
      for (const mesh of parts) {
        if (!mesh.visible) continue;
        const u = mesh.userData;
        const shadow = mesh.material === painting.shade;
        const actor = u.actor != null;
        const live = actor || u.living || u.mooring || u.machine || u.boat;
        if ((shadow ? 2 : live ? 1 : 0) !== layer) continue;
        mesh.updateMatrixWorld();
        if (mesh.frustumCulled && !frustum.intersectsObject(mesh)) continue;
        this.model.multiplyMatrices(viewProjection, mesh.matrixWorld);
        if (actor) {
          mesh.onBeforeRender(null, scene, camera, mesh.geometry, mesh.material);
          const bones = mesh.material.uniforms.bones.value;
          for (let j = 0; j < bones.length; j++) this.transforms[j].multiplyMatrices(this.model, bones[j]);
        }
        this.drawMesh(mesh.geometry, actor, shadow, layer === 0 ? frustum : null, !!u.night);
      }
      if (layer === 0 && this.base) {
        this.backDepth.set(depth);
        this.backPigment.set(pigment);
      }
    }
    if (!this.finish(painting, state)) this.present(this.image);
  }

  // InkBatch writes adjacent brush strokes in order. Group successive faces
  // so that an entire house or a tree outside the view costs one box test.
  sections(geometry) {
    let groups = this.regions.get(geometry);
    if (groups) return groups;
    groups = [];
    const p = geometry.attributes.position.array;
    const indices = geometry.index.array;
    for (let i = 0; i < indices.length; i += 384) {
      const end = Math.min(i + 384, indices.length);
      let low = Infinity,
        high = -1;
      for (let k = i; k < end; k++) {
        low = Math.min(low, indices[k]);
        high = Math.max(high, indices[k]);
      }
      let x = Infinity,
        y = Infinity,
        z = Infinity,
        X = -Infinity,
        Y = -Infinity,
        Z = -Infinity;
      for (let k = low * 3; k < high * 3 + 3; k += 3) {
        x = Math.min(x, p[k]);
        y = Math.min(y, p[k + 1]);
        z = Math.min(z, p[k + 2]);
        X = Math.max(X, p[k]);
        Y = Math.max(Y, p[k + 1]);
        Z = Math.max(Z, p[k + 2]);
      }
      const box = new THREE.Box3(new THREE.Vector3(x, y, z), new THREE.Vector3(X, Y, Z));
      groups.push({ i, end, low, high, box });
    }
    this.regions.set(geometry, groups);
    return groups;
  }
  drawMesh(geometry, actor, shadow, frustum, spirit) {
    if (this.fast?.mesh(this, geometry, actor, shadow, spirit, frustum)) return;
    const { position, uv, tint, joint } = geometry.attributes;
    this.indices = geometry.index.array;
    this.points = position.array;
    this.uv = uv.array;
    this.tint = tint.array;
    this.joints = actor ? joint.array : null;
    this.shadow = shadow;
    this.spirit = spirit;
    if (this.projected.length < position.count * 3)
      this.projected = new Float32Array(position.count * 3 + 8192);
    if (frustum && geometry.index.count > 768) {
      for (const g of this.sections(geometry)) {
        if (frustum.intersectsBox(g.box)) this.drawRange(g.i, g.end, g.low, g.high);
      }
    } else if(geometry.userData.quadStream) {
      const end=geometry.drawRange.count;
      if(end)this.drawRange(0,end,0,end/6*4-1);
    } else this.drawRange(0, this.indices.length, 0, position.count - 1);
  }
  drawRange(begin, end, low, high) {
    const p = this.points,
      v = this.projected,
      indices = this.indices,
      uv = this.uv;
    const m = this.model.elements,
      joints = this.joints;
    const w = this.w,
      h = this.h;
    const halfW = w * 0.5,
      halfH = h * 0.5;
    for (let i = low; i <= high; i++) {
      const a = joints ? this.transforms[joints[i]].elements : m;
      const j = i * 3,
        x = p[j],
        y = p[j + 1],
        z = p[j + 2];
      const d = x * a[3] + y * a[7] + z * a[11] + a[15];
      const k = d > NEAR ? 1 / d : 1;
      v[j] = halfW * (1 + k * (x * a[0] + y * a[4] + z * a[8] + a[12]));
      v[j + 1] = halfH * (1 - k * (x * a[1] + y * a[5] + z * a[9] + a[13]));
      v[j + 2] = d;
    }
    for (let j = begin; j < end; j += 3) {
      const i0 = indices[j],
        i1 = indices[j + 1],
        i2 = indices[j + 2];
      const a = 3 * i0,
        b = 3 * i1,
        c = 3 * i2;
      const da = v[a + 2],
        db = v[b + 2],
        dc = v[c + 2];
      if (da <= NEAR || db <= NEAR || dc <= NEAR) {
        if (da > NEAR || db > NEAR || dc > NEAR) this.clipFace(j);
        continue;
      }
      const x = v[a],
        y = v[a + 1],
        u = v[b],
        s = v[b + 1],
        l = v[c],
        t = v[c + 1];
      const left = Math.min(x, u, l),
        right = Math.max(x, u, l);
      if (right < 0.5 || left > w - 0.5 || Math.ceil(left - 0.5) === Math.ceil(right - 0.5)) continue;
      const top = Math.min(y, s, t),
        bottom = Math.max(y, s, t);
      if (bottom < 0.5 || top > h - 0.5 || Math.ceil(top - 0.5) === Math.ceil(bottom - 0.5)) continue;
      if (Math.abs((u - x) * (t - y) - (l - x) * (s - y)) < 0.055) continue;
      this.face(
        i0 * 4,
        x,
        y,
        da,
        uv[i0 * 2],
        uv[i0 * 2 + 1],
        u,
        s,
        db,
        uv[i1 * 2],
        uv[i1 * 2 + 1],
        l,
        t,
        dc,
        uv[i2 * 2],
        uv[i2 * 2 + 1]
      );
    }
  }
  // Clip in homogeneous coordinates before dividing by depth. In particular,
  // a path or river under the eye may extend both in front and behind it.
  clipFace(j) {
    const v = this.projected,
      uv = this.uv,
      indices = this.indices,
      out = this.clip;
    const w = this.w * 0.5,
      h = this.h * 0.5;
    let count = 0,
      a = indices[j + 2];
    for (let n = j; n < j + 3; n++) {
      const b = indices[n],
        da = v[3 * a + 2],
        db = v[3 * b + 2],
        inA = da > NEAR,
        inB = db > NEAR;
      if (inA !== inB) {
        const t = (NEAR - da) / (db - da);
        out[count++] = w + mix((v[a * 3] - w) * (inA ? da : 1), (v[b * 3] - w) * (inB ? db : 1), t) / NEAR;
        out[count++] =
          h + mix((v[a * 3 + 1] - h) * (inA ? da : 1), (v[b * 3 + 1] - h) * (inB ? db : 1), t) / NEAR;
        out[count++] = NEAR;
        out[count++] = mix(uv[a * 2], uv[b * 2], t);
        out[count++] = mix(uv[a * 2 + 1], uv[b * 2 + 1], t);
      }
      if (inB) {
        out[count++] = v[b * 3];
        out[count++] = v[b * 3 + 1];
        out[count++] = db;
        out[count++] = uv[b * 2];
        out[count++] = uv[b * 2 + 1];
      }
      a = b;
    }
    for (let i = 5; i + 5 < count; i += 5)
      this.face(
        indices[j] * 4,
        out[0],
        out[1],
        out[2],
        out[3],
        out[4],
        out[i],
        out[i + 1],
        out[i + 2],
        out[i + 3],
        out[i + 4],
        out[i + 5],
        out[i + 6],
        out[i + 7],
        out[i + 8],
        out[i + 9]
      );
  }

  face(i, x0, y0, d0, u0, v0, x1, y1, d1, u1, v1, x2, y2, d2, u2, v2) {
    const w = this.w,
      h = this.h;
    const yMin = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5));
    const yMax = Math.min(h, Math.ceil(Math.max(y0, y1, y2) - 0.5));
    if (yMin >= yMax) return;
    const x10 = x1 - x0,
      y10 = y1 - y0,
      x20 = x2 - x0,
      y20 = y2 - y0;
    const area = x10 * y20 - x20 * y10;
    if (Math.abs(area) < 0.0001) return;
    const depth = this.depth,
      image = this.pigment,
      tint = this.tint,
      shadow = this.shadow;
    const alpha = tint[i + 3],
      water = alpha === 0;
    const letters = u0 > 1.9;
    const lantern = u0 < 0.125 && v0 > 0.75 && v0 < 0.875;
    const paper = u0 < 0.125 && v0 > 0.25 && v0 < 0.5;
    const flag = water ? 1 << 24 : lantern ? 2 << 24 : paper ? 3 << 24 : this.spirit ? 4 << 24 : 0;
    if (letters) {
      u0 -= 2;
      u1 -= 2;
      u2 -= 2;
    } else if (area < 0 && !this.joints && u0 > 0.5 && u0 < 1 && v0 > 0.5 && v0 < 0.75) {
      const span = (Math.floor(u0 * 16) * 2 + 1) / 16;
      u0 = span - u0;
      u1 = span - u1;
      u2 = span - u2;
    }
    const tex = letters ? this.letters : this.atlas;
    const sparse =
      Math.abs(((u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0)) * tex.w * tex.h) > Math.abs(area) * 6;
    const { w: tw, h: th, data } = sparse ? tex.small : tex;
    const r = tint[i] / 255,
      g = tint[i + 1] / 255,
      b = tint[i + 2] / 255;
    const q0 = 1 / d0,
      q1 = 1 / d1,
      q2 = 1 / d2;
    const du0 = u0 * tw * q0,
      dv0 = v0 * th * q0;
    const du1 = u1 * tw * q1 - du0,
      du2 = u2 * tw * q2 - du0;
    const dv1 = v1 * th * q1 - dv0,
      dv2 = v2 * th * q2 - dv0;
    const ax = y20 / area,
      ay = -x20 / area,
      bx = -y10 / area,
      by = x10 / area;
    const dx = ax * (q1 - q0) + bx * (q2 - q0),
      dy = ay * (q1 - q0) + by * (q2 - q0);
    const ux = ax * du1 + bx * du2,
      uy = ay * du1 + by * du2;
    const vx = ax * dv1 + bx * dv2,
      vy = ay * dv1 + by * dv2;
    const m1 = x10 / y10,
      m2 = x20 / y20,
      m3 = (x2 - x1) / (y2 - y1);
    for (let y = yMin; y < yMax; y++) {
      const Y = y + 0.5,
        offset = Y - y0;
      const cross1 = Y >= y0 !== Y >= y1,
        cross2 = Y >= y0 !== Y >= y2;
      const a = cross1 ? x0 + offset * m1 : x1 + (Y - y1) * m3;
      const c = cross2 ? x0 + offset * m2 : x1 + (Y - y1) * m3;
      const left = Math.max(0, Math.ceil(Math.min(a, c) - 0.5));
      const right = Math.min(w, Math.ceil(Math.max(a, c) - 0.5));
      if (right <= left) continue;
      const start = left + 0.5 - x0;
      let q = q0 + dy * offset + dx * start;
      let u = du0 + uy * offset + ux * start,
        v = dv0 + vy * offset + vx * start;
      for (let k = w * y + left, end = w * y + right; k < end; k++, q += dx, u += ux, v += vx) {
        if (q < depth[k]) continue;
        const d = 1 / q;
        const n = (((v * d) | 0) * tw + ((u * d) | 0)) * 4;
        if (shadow) {
          const amount = data[n + 3] * alpha * 0.00001538;
          const old = image[k];
          if (amount > 0)
            image[k] =
              rgb(
                mix((old >> 16) & 255, tint[i], amount),
                mix((old >> 8) & 255, tint[i + 1], amount),
                mix(old & 255, tint[i + 2], amount)
              ) |
              (old & 0xff000000);
        } else if (water || data[n + 3] > 111) {
          depth[k] = q;
          image[k] = flag | ((r * data[n]) << 16) | ((g * data[n + 1]) << 8) | ((b * data[n + 2]) | 0);
        }
      }
    }
  }
  finish(painting, state) {
    if (this.fast) return this.fast.finish(this, painting, state);
    const { w, h, depth, pigment, image, grain, eye, field } = this;
    const { dusk, night, rain, fog, motion, turn, intro, strength, time } = state;
    const { camera, town, inkTime, settings } = painting;
    const { y: coast, z: longitude, w: mist } = settings.climate.value;
    const road = settings.pass.value.x,
      offset = settings.pass.value.y;
    const { x: cos, y: sin } = settings.track.value;
    const data = image.data,
      sky = this.mountains;
    const p = camera.projectionMatrix.elements,
      m = camera.matrixWorld.elements;
    const xStep = 2 / w / p[0],
      yStep = -2 / h / p[5];
    const lensX = (p[8] - 1) / p[0] + 0.5 * xStep,
      lensY = (1 + p[9]) / p[5] + 0.5 * yStep;
    const hazeR = mix(mix(mix(249, 194, rain * 0.87 + fog * 0.52), 248, dusk * 0.91), 55 + fog * 21, night);
    const hazeG = mix(mix(mix(245, 205, rain * 0.87 + fog * 0.52), 184, dusk * 0.91), 76 + fog * 23, night);
    const hazeB = mix(mix(mix(232, 202, rain * 0.87 + fog * 0.52), 139, dusk * 0.91), 108 + fog * 24, night);
    const density = 0.023 * mist + 0.017 * rain + 0.048 * fog;
    const sunAngle = 0.114 + (dusk + night) * 0.646;
    const sunY = 0.414 - 0.056 * dusk - 0.037 * night,
      unit = 1 / Math.sqrt(1 + sunY * sunY);
    const sx = unit * Math.sin(sunAngle),
      sy = unit * sunY,
      sz = -unit * Math.cos(sunAngle);
    const energy = 0.59 * dusk + night + 0.22 * rain;
    const moving = painting.ink.uniforms.movingLamp.value.w ? (town.tableLamp??town.movingLamp) : null;
    const light = state.lamp;
    const n = inkTime.data.length;
    const vignetting = 1 / (w * w),
      yy = 1 / (h * h);
    const humidity = 1 - 0.53 * rain - 0.83 * fog;
    const drying = strength && (motion || turn || intro || inkTime.drying);
    const damp = 1 - 0.105 * rain - 0.055 * fog;
    const horizon = (m[9] / m[5] - lensY) / yStep;
    const shift = longitude - (0.37 * eye.x) / 40;
    for (let y = 0, k = 0; y < h; y++) {
      const t = lensY + y * yStep;
      const xx = t * m[4] - m[8],
        rz0 = t * m[6] - m[10],
        ry = t * m[5] - m[9];
      const dimY = (y - h / 2) ** 2 * yy;
      let fresh = 0;
      for (let x = 0; x < w; x++, k++) {
        const f = lensX + x * xStep;
        const rx = f * m[0] + xx,
          rz = f * m[2] + rz0;
        const norm = Math.sqrt(1 + t * t + f * f);
        const noise = ((y * 1024 + x) & 1048575) * 4;
        const rough = (grain[noise + 1] - 128) / 255;
        const pulp = (grain[noise] - 128) / 255;
        const mark = grain[noise + 3] - 128;
        const q = depth[k],
          ink = pigment[k],
          tag = ink >>> 24;
        const dist = q ? norm / q : 105;
        let r, g, b;
        if (!q) {
          const lat = Math.asin(clamp(ry / norm));
          const high = smooth((lat - 0.04) * 1.45);
          let pigment = 0;
          if (lat < 0.61) {
            if (road < 1) pigment = mountains(sky, lat, Math.atan2(rx, -rz), shift);
            if (road > 0)
              pigment = mix(
                pigment,
                mountains(sky, lat, Math.atan2(rx * cos - rz * sin, -rz * cos - rx * sin), offset),
                road
              );
            pigment *=
              smooth((lat + 0.01) / 0.14) *
              (1 - smooth((lat - 0.51) * 10)) *
              (1 - 0.82 * coast * smooth((-rz / norm - 0.07) / 0.57));
          }
          r = mix(mix(249, 255 - 36 * high, dusk), 69 - 57 * high, night) - pigment * (259 - 154 * night);
          g = mix(mix(245, 211 - 93 * high, dusk), 95 - 74 * high, night) - pigment * (250 - 115 * night);
          b =
            mix(mix(232, 158 - 63 * high, dusk), 125 - 80 * high, night) -
            pigment * (238 - 99 * night - 78 * dusk);
          const disc = 1 - (sx * rx + sy * ry + sz * rz) / norm;
          if (disc < 0.06) {
            const halo = 0.002 / (disc + 0.002);
            const circle =
              (disc < 0.001 + 0.00055 * dusk + rough * 0.00011 ? 1 : 0) *
              humidity *
              (1 - smooth(pigment * 5.9));
            r = mix(r + halo * 83 * (dusk + night), 206 + 49 * (dusk + night), circle);
            g = mix(g + halo * (36 * dusk + 52 * night), 72 + 172 * (dusk + night), circle);
            b = mix(b + halo * 96 * night, 48 + 138 * dusk + 160 * night, circle);
          }
          r = mix(hazeR, r, humidity);
          g = mix(hazeG, g, humidity);
          b = mix(hazeB, b, humidity);
        } else {
          const d = 1 / q;
          const X = eye.x + rx * d,
            Y = eye.y + ry * d,
            Z = eye.z + rz * d;
          if (tag === 1) {
            const wave =
              grain[((((Z * 68 + time * 7) | 0) & 1023) * 1024 + (((X * 32) | 0) & 1023)) * 4 + 3] - 128;
            const sy = Math.round(horizon * 2 - y + wave * 0.193);
            const other = sy >= 0 && sy < y ? sy * w + x : -1;
            const reflection = other >= 0 && depth[other] && pigment[other] >>> 24 !== 1;
            const amt = 0.77 - 0.38 * Math.abs(ry / norm);
            r = mix(106, reflection ? data[other * 4] : hazeR, amt) + wave * 0.38;
            g = mix(132, reflection ? data[other * 4 + 1] : hazeG, amt) + wave * 0.42;
            b = mix(129, reflection ? data[other * 4 + 2] : hazeB, amt) + wave * 0.43;
            r *= 1 - 0.63 * night;
            g *= 1 - 0.54 * night - 0.22 * dusk;
            b *= 1 - 0.42 * night - 0.3 * dusk;
            if(night+.5*dusk>.03){
              const shine=glint(settings.glints.value,X,Z,wave)*(night+.5*dusk);
              r+=shine*255;g+=shine*135;b+=shine*34;
            }
          } else {
            r = (ink >> 16) & 255;
            g = (ink >> 8) & 255;
            b = ink & 255;
            const tone = 0.3 * r + 0.56 * g + 0.14 * b;
            const shade =
              0.68 * (1 - Math.min(1, Math.max(0, (r - g - 40) * 0.021) * 0.9)) * (1 - night - dusk);
            const pool =
              grain[
                4 * (((((X + Y * 0.381) * 246) | 0) & 1023) + ((((Z + Y * 1.03) * 246) | 0) & 1023) * 1024)
              ] - 128;
            const fibre = pool * 0.304 + mark * 0.17;
            const a = 0.45 * shade + 0.55 * (rain + fog) * 0.36;
            r = (mix(r, tone, a) + fibre) * damp;
            g = (mix(g, tone, a) + fibre) * damp;
            b = (mix(b, tone, a) + fibre) * damp;
            r = mix(mix(r, r * 0.93 + 7, dusk), mix(r, tone, 0.57) * 0.258 + 5, night);
            g = mix(mix(g, g * 0.77 + 9, dusk), mix(g, tone, 0.57) * 0.37 + 9, night);
            b = mix(mix(b, b * 0.64 + 21, dusk), mix(b, tone, 0.57) * 0.52 + 17, night);
            if (energy > 0) {
              const ax = (X * 3 + 320) | 0,
                az = (Z * 3 + 564) | 0;
              let glow =
                ax >= 0 && ax < 640 && az >= 0 && az < 976
                  ? (field[ax + az * 640] / 255) * (1 - smooth((Y - 2.9) / 2.7))
                  : 0;
              if (moving)
                glow +=
                  0.918 *
                  clamp(1 - ((X - moving[0]) ** 2 + (Y - moving[1]) ** 2 + (Z - moving[2]) ** 2) * 0.128) **
                    2;
              if (light)
                glow += 1.27 * clamp(1 - (rx * rx * d * d + (ry * d + 0.4) ** 2 + rz * rz * d * d) / 21) ** 2;
              glow *= energy * (48 + tone);
              r += glow * 0.67;
              g += glow * 0.34;
              b += glow * 0.114;
              if (tag === 2) {
                const lit = clamp(energy * 1.58);
                r = mix(r, 255, lit);
                g = mix(g, 130 + 0.6 * (tone - 160), lit);
                b = mix(b, 54, lit);
              } else if (tag === 3) {
                const lit = smooth((tone - 48) * 0.0103) * clamp(energy) * 183;
                r += lit;
                g += lit * 0.47;
                b += lit * 0.14;
              } else if (tag === 4) {
                r = mix(r, tone, 0.34);
                g = mix(g, tone, 0.28);
                b = mix(b, tone, 0.25);
              }
            }
            // Darken the greater of a colour edge and a depth break.
            const side = k - (x ? 1 : 0),
              up = k - (y ? w : 0);
            const line = Math.max(
              0,
              ((pigment[side] >> 8) & 255) + ((pigment[up] >> 8) & 255) - 2 * ((ink >> 8) & 255)
            );
            const edge =
              0.99 - Math.min(0.39, line * 0.0026 + Math.max(0, q - Math.min(depth[side], depth[up])) * 1.7);
            r *= edge;
            g *= edge;
            b *= edge;
          }
          const veil =
            clamp(1 - 1 / (1 + (density * dist) ** 2 * (1.1 + density * dist)) - 0.13 * pulp) * 0.97;
          r = mix(r, hazeR, veil);
          g = mix(g, hazeG, veil);
          b = mix(b, hazeB, veil);
        }
        if (drying) {
          if ((x & 3) === 0)
            fresh =
              1 -
              inkTime.data[Math.min(n - 1, Math.floor((Math.atan2(rx, -rz) / (2 * Math.PI) + 0.5) * n))] /
                255;
          if (dist > 8) {
            const brush =
              0.98 -
              Math.max(motion * (0.56 + pulp * 0.59) + turn * 0.28, strength * 1.29 * fresh) +
              pulp +
              rough * 0.31 -
              intro * (1.37 + (0.23 * rx) / norm);
            const edge = smooth((brush + .41) / .418);
            const fill = smooth((brush - .02) / .56);
            const wash = smooth((dist - 8) / (q ? 19 : 34)) * (.905 - .165*edge - .74*fill);
            r = mix(r, hazeR, wash);
            g = mix(g, hazeG, wash);
            b = mix(b, hazeB, wash);
          }
        }
        const grainValue = rough * 13 + pulp * 12 + mark * 0.084 + (grain[noise + 2] - 128) * 0.056;
        const dark = 1 - 0.114 * (dimY + (x - w / 2) ** 2 * vignetting);
        const j = k * 4;
        data[j] = r * dark + grainValue + 1;
        data[j + 1] = g * dark + grainValue;
        data[j + 2] = b * dark + grainValue - 2;
        data[j + 3] = 255;
      }
    }
  }
}
