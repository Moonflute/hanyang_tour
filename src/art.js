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

// A failure to fetch or decode one wash need not prevent a walk. Some
// browsers also reject decode() for images they can display via onload.
function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image();
    let retried = false;
    const timer = setTimeout(() => finish(null), 8500);
    function finish(value) {
      image.onerror = image.onload = null;
      clearTimeout(timer);
      resolve(value);
    }
    image.onload = () => finish(image);
    image.onerror = () => {
      if (retried || src.startsWith('data:')) return finish(null);
      retried = true;
      image.src = src + '?retry=1';
    };
    image.src = src;
  });
}

function brush(width, height) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const ctx = sheet.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  return ctx;
}

function fit(image, limit) {
  const scale = limit / Math.max(image.width, image.height);
  if (scale >= 1) return image;
  const g = brush(Math.round(image.width * scale), Math.round(image.height * scale));
  g.drawImage(image, 0, 0, g.canvas.width, g.canvas.height);
  return g.canvas;
}

// Emergency palette. Keep transparent borders on cutouts and shadows so
// a missing texture never fills a street with opaque rectangular cards.
function plainAtlas() {
  const g = brush(1024, 1024);
  const rng = random(457);
  g.scale(0.25, 0.25);
  const colors = {
    timber: '#d5b38f',
    roof: '#cbc7be',
    paper: '#f4ecd9',
    earth: '#e7dbc8',
    boards: '#d9bb93',
    stone: '#d4cfc3',
    screen: '#efe4c2',
    weave: '#ead1a9',
    awning: '#ebdfd1',
    white: '#fff'
  };
  for (const [key, [x, y, w, h]] of Object.entries(areas)) {
    if (colors[key]) {
      g.fillStyle = colors[key];
      g.fillRect(x, y, w, h);
    } else if (key === 'pine' || key === 'maple') {
      g.fillStyle = key === 'pine' ? '#617052' : '#c07542';
      for (let i = 0; i < 85; i++) {
        g.beginPath();
        g.ellipse(
          x + 70 + rng() * 370,
          y + 100 + rng() * 312,
          20 + 43 * rng(),
          15,
          rng() - 0.5,
          0,
          2 * Math.PI
        );
        g.fill();
      }
    } else if (key === 'shade' || key === 'lantern' || key === 'disc') {
      const cx = x + w / 2,
        cy = y + h / 2;
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
      grad.addColorStop(0, key === 'lantern' ? '#ffb555' : 'white');
      grad.addColorStop(1, key === 'shade' ? '#fff0' : key === 'lantern' ? '#ca4722' : 'white');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, w / 2, 0, 2 * Math.PI);
      g.fill();
    } else if (key !== 'people') {
      g.fillStyle = '#ecd5a7';
      g.fillRect(x, y, w, h);
      g.font = '170px Hanja, serif';
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillStyle = '#382e26';
      g.fillText([...key].reverse().join(''), x + w / 2, y + h / 2);
    }
  }
  return g.canvas;
}

function plainMountains() {
  const g = brush(900, 300);
  g.fillStyle = '#f9f2e3';
  g.fillRect(0, 0, 900, 300);
  for (let i = 0; i < 3; i++) {
    g.fillStyle = ['#ddd5c5', '#c3c1b6', '#b0ada3'][i];
    for (let x = 0; x < 900; x++) {
      const y =
        140 + i * 40 + 32 * Math.sin(x * 0.017 + i) + 11 * Math.sin(x * 0.07 + i * 3) + 3 * Math.sin(x * 0.4);
      g.fillRect(x, y, 1, 300);
    }
  }
  return g.canvas;
}

export async function loadArt(display) {
  const narrow = Math.min(innerWidth, innerHeight) <= 540;
  const limit = display.gpu && !display.slow ? display.limit : 2048;
  const side = Math.min(limit, navigator.deviceMemory <= 4 ? 2048 : narrow ? 3072 : 4096);
  const sheets = Promise.all([
    loadImage('./art/mountains.webp'),
    loadImage('./art/hanji.webp'),
    paintedLetters(narrow || navigator.deviceMemory <= 4 ? 0.75 : 1, limit)
  ]);
  const paper = noiseSheet();
  const [mountains, pattern, letters] = await sheets;
  let surface = pattern ?? plainAtlas();
  // Keep the original atlas coordinates and reserve room for render targets.
  if (surface.width > side && globalThis.createImageBitmap) {
    try {
      surface = await createImageBitmap(surface, {
        resizeWidth: side,
        resizeHeight: side,
        resizeQuality: 'high',
        // Canvas normally composites premultiplied pixels. Asking it to
        // unpremultiply this 4096px sheet and convert it back is expensive.
        // WebGL samples the straight colour channels in the ink shader.
        premultiplyAlpha: display.gpu ? 'none' : 'default'
      });
    } catch {
      // fit() below also works on browsers that cannot resize bitmaps.
    }
  }
  const panorama = new THREE.Texture(fit(mountains ?? plainMountains(), limit));
  panorama.needsUpdate = true;
  panorama.wrapS = THREE.MirroredRepeatWrapping;
  const atlas = new THREE.Texture(fit(surface, side));
  atlas.flipY = false;
  atlas.anisotropy = 2;
  atlas.needsUpdate = true;
  return { panorama, letters, paper, atlas, releaseSources, simplified: !mountains || !pattern };
}

// These textures belong to this visit. A driver reset uses them once to
// construct the Canvas sheets, then no GPU material needs its source again.
function releaseSources() {
  for (const texture of [this.atlas, this.letters, this.panorama, this.paper]) {
    const image = texture.image;
    image?.close?.();
    if (image?.getContext) image.width = image.height = 1;
    texture.image = null;
  }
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
      // Ragged bristles break up broad strokes where the brush lifts.
      // Store these marks once in the shared world-space wash. All three
      // rendering paths can use them without another texture or lookup.
      const bristle = h[i] * .55 + j[i] * .45;
      const dry = Math.max(0,bristle + b[i] * .29 - .89);
      const wet = Math.max(0,1 - bristle + c[i] * .28 - .88);
      const pool = a[i] * .30 + b[i] * .25 + c[i] * .17 + d[i] * .12 + e[i] * .07 + f[i] * .04;
      pixels[g++] = Math.min(255, Math.max(0,255 * (pool + .025 + .61 * dry - .65 * wet)));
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
