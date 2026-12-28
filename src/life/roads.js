import { workshop } from '../world/workshop.js';
import { plant, rock, mountainRange } from '../world/terrain.js';
import { house, lantern } from '../architecture.js';
import { ensemble } from './ensemble.js';
import { walk } from '../town.js';
import { InkBatch, PI } from '../geometry.js';

export function route(painting, key, year, far, near, width = 6.7, water = null, bridge = 0, custom = false) {
  const world = {
    stop: { id: key, year, number: 17 },
    figures: [],
    trees: [],
    blocks: [],
    water,
    roofShade: [],
    elevation: () => 0
  };
  const s = workshop(painting, world);
  const cast = ensemble(painting, world);
  const bounds = world.blocks;
  world.extras = cast.stage.figures;
  if (!custom) {
    bounds.push(
      [-90, far - 6, 90, far],
      [-90, near, 90, near + 6],
      [-90, far, -width, near],
      [width, far, 90, near]
    );
    const ground = (a, b) => {
      for (let z = a; z < b; z += 12) {
        const d = Math.min(12, b - z);
        for (let i = -5; i < 5; i++)
          s.b.flat(
            12 * i + 6,
            -0.006,
            z + d * 0.5,
            12,
            d,
            Math.abs(i + 0.5) < 1 ? 'eee1c8' : 'cebfa1',
            'earth'
          );
        for (const x of [-1, 1])
          for (let i = 0; i < 13; i++) {
            const u = x * (2.2 + s.rand() * 4),
              v = z + s.rand() * d;
            s.b.flat(u, 0.003, v, 0.07 + 0.13 * s.rand(), 0.09, '897558', 'shade', 0.41);
          }
      }
    };
    if (!water) ground(far - 28, near + 24);
    else {
      const [a, b] = water;
      ground(far - 28, a);
      ground(b, near + 24);
      s.b.flat(0, -1.08, (a + b) / 2, 156, b - a + 0.1, 'ff00ff', 'white', 0);
      for (const z of water) s.b.box(0, -0.69, z, 125, 1.35, 0.17, '938675', 'stone');
      bounds.push([-90, a, -bridge, b], [bridge, a, 90, b]);
      for (const z of water)
        for (const side of [-1, 1]) {
          for (let i = 0; i < 8; i++)
            rock(s, side * (6 + i * 3), -1.14, z, 1.1 + s.rand(), 1 + s.rand() * 0.85);
          plant(s, side * 7.25, z + (z === a ? -2 : 2), 6, 'willow', side * 0.19);
        }
    }
    s.flush();
    const city = key === 'streetcar';
    mountainRange(s, 'hills', key === 'envoy' ? -76 : city ? -41 : far - 14);
    s.flush();
    for (let v = near + 7; !city && v > far - 13; v -= 8.9) {
      if (water && v >= water[0] && v <= water[1]) continue;
      for (const d of [-1, 1]) {
        rock(s, d * (19 + s.rand() * 9), -0.48, v, 7.2, 4 + s.rand() * 9);
        plant(s, d * (10.6 + s.rand() * 4), v, 5 + 4 * s.rand(), 'pine');
      }
      s.flush();
    }
  }
  return {
    s,
    world,
    cast,
    move: (p, dx, dz) => walk(p, dx, dz, bounds),
    elapsed: 0,
    paint(p, state) {
      this.place?.(p, state);
      if (!this.shaded) {
        cast.shadows();
        this.shaded = true;
      }
      cast.update(p, { ...state, peopleTime: this.elapsed });
    }
  };
}

export function hamlet(s, z, offset = 7.9, signs = [null, '茶']) {
  for (const side of [-1, 1]) {
    s.frame(side * offset, z, (-side * PI) / 2);
    house(s, 7.7, signs[+(side === 1)], 2.97, 5.5, { simple: true, plain: true });
    s.flush();
  }
}

export function post(s, x, z, side) {
  const b = s.frame(x, z, (side * PI) / 2);
  b.box(0, 1.65, 0, 0.11, 3.3, 0.11, '593f32', 'timber');
  b.box(0, 3.1, 0.34, 0.1, 0.115, 1.02, '573c2e');
  lantern(b, 0, 2.55, 0.68, 0.235);
  s.block(0, 0, 0.21, 0.21);
}

// Build a hull lengthwise. Both ends rise clear of the waterline.
export function hull(b, length = 6, width = 2, deck = -0.43) {
  const h = length / 2,
    r = width / 2;
  for (const side of [-1, 1]) {
    const plank = (v, u) => [
      side * r * (0.74 + u * 0.26) * (1 - 0.64 * Math.pow(Math.abs(v), 4)),
      deck - 0.65 + u * 0.77 + Math.pow(Math.abs(v), 4) * 0.38,
      h * v
    ];
    for (let i = -5; i < 5; i++) {
      const a = i / 5,
        c = (i + 1) / 5;
      b.quad(plank(a, 0), plank(c, 0), plank(c, 1), plank(a, 1), '704a31', 'boards');
      b.stick(plank(a, 1), plank(c, 1), 0.055, '553725');
      b.quad([0, deck, h * a], [0, deck, h * c], plank(c, 1), plank(a, 1), '987150', 'boards');
    }
    b.box(0, deck + 0.2, side * h, width * 0.44, 0.64, 0.08, '654431', 'timber');
  }
  b.box(0, deck + 0.064, 0, width * 0.85, 0.07, length * 0.68, 'ad865d', 'boards');
}

export function piece(cast, make, x = 0, z = 0, y = 0) {
  const b = new InkBatch();
  make(b);
  return cast.object(b, x, z, y);
}
