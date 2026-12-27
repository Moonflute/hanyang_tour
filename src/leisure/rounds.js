import { clearSegment } from '../routes.js';
const { sin, cos, atan2, hypot, min, max, exp } = Math;

export function quicken(f) {
  const a = f.actor;
  if (!f.end || a.job || a.kind !== 'neighbour' || a.dayOnly) return;
  const old = a.art === 5 || a.art === 10;
  f.stride = (old ? 7.53 : a.parcel ? 6.98 : 6.35) / f.mesh.scale.y;
  if (!a.visits) f.pace *= old ? 0.79 : a.art === 2 ? 0.84 : 1;
  f.offDuty = !a.visits && !a.beat && !a.venue && !a.court && !a.parcel;
}
// Look up and exchange a nod without changing either person's path.
export function manners(town, f, t, dt) {
  if (!f.stride) return;
  f.nod = max(0, (f.nod || 0) - dt);
  if (f.offDuty) {
    const jog = f.actor.art === 11 || f.actor.art === 8;
    const speed = jog && sin(t * 0.42 + f.phase) > 0.76 ? 1.77 : 1;
    f.hurry = (f.hurry || 1) + (speed - (f.hurry || 1)) * (1 - exp(-dt * 4));
  }
  if (f.nextHello > t || f.nod > 0) return;
  f.nextHello = t + 0.68;
  const a = f.actor;
  for (const other of town.figures) {
    if (!other.stride || f === other || other.cooldown > t) continue;
    const dx = other.actor.x - a.x,
      dz = other.actor.z - a.z;
    if (dx * dx + dz * dz > 4.84 || dx * sin(f.yaw) + dz * cos(f.yaw) < 0.23) continue;
    if (dx * sin(other.yaw) + dz * cos(other.yaw) > -0.2) continue;
    other.nod = f.nod = 1.3;
    other.cooldown = other.nextHello = f.cooldown = f.nextHello = t + 13;
    break;
  }
}
function refuge(town, f) {
  const { actor: a, home } = f;
  let best = Infinity,
    goal = null;
  const near = (x, z) => {
    const d = hypot(x - a.x, z - a.z);
    if (d >= best || d > 10 || !clearSegment(a, { x, z }, town.blocks, 0.36)) return;
    best = d;
    goal = { x, z };
  };
  for (const [x, z, w, h] of town.roofShade ?? []) {
    near(x + min(w - 0.55, max(0.55 - w, a.x - x)), z + min(h - 0.55, max(0.55 - h, a.z - z)));
  }
  for (const [l, t, r, b] of town.blocks) {
    if (r - l < 3 || b - t < 2.5 || b - t > 12 || r - l > 16) continue;
    near(min(r, max(l, home.x)), a.z > b ? b + 0.55 : t - 0.55);
    near(a.x > r ? r + 0.55 : l - 0.55, min(b, max(t, home.z)));
  }
  return goal;
}
// A detour is always retraced to the same point before the usual beat resumes.
export function shelterStep(town, f, state, dt, player) {
  if (!f.offDuty) return null;
  const rain = state.rain > 0.53,
    night = state.night > 0.64;
  const mode = night ? 'home' : rain ? 'cover' : null;
  const a = f.actor;
  if (!f.detour) {
    if (!mode) return null;
    const goal = night ? f.home : (refuge(town, f) ?? f.home);
    f.detour = { mode, goal, from: { x: a.x, z: a.z } };
  }
  const trip = f.detour;
  if (mode !== trip.mode) trip.returning = true;
  const p = trip.returning ? trip.from : trip.goal;
  const dx = p.x - a.x,
    dz = p.z - a.z,
    d = hypot(dx, dz);
  let moved = 0;
  if (d > 0.006) {
    const diff = atan2(dx, dz) - f.yaw,
      angle = atan2(sin(diff), cos(diff));
    f.yaw += min(2.54 * dt, max(-2.54 * dt, angle));
    if (Math.abs(angle) < 0.63 && hypot(player.x - a.x, player.z - a.z) > 1.2) {
      moved = min(d, dt * (rain ? 1.44 : 0.86));
      const x = a.x + (dx * moved) / d,
        z = a.z + (dz * moved) / d;
      const blocked = town.figures.some(
        (g) =>
          g !== f &&
          !g.actor.night &&
          (x - g.actor.x) ** 2 + (z - g.actor.z) ** 2 < 0.32 &&
          (x - g.actor.x) * dx + (z - g.actor.z) * dz < 0
      );
      if (blocked) {
        moved = 0;
        trip.wait = (trip.wait || 0) + dt;
        if (trip.wait > 2 && !trip.returning) trip.returning = true;
      } else {
        a.x = x;
        a.z = z;
        f.gait += moved * f.stride;
      }
    }
  } else if (trip.returning) {
    f.detour = null;
  }
  f.walk += ((moved ? 1 : 0) - f.walk) * (1 - exp(-9 * dt));
  if (f.walk < 0.009) f.walk = 0;
  return moved;
}
