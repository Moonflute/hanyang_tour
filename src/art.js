// Texture atlas and the repeatable grain of the paper.
import * as THREE from 'three';
import { paintedLetters } from './world/lettering.js';
import areas from './layout.json' with { type: 'json' };

export function random(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0), seed / 4294967296);
}
const size = 4096;

// A three-pixel inset keeps pigment from adjacent tiles out of each brush stroke.
export const rects = Object.fromEntries(
  Object.entries(areas).map(([name, [left, top, width, height]]) => [
    name,
    [(left + 3) / size, (top + 3) / size, (width - 6) / size, (height - 6) / size]
  ])
);

export async function loadArt() {
  const load = async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  };
  const narrow = Math.min(innerWidth, innerHeight) <= 540;
  const compact = narrow || navigator.deviceMemory <= 4;
  const sheets = Promise.all([
    load('./art/mountains.webp'),
    load('./art/hanji.webp'),
    paintedLetters(compact ? 0.75 : 1)
  ]);
  const paper = noiseSheet();
  const [mountains, pattern, letters] = await sheets;
  // Reduce the GPU footprint on phones. Keep all atlas coordinates in
  // the original 4096-unit coordinate system, including brush insets.
  let surface = pattern;
  if (compact && globalThis.createImageBitmap) {
    const side = navigator.deviceMemory <= 4 ? 2048 : 3072;
    try {
      surface = await createImageBitmap(pattern, {
        resizeWidth: side,
        resizeHeight: side,
        resizeQuality: 'high',
        premultiplyAlpha: 'none'
      });
    } catch {
      // Browsers without resize options can upload the image directly.
    }
  }
  const panorama = new THREE.Texture(mountains);
  panorama.needsUpdate = true;
  panorama.wrapS = THREE.MirroredRepeatWrapping;
  const atlas = new THREE.Texture(surface);
  atlas.flipY = false;
  atlas.anisotropy = 2;
  atlas.needsUpdate = true;
  return {
    panorama,
    letters,
    paper,
    atlas
  };
}

function noiseSheet() {
  const pixels = new Uint8Array(4194304);
  const rng = random(572);
  // Cubic easing is separable. Reuse each pair of horizontal lattice
  // lines while blending the scan lines that fall between them.
  const layer = (cols, rows = cols) => {
    const nodes = new Float32Array(cols * rows);
    for (let i = 0; i < nodes.length; i++) nodes[i] = rng();
    let row = -1,
      upper = new Float64Array(1024),
      lower = new Float64Array(1024);
    const fill = (line, k) => {
      const start = k * cols;
      for (let x = 0; x < 1024; x++) {
        const u = (x * cols) / 1024,
          col = u | 0;
        const f = u - col,
          d = f * f * (3 - 2 * f);
        line[x] = (1 - d) * nodes[start + col] + d * nodes[start + ((col + 1) % cols)];
      }
    };
    fill(lower, 0);
    const out = new Float64Array(1024);
    return (y) => {
      const v = (y * rows) / 1024,
        k = v | 0;
      if (k !== row) {
        const tmp = upper;
        upper = lower;
        lower = tmp;
        row = k;
        fill(lower, (row + 1) % rows);
      }
      const r = v - k,
        s = r * r * (3 - 2 * r);
      for (let i = 0; i < 1024; i++) out[i] = upper[i] * (1 - s) + lower[i] * s;
      return out;
    };
  };
  const coarse = layer(6),
    medium = layer(15),
    fine = layer(36),
    soft = layer(80);
  const grain = layer(190),
    speckle = layer(440),
    fibres = layer(8, 88),
    streaks = layer(17, 320);
  for (let y = 0, g = 0; y < 1024; y++) {
    const a = coarse(y),
      b = medium(y),
      c = fine(y),
      d = soft(y);
    const e = grain(y),
      f = speckle(y),
      h = fibres(y),
      j = streaks(y);
    for (let i = 0; i < 1024; i++) {
      pixels[g++] = 255 * (a[i] * 0.33 + b[i] * 0.26 + c[i] * 0.18 + d[i] * 0.12 + e[i] * 0.07 + f[i] * 0.04);
      pixels[g++] = 255 * (d[i] * 0.28 + e[i] * 0.28 + f[i] * 0.26 + rng() * 0.18);
      pixels[g++] = 255 * rng();
      pixels[g++] = 255 * (h[i] * 0.48 + j[i] * 0.32 + f[i] * 0.14 + rng() * 0.06);
    }
  }
  const texture = new THREE.DataTexture(pixels, 1024, 1024);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
