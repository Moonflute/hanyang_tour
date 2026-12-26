// The same footprints are used for collisions and the map.
import { random } from './art.js';
import { InkBatch, PI } from './geometry.js';
import { counter } from './world/storefronts.js';
import { capital } from './world/gazetteer.js';
import { start, area, elevation, places, bridges, river } from './places.js';
import { gate, wall, pavilion, house } from './architecture.js';
import { tree, grass, person } from './nature.js';
import { riverside } from './river.js';

export function createTown(painting) {
  const rand = random(581);
  const pick = (p) => p[Math.floor(rand() * p.length)];
  const blocks = [];
  const figures = [];
  const scene = {
    painting,
    rand,
    pick,
    residents:[]
  };
  const region = () => {
    if (scene.b) {
      painting.add(scene.b);
      painting.add(scene.shadows, true);
    }
    scene.b = new InkBatch();
    scene.shadows = new InkBatch();
  };
  const frame = (p = 0, g = 0, _ = 0) => {
    scene.b.frame(p, g, _);
    scene.shadows.frame(p, g, _);
  };
  scene.shadow = (p, g, _, m, f = 0.5) => scene.shadows.flat(p, 0.009, g, _, m, '3d3022', 'shade', f);
  scene.block = (p, g, _, m) => {
    const [f, E] = scene.b.world(p, g);
    if (Math.abs(scene.b.s) > 0.5) {
      [_, m] = [m, _];
    }
    blocks.push([f - _ / 2, E - m / 2, f + _ / 2, E + m / 2]);
  };
  region();
  const ground = scene.b;
  for (let p of [-1, 1])
    for (let g = -6; g <= 6; g++)
      for (let _ = 0; _ < (p > 0 ? 7 : 4); _++) {
        const d=p>0 && _===6?1.6:9.5;
        ground.flat(g * 9.5, 0, river.z + p * (river.half + 9.5 * _+d*.5), 9.5, d, 'fffefa', 'earth');
      }
  for (let p = 0; p < 980; p++) {
    const g = (rand() - 0.5) * 40;
    const _ = (rand() - 0.5) * 46;
    const m = rand() * 0.094 + 0.016;
    ground.tri(
      [g, 0.004, _],
      [g + m, 0.004, _ - rand() * 0.076],
      [g + m * 1.66, 0.004, _ + 0.032],
      pick(['ada596', 'cec6b6', '797362', 'a35835', '5c5346', 'c78d5f'])
    );
  }
  region();
  frame(0, -19.8);
  gate(scene);
  for (const p of [-1, 1]) {
    frame(14.22 * p, -19.8);
    wall(scene, 16.44, 3.08, true);
    frame(22 * p, 1, PI / 2);
    wall(scene, 42.36);
  }
  for (const p of [-1, 1]) {
    frame(p*14.23, 22);
    wall(scene, 15.54);
  }
  frame(0, 18, PI);
  pavilion(scene);
  const side = (p, g, _, m, f, E, y = 0) => {
    region();
    frame(p * (5.14 + y), g, (-p * PI) / 2);
    house(scene, _, m, f, 5.59, E);
  };
  side(-1, 5.56, 6.89, '酒', 3.45, {
    side: 1,
    pots: true,
    double: true,
    board: '酒家'
  });
  side(
    1,
    5.89,
    6.9,
    '茶',
    3.28,
    {
      side: -1,
      pots: true,
      ...counter(capital,-1,6.9,3.28,false),
      double: true
    },
    0.03
  );
  side(
    -1,
    -1.87,
    7.21,
    '布',
    3.13,
    {
      cloth: true,
      shade: 'b2a58a',
      side: 1
    },
    0.37
  );
  side(
    1,
    -1.49,
    6.88,
    '書',
    3.57,
    {
      cloth: true,
      side: -1,
      board: '書畫'
    },
    0.29
  );
  side(
    -1,
    -14.17,
    6.88,
    '藥',
    3.27,
    {
      table: true,
      side: -1,
      shade: '8d9a92'
    },
    1.04
  );
  side(
    1,
    -14.03,
    6.61,
    '米',
    3.02,
    {
      side: 1,
      pots: true
    },
    0.57
  );
  for (const p of [-1, 1]) {
    for (const [g, _] of [5.5, -2.16, -13.88, 16.32].entries()) {
      region();
      frame(16.91 * p, _, (-p * PI) / 2);
      house(
        scene,
        g === 2 ? 6.73 : 7.04,
        [null, p < 0 ? '紙' : '布', null, '香'][g],
        2.88 + rand() * 0.53,
        4.62,
        {
          simple: true,
          shade: g === 1 ? 'a8a18b' : null
        }
      );
    }
    region();
    frame(9.43 * p, 15.46, PI);
    house(scene, 8.16, p === -1 ? '油' : '墨', 3.31, 5.7, {
      simple: true,
      side: p,
      cloth: true
    });
    frame(p * 6.49, -26.1, PI);
    house(scene, 6.22, null, 2.76, 3.83, {
      simple: true
    });
  }
  region();
  const trees = [
    [-4.98, 1.61, 5.82, false, 0.112],
    [5.12, 1.93, 4.74, true, -0.087],
    [-6.01, -6.46, 5.76, false, 0.085],
    [6.05, -9.77, 5.83, false, -0.081],
    [-6.77, 10.16, 7.8, false, 0.2],
    [6.72, 10.04, 7.26, true, -0.335],
    [-4.51, 17.32, 7.11, true, 0.11],
    [4.89, 16.81, 7.34, false, -0.23],
    [-3.25, -24.17, 5.22, false, 0.124],
    [3.31, -25.88, 5.45, true, -0.07],
    [10.9, -25.37, 6.77, false, -0.12],
    [-11, -18.4, 8.24, false, 0.25]
  ];
  for (let p of [-1, 1]) {
    for (let g of [-18.21, -6.22, 1.91, 9.29, 14.68])
      trees.push([p * (11.64 + rand() * 0.76), g, 6.2 + rand() * 3, rand() > 0.61, 0.13 * p]);
    for (let g = 0; g < 8; g++)
      trees.push([p * (22.71 + rand() * 3), -24 + g * 6, 6 + rand() * 6, rand() > 0.78, -p * 0.12]);
    for (let g = 0; g < 5; g++)
      trees.push([g===2?(p<0?-16.86:17.41):(g - 2) * 8.67, p < 0 ? -66.1 : 23, 7 + rand() * 4, rand() > 0.83, 0.13]);
  }
  for (let p = 0; p < trees.length; p++) {
    if (!(p % 5)) {
      region();
    }
    const [g, _, m, f] = trees[p];
    tree(scene, ...trees[p]);
    for (let E = 0; E < 9; E++)
      grass(scene, g + (rand() - 0.5) * 1.48, _ + (rand() - 0.5) * 1.51, 0.16 + rand() * 0.356);
    if (f)
      for (let E = 0; E < 100; E++) {
        const y = g + (rand() - 0.5) * m * 1.31;
        const v = _ + (rand() - 0.5) * m;
        const b = rand() * 0.064 + 0.032;
        scene.b.tri(
          [y, 0.013, v - b],
          [y + b, 0.013, v],
          [y - b * 0.48, 0.013, v + b * 0.65],
          pick(['bc5b36', '98432e', 'c88743', 'c24622'])
        );
      }
  }
  region();
  frame();
  const residents = [
    [-1.93, 4.83, 0],
    [-2.77, 4.71, 1, -1],
    [2.59, 3.34, 4, 1],
    [1.03, 0.14, 2],
    [-2.36, -2.68, 4],
    [-0.32, -5.36, 5],
    [-3.31, -8.77, 1, 1, 0.91],
    [-1.61, -12.66, 0, -1],
    [2.41, -12.32, 1],
    [5.29, -7.316, 2, -1],
    [10.43, -8.31, 1],
    [13.28, 1.53, 4],
    [13.11, 9.16, 0],
    [-13.45, -4.47, 5],
    [-12.73, -4.31, 1],
    [-8.89, 11.87, 2],
    [-10, 12.56, 4],
    [2.49, 14.79, 0],
    [-2.04, 14.31, 1],
    [-1.22, -24.51, 2],
    [3.23, 6.99, 3],
    [-3.04, -1.04, 3, -1],
    [3.74, -13.13, 3]
  ];
  for (let p of residents) person(scene, ...p);
  region();
  riverside(scene, region, frame, trees);
  const fence = [
    [-32, -70, 32, -62.16],
    [-32, 21.95, 32, 33],
    [-34, -68, -24.97, 25],
    [24.97, -68, 34, 25]
  ];
  blocks.push(...fence);
  return {
    stop: capital, start, area, elevation, places: [...places],
    mapBounds: [-27,-64,27,24],
    water: [river.z-river.half,river.z+river.half],
    crossings: bridges.map(b=>[b.x-b.half,river.z-b.span,b.x+b.half,river.z+b.span]),
    blocks, fence,
    residents:scene.residents,
    figures,
    trees
  };
}

export function walk(player, dx, dz, blocks) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
  for (let a = 0; a < steps; a++) {
    player.x += dx / steps;
    player.z += dz / steps;
    for (let o = 0; o < blocks.length; o++) {
      const [l, c, h, d] = blocks[o];
      if (player.x <= l - 0.294 || player.x >= h + 0.294 || player.z <= c - 0.294 || player.z >= d + 0.294)
        continue;
      const u = player.x - Math.max(l, Math.min(h, player.x));
      const p = player.z - Math.max(c, Math.min(d, player.z));
      const g = Math.hypot(u, p);
      if (g < 0.294 && g > 0) {
        player.x += u * (0.294 / g - 1);
        player.z += p * (0.294 / g - 1);
      }
    }
  }
}
