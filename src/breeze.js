// Overlay projected brush marks without repainting the whole town every frame.
import * as THREE from 'three';
import { random } from './art.js';
import { TAU, sin, cos } from './geometry.js';
import { isWaterBlock, river, shelter } from './places.js';

export function breeze(camera, town, reduce, state, lamps) {
  const canvas = document.getElementById('breeze');
  const ctx = canvas.getContext('2d');
  const point = new THREE.Vector3();
  const eye = camera.position;
  const rng = random(47882);
  const leaves = [];
  for (const [D, S, M, P] of town.trees)
    if (P && Math.abs(D) < 22 && Math.abs(S) < 60)
      for (let I = 0; I < 11; I++)
        leaves.push({
          x: D * (0.83 + rng() * 0.17),
          z: S + rng() * 4 - 2,
          h: M * (0.55 + rng() * 0.47),
          cycle: 4.8 + rng() * 4,
          start: rng(),
          scale: 0.048 + rng() * 0.046,
          phase: rng() * TAU,
          color: ['#bb391c', '#bf6432', '#893921', '#d7783f'][I % 4]
        });
  const solids = town.blocks.filter((D) => !isWaterBlock(D) && D[2] - D[0] > 3 && D[3] - D[1] > 2.4);
  const project = (D, S, M) => {
    point.set(D, S, M).project(camera);
    if (Math.abs(point.x) > 1.1 || Math.abs(point.y) > 1.1 || point.z > 1 || point.z < 0) return 0;
    const P = D - eye.x;
    const I = S - eye.y;
    const O = M - eye.z;
    const X = Math.hypot(P, I, O);
    if (X < 1.1) return 0;
    for (let G = 0; G < solids.length; G++) {
      const [z, W, C, q] = solids[G];
      const j = (z - eye.x) / P;
      const re = (C - eye.x) / P;
      const de = (W - eye.z) / O;
      const be = (q - eye.z) / O;
      const Ge = Math.max(Math.min(j, re), Math.min(de, be), 0);
      const ze = Math.min(Math.max(j, re), Math.max(de, be), 1);
      if (Ge < ze && eye.y + I * Ge < 4.3) return 0;
    }
    ctx.setTransform(1, 0, 0, 1, (point.x + 1) * canvas.width * 0.5, (1 - point.y) * canvas.height * 0.5);
    return (canvas.height * 0.5 * camera.projectionMatrix.elements[5]) / X;
  };
  const bird = (D, S) => {
    const M = sin(S) * 0.31 - 0.19;
    ctx.scale(D, D);
    ctx.rotate(sin(S * 0.17) * 0.18);
    ctx.beginPath();
    ctx.moveTo(-0.64, M * 0.69);
    ctx.quadraticCurveTo(-0.32, M - 0.111, 0, -0.046);
    ctx.quadraticCurveTo(0.31, M - 0.129, 0.52, M);
    ctx.quadraticCurveTo(0.27, M + 0.02, 0.052, 0.039);
    ctx.lineTo(0.081, 0.12);
    ctx.lineTo(-0.091, 0.077);
    ctx.quadraticCurveTo(-0.29, M + 0.017, -0.64, M * 0.69);
    ctx.fill();
  };
  let last = -1000;
  let time = 0;
  const glow = document.createElement('canvas');
  glow.width = glow.height = 128;
  const glowContext = glow.getContext('2d');
  const gradient = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#ffd988ed');
  gradient.addColorStop(0.26, '#ffad5487');
  gradient.addColorStop(0.53, '#ff8c342e');
  gradient.addColorStop(1, '#ff802100');
  glowContext.fillStyle = gradient;
  glowContext.fillRect(0, 0, 128, 128);
  const fireflies = Array.from(
    {
      length: 68
    },
    () => [rng() * 44 - 22, river.z + (rng() < 0.5 ? -1 : 1) * (3.8 + 2 * rng()), rng() * TAU]
  );
  const drops = Array.from(
    {
      length: 1200
    },
    () => [rng(), rng(), 0.66 + 0.73 * rng(), rng() * 0.05]
  );
  const rain = (D, S, M) => {
    const P = state.rain * (1 - 0.93 * shelter(eye));
    if (P < 0.002) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const I = 0.132 + 0.037 * sin(time * 1.24);
    const O = Math.min(drops.length, Math.max(240, (D * S) / (M * M * 1150)));
    const X = Math.min(S, M * 900);
    for (let G = 0; G < 4; G++) {
      const z = 0.66 + 0.53 * G;
      ctx.beginPath();
      for (let W = G; W < O; W += 4) {
        const [C, q, j, re] = drops[W];
        const de = (q + time * z * j) % 1;
        const be = I + re;
        const Ge =
          ((C + z * (0.18 + 0.73 * j) + sin(Math.floor(q + time * z * j) * 73 + W) * 0.18 + 1) % 1) *
            (D + 0.3 * S) -
          0.27 * S +
          de * be * S;
        const ze = de * 1.16 * S - 0.08 * S;
        const K = X * j * (0.013 + 0.009 * G);
        ctx.moveTo(Ge, ze);
        ctx.lineTo(Ge + be * K, ze + K);
      }
      ctx.lineWidth = (0.57 + 0.16 * G) * M;
      ctx.strokeStyle = G === 0 ? '#3a474d' : '#f7f6eb';
      ctx.globalAlpha = P * (0.159 + 0.044 * G);
      ctx.stroke();
    }
  };
  const formation = [
    [0, 0, 0, 1.06],
    [1.71, 0.63, -0.2, 0.83],
    [2.04, -0.26, 1.1, 0.91],
    [3.22, 0.81, 0.3, 0.65],
    [4.24, 1.37, 0.6, 0.83],
    [3.9, 0.11, -0.94, 0.61]
  ];
  const leafPath = new Path2D(
    'M0 -.7 L.093 -.26 L.34 -.42 L.28 -.13 L.6 -.16 L.31 .15 L.37 .24 L.045 .27 L.04 .55 L0 .53 L-.013 .27 L-.43 .27 L-.31 .14 L-.58 -.14 L-.26 -.12 L-.34 -.43 L-.079 -.24Z'
  );
  return function (now, force = false) {
    if (!force && ((reduce && last > 0) || now - last < 41)) return;
    if (!reduce && last > 0) {
      time += Math.min(0.14, (now - last) * 0.001);
    }
    last = now;
    const scale = Math.min(1.6, devicePixelRatio);
    const width = Math.round(innerWidth * scale);
    const height = Math.round(innerHeight * scale);
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#302e28';
    const birds = (1 - state.rain) * (1 - state.night) * (1 - 0.87 * state.fog);
    for (let z = 0; birds > 0.01 && z < 3; z++) {
      const W = -0.121 + time * 0.039 + z * Math.PI;
      for (let C = 0; C < formation.length; C++) {
        const [q, j, re, de] = formation[C];
        const be =
          z === 2
            ? project(
                sin(W + 1.112) * 29 + q,
                11.6 + j + sin(time * 0.47 + C) * 0.19,
                river.z - cos(W + 1.112) * 29 + re
              )
            : project(sin(W) * 27 + q, 20.89 + j + sin(time * 0.57 + C) * 0.166, -cos(W) * 25 + re);
        if (be) {
          ctx.globalAlpha = (0.51 + de * 0.32) * birds;
          bird(be * 0.96 * de, time * (3.32 + C * 0.1) + 2.8 * C);
        }
      }
    }
    for (const z of leaves) {
      const W = (time / z.cycle + z.start) % 1;
      const C = W * TAU + z.phase;
      const q = cos(1.6 * C) * 0.81 + 1.43 * W + sin(time * 0.5) * W;
      const j = project(z.x + q, 0.015 + z.h * (1 - W) + 0.115 * sin(C * 4), z.z + sin(C * 2) * 0.78);
      if (j) {
        ctx.globalAlpha =
          0.91 *
          Math.min(1, W * 9, (1 - W) * 12) *
          (1 - 0.51 * state.rain - 0.25 * state.fog) *
          (1 - 0.7 * state.night);
        ctx.fillStyle = z.color;
        ctx.rotate(C * 1.42);
        ctx.scale(j * z.scale, j * z.scale * (0.27 + 0.69 * cos(3 * C)));
        ctx.fill(leafPath);
      }
    }
    const power = 0.22 * state.dusk + 0.53 * state.night + 0.08 * state.rain;
    if (power > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      for (const [z, W, C, q] of lamps) {
        const j = Math.hypot(eye.x - z, eye.z - C);
        if (j > 22) continue;
        const re = project(z, W, C);
        if (!re) continue;
        const de = re * q * (3.46 + state.fog);
        const be = 1 + sin(time * 4 + z) * 0.04 + sin(time * 7.6 + C) * 0.024;
        ctx.globalAlpha = power * be * Math.min(1, (22 - j) / 9);
        ctx.drawImage(glow, -de, -de, 2 * de, 2 * de);
      }
      if (state.night > 0.01 && Math.abs(eye.z - river.z) < 13)
        for (const [z, W, C] of fireflies) {
          const q = Math.hypot(z - eye.x, W - eye.z);
          if (q > 8.5) continue;
          const j = project(
            z + 0.46 * sin(time * 0.77 + C),
            0.37 + 0.57 * sin(C) + 0.24 * sin(time + C),
            W + 0.49 * sin(time * 0.63 + C)
          );
          if (!j) continue;
          const re = Math.min(2.2 * scale, j * 0.009);
          ctx.globalAlpha =
            state.night * (1 - state.rain) * (0.56 + 0.43 * sin(time * 1.7 + C)) * Math.min(1, 8.5 - q);
          ctx.drawImage(glow, -6 * re, -6 * re, 12 * re, 12 * re);
          ctx.fillStyle = '#fff3a2';
          ctx.beginPath();
          ctx.arc(0, 0, re, 0, TAU);
          ctx.fill();
        }
      ctx.globalCompositeOperation = 'source-over';
    }
    rain(width, height, scale);
    ctx.globalAlpha = 1;
  };
}
