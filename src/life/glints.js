import { river } from '../places.js';

// Mirror each lantern below the actual water plane. Reflections that land
// outside the water are never evaluated by the water shader. Keep the
// three closest, strongest highlights and stretch them along the view ray.
export function reflections(out, lamps, town, eye, state) {
  out.fill(0);
  if (!lamps.length || state.night + 0.5 * state.dusk < 0.03 || eye.y < river.level + 0.05) return;
  const a = eye.y - river.level;
  let v0 = 0,
    v1 = 0,
    v2 = 0;
  for (let j = -1; j < lamps.length; j++) {
    const lamp = j < 0 ? (town.tableLamp ?? town.movingLamp) : lamps[j];
    if (!lamp) continue;
    const u = lamp[0] - eye.x,
      v = lamp[2] - eye.z;
    const r = u * u + v * v;
    if (r > 39 * 39 || r < 2 || lamp[1] <= river.level) continue;
    const k = a / (a + lamp[1] - river.level),
      x = eye.x + k * u,
      z = eye.z + k * v;
    if (
      !(town.water && x < (town.shoreX ?? 120) && z >= town.water[0] - 0.4 && z < town.water[1] + 0.4) &&
      !town.pools?.some((p) => x >= p[0] - 0.46 && x <= p[2] + 0.46 && z >= p[1] - 0.46 && z <= p[3] + 0.46)
    )
      continue;
    const score = (lamp[3] || 0.19) / (12 + r);
    if (score <= v2) continue;
    const i = score > v0 ? 0 : score > v1 ? 4 : 8;
    if (i < 8) {
      v2 = v1;
      out.copyWithin(8, 4, 8);
    }
    if (!i) {
      v1 = v0;
      v0 = score;
      out.copyWithin(4, 0, 4);
    } else if (i === 4) v1 = score;
    else v2 = score;
    const norm = 1 / Math.sqrt(r);
    out[i] = x;
    out[i + 1] = z;
    out[i + 2] = u * norm;
    out[i + 3] = v * norm;
  }
}

export function glint(lights, x, z, wave) {
  let gloss = 0;
  for (let j = 0; j < 12; j += 4) {
    const u = lights[j + 2],
      v = lights[j + 3];
    if (u === 0 && v === 0) break;
    const dx = x - lights[j],
      dz = z - lights[j + 1];
    const w = dx * u + dz * v;
    const width = dx * v - dz * u + wave * 0.0032;
    const shine = 1 - width * width * 6.3 - w * w * 0.188;
    if (shine > 0) gloss += shine * shine;
  }
  return gloss * Math.max(0.06, Math.min(1.26, 0.57 + wave * 0.017));
}
