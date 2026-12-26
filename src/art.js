// Texture atlas and the repeatable grain of the paper.
import * as THREE from 'three';
import { paintings } from './world/actors.js';
import areas from './layout.json' with { type: 'json' };

export function random(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0), seed / 4294967296);
}
const size = 4096;

export function uv(name, u, v) {
  const [left, top, width, height] = areas[name];
  return [(left + 3 + (width - 6) * u) / size, (top + 3 + (height - 6) * v) / size];
}

export async function loadArt() {
  const load = async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  };
  const [mountains, pattern, ...actors] = await Promise.all([load('./art/mountains.png'), load('./art/hanji.webp'),...paintings.map(load)]);
  const figures=actors.map(img=>{
    const t=new THREE.Texture(img);t.flipY=false;t.needsUpdate=true;return t;
  });
  const panorama = new THREE.Texture(mountains);
  panorama.needsUpdate = true;
  panorama.wrapS = THREE.MirroredRepeatWrapping;
  const atlas = new THREE.Texture(pattern);
  atlas.flipY = false;
  atlas.anisotropy = 2;
  atlas.needsUpdate = true;
  return {
    panorama,figures,
    paper: noiseSheet(),
    atlas
  };
}

function noiseSheet() {
  const pixels = new Uint8Array(4194304);
  const rng = random(572);
  const layer = (p, g = p) => {
    const _ = Float32Array.from(
      {
        length: p * g
      },
      rng
    );
    return (m, f) => {
      const E = (m * p) / 1024;
      const y = (f * g) / 1024;
      const v = E | 0;
      const b = y | 0;
      const A = E - v;
      const R = y - b;
      const D = A * A * (3 - 2 * A);
      const S = R * R * (3 - 2 * R);
      const M = (v + 1) % p;
      const P = (b + 1) % g;
      return (
        ((1 - D) * _[b * p + v] + D * _[b * p + M]) * (1 - S) +
        ((1 - D) * _[P * p + v] + D * _[P * p + M]) * S
      );
    };
  };
  const coarse = layer(6);
  const medium = layer(15);
  const fine = layer(36);
  const soft = layer(80);
  const grain = layer(190);
  const speckle = layer(440);
  const fibres = layer(8, 88);
  const streaks = layer(17, 320);
  for (let p = 0, g = 0; p < 1024; p++)
    for (let _ = 0; _ < 1024; _++) {
      const m = coarse(_, p);
      const f = medium(_, p);
      const E = fine(_, p);
      const y = soft(_, p);
      const v = grain(_, p);
      const b = speckle(_, p);
      pixels[g++] = 255 * (m * 0.33 + f * 0.26 + E * 0.18 + y * 0.12 + v * 0.07 + b * 0.04);
      pixels[g++] = 255 * (y * 0.28 + v * 0.28 + b * 0.26 + rng() * 0.18);
      pixels[g++] = 255 * rng();
      pixels[g++] = 255 * (fibres(_, p) * 0.48 + streaks(_, p) * 0.32 + b * 0.14 + rng() * 0.06);
    }
  const texture = new THREE.DataTexture(pixels, 1024, 1024);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
