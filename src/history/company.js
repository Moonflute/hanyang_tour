import { DynamicDrawUsage } from 'three';
import { sin, cos, tint } from '../geometry.js';
import { piece } from '../life/roads.js';
import { sides } from './ink.js';

// Articulated ranks share one buffer per file. Boots swing around the hips,
// hands and equipment around the forward shoulder. No vertical root motion.
export function rank(trip, count, kit, offset = 0, detail = 1) {
  const { coat, trim, arm, enemy } = kit;
  const spans = [];
  const group = piece(trip.cast, (b) => {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) * 0.5) * 1.18,
        z = 0.21 * sin(i * 7.6 + offset);
      b.frame(x, z);
      const cloth = tint(coat, 0.82 + 0.28 * (0.5 + 0.5 * cos(i * 3 + offset)));
      const part = (axis, d, draw) => {
        const k = b.count * 3;
        draw();
        spans.push([k, b.count * 3, x, z, axis, d, i]);
      };
      const rod = (a, c, r, k = trim, e = r) => b.stick(a, c, r, k, e, 4);
      if (detail === 0) {
        b.tri([-0.31, 0.22, 0], [0.31, 0.22, 0], [0, 1.65, 0], cloth);
        b.tri([0, 0.21, -0.23], [0, 0.21, 0.21], [0, 1.65, 0], coat);
        b.box(0, 1.53, 0, 0.29, 0.25, 0.29, trim);
        b.tri([0.21, 0.75, 0], [0.26, 0.76, 0], [0.48, 2.8, 0.38], trim);
        continue;
      }
      for (const d of sides)
        part(0.8, d, () => {
          rod([0.12 * d, 0.81, 0], [0.15 * d, 0.09, 0.01], 0.11, '3b3531', 0.068);
          if (detail > 1) b.box(0.15 * d, 0.078, 0.056, 0.136, 0.147, 0.285, '362926');
        });
      b.turn(
        0,
        0.44,
        0,
        [
          [0.34, 0],
          [0.227, 0.46],
          [0.28, 0.81],
          [0.16, 0.91]
        ],
        cloth,
        'weave',
        detail > 1 ? 8 : 5
      );
      b.turn(
        0,
        0.93,
        0,
        [
          [0.239, 0],
          [0.253, 0.09]
        ],
        trim,
        'white',
        6
      );
      b.turn(
        0,
        1.346,
        0,
        [
          [0.104, 0],
          [0.161, 0.14],
          [0.155, 0.26]
        ],
        'cf9566',
        'paper',
        6
      );
      b.turn(
        0,
        1.55,
        0,
        [
          [enemy ? 0.335 : 0.218, 0],
          [0.181, 0.071],
          [0.063, 0.214]
        ],
        trim,
        'paper',
        7
      );
      if (detail > 1) {
        b.box(0, 1.535, 0.152, 0.242, 0.023, 0.018, '342524');
        b.box(0, 1.46, 0.163, 0.053, 0.07, 0.054, 'c08461');
        b.box(0, 1.687, 0.131, 0.047, 0.163, 0.042, 'e4b558');
        b.box(0, 0.983, 0.236, 0.092, 0.068, 0.02, 'dca854');
        b.turn(
          0,
          1.75,
          0,
          [
            [0.061, 0],
            [0.021, 0.19]
          ],
          'b44323',
          'weave',
          5
        );
        for (let j = 0; j < 4; j++)
          b.box(0, 0.655 + j * 0.16, 0.29 - j * 0.012, 0.392, 0.035, 0.028, '978365');
        if (enemy) {
          rod([-0.21, 0.83, -0.23], [-0.21, 2.33, -0.23], 0.025);
          b.panel(-0.21, 2.01, -0.23, 0.37, 0.66, 'ead9b7');
          b.panel(-0.21, 2, -0.237, 0.21, 0.17, coat, 'disc');
        }
      }
      part(1.22, 0, () => {
        for (const d of sides) {
          const v = d < 0 ? 0.27 : 0.56;
          rod([0.234 * d, 1.23, 0], [d * 0.31, 1.113, 0.21], 0.127, cloth, 0.108);
          rod([d * 0.31, 1.113, 0.21], [d * 0.12, 1.236, v], 0.104, cloth, 0.061);
          if (detail > 1) b.box(d * 0.12, 1.236, v, 0.116, 0.124, 0.114, 'dca67d');
        }
        if (arm === 'bow') {
          for (const d of sides) {
            rod([0.117, 1.22, 0.589], [0.117, 1.22 + 0.42 * d, 0.531], 0.037, '7e442b');
            rod([0.117, 1.22 + 0.42 * d, 0.531], [0.117, 1.22 + 0.706 * d, 0.31], 0.034, trim);
            rod([0.117, 1.22 + 0.706 * d, 0.31], [-0.12, 1.22, 0.22], 0.009, 'd9c9a9');
          }
          rod([-0.12, 1.25, 0.18], [0.188, 1.255, 0.92], 0.015);
        } else if (arm === 'musket') {
          rod([-0.185, 1.31, -0.08], [0.122, 1.19, 0.88], 0.081, '7d452d', 0.044);
          rod([-0.11, 1.345, 0.157], [0.282, 1.24, 1.433], 0.043, '363036');
        } else {
          rod([0.24, 0.41, -0.48], [0.278, 2.34, 1.13], 0.037, '533f2b');
          rod([0.278, 2.34, 1.13], [0.28, 2.69, 1.4], 0.079, 'a59675', 0.002);
          b.box(-0.206, 1.035, 0.389, 0.399, 0.83, 0.084, trim, 'boards');
          if (detail > 1) b.panel(-0.206, 1.068, 0.44, 0.258, 0.258, 'dcad63', 'disc');
        }
      });
    }
  });
  group.frustumCulled = false;
  const p = group.geometry.attributes.position,
    src = detail ? p.array.slice() : null;
  if (detail) p.setUsage(DynamicDrawUsage);
  trip.soldiers = (trip.soldiers || 0) + count;
  return (x, z, y, yaw, t, pace = 0, aim = 0, visible = true) => {
    group.visible = visible;
    if (!visible) return;
    group.position.set(x, y, z);
    group.rotation.y = yaw;
    if (!detail) return;
    for (const [start, end, u, v, h, d, i] of spans) {
      const a = d ? pace * d * 0.351 * sin(7.21 * t + i * 1.12 + offset) : aim + 0.032 * sin(t * 3 + i);
      const c = cos(a),
        s = sin(a);
      for (let j = start; j < end; j += 3) {
        const dy = src[j + 1] - h,
          dz = src[j + 2] - v;
        p.array[j + 1] = h + dy * c - dz * s;
        p.array[j + 2] = v + dy * s + dz * c;
      }
    }
    p.needsUpdate = true;
  };
}
export const archer = { coat: '346280', trim: '282c38', arm: 'bow' };
export const foot = { coat: '863429', trim: '3b3333', arm: 'spear' };
export const gun = { ...foot, arm: 'musket', enemy: true };
