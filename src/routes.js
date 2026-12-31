// Find a quiet walking route on demand. Coordinates and the 29.4 cm
// clearance come from walk(), so a path never crosses a wall or the river.
const cell = 0.25;
const clearance = 0.308;
export function clearSegment(a, b, blocks, margin = clearance) {
  const dx = b.x - a.x || 1e-8,
    dz = b.z - a.z || 1e-8;
  for (const [l, t, r, u] of blocks) {
    const x1 = (l - margin - a.x) / dx,
      x2 = (r + margin - a.x) / dx;
    const z1 = (t - margin - a.z) / dz,
      z2 = (u + margin - a.z) / dz;
    if (Math.max(0, Math.min(x1, x2), Math.min(z1, z2)) < Math.min(1, Math.max(x1, x2), Math.max(z1, z2)))
      return false;
  }
  return true;
}
export function routeFinder(town, start) {
  const margin = clearance;
  const [left, top, right, bottom] = town.mapBounds;
  const w = Math.ceil((right - left) / cell) + 1,
    h = Math.ceil((bottom - top) / cell) + 1;
  const blocked = new Uint8Array(w * h);
  const parents = new Int32Array(w * h).fill(-1);
  const gridX = (x) => (x - left) / cell,
    gridZ = (z) => (z - top) / cell;
  const point = (i) => ({ x: left + (i % w) * cell, z: top + Math.floor(i / w) * cell });
  for (const [l, t, r, u] of town.blocks) {
    const a = Math.max(0, Math.ceil(gridX(l - margin))),
      b = Math.min(w, Math.floor(gridX(r + margin)) + 1);
    if (a >= b) continue;
    for (
      let row = Math.max(0, Math.ceil(gridZ(t - margin)));
      row <= Math.min(h - 1, Math.floor(gridZ(u + margin)));
      row++
    ) {
      blocked.fill(1, row * w + a, row * w + b);
    }
  }
  function gridPoint(p, needPath) {
    const x = Math.round(gridX(p.x)),
      z = Math.round(gridZ(p.z));
    let best = -1,
      cost = Infinity;
    for (let j = z - 3; j <= z + 3; j++)
      for (let i = x - 3; i <= x + 3; i++) {
        if (j < 1 || i < 1 || i >= w - 1 || j >= h - 1) continue;
        const k = j * w + i;
        if (blocked[k] || (needPath && parents[k] < 0)) continue;
        const d = (gridX(p.x) - i) ** 2 + (gridZ(p.z) - j) ** 2;
        if (d < cost) {
          best = k;
          cost = d;
        }
      }
    return best;
  }
  const q = new Int32Array(w * h);
  let count = 0;
  const origin = gridPoint(start, false);
  if (origin < 0) return () => null;
  q[count++] = origin;
  parents[origin] = origin;
  const directions = [-w, 1, w, -1, -w + 1, w + 1, w - 1, -w - 1];
  for (let at = 0; at < count; at++) {
    const k = q[at];
    if (k < w || k >= w * (h - 1) || k % w === 0 || k % w === w - 1) continue;
    for (let j = 0; j < 8; j++) {
      const v = k + directions[j];
      if (parents[v] >= 0 || blocked[v]) continue;
      if (j >= 4 && (blocked[k + directions[j % 4]] || blocked[k + directions[(j + 1) % 4]])) continue;
      q[count++] = v;
      parents[v] = k;
    }
  }
  return (end) => {
    let node = gridPoint(end, true);
    if (node < 0) return null;
    const path = [end];
    while (node !== origin) {
      path.push(point(node));
      node = parents[node];
    }
    path.push(point(origin), { x: start.x, z: start.z });
    const waypoints = [path.at(-1)];
    let length = 0;
    for (let i = path.length - 1; i > 0;) {
      // Collapse straight segments. Quadratic search is bounded by 96 grid
      // cells so even a long walk between the two banks remains inexpensive.
      let j = Math.max(0, i - 96);
      while (j < i - 1 && !clearSegment(path[i], path[j], town.blocks)) j++;
      const d = Math.hypot(path[i].x - path[j].x, path[i].z - path[j].z);
      if (d > 0.005) {
        length += d;
        waypoints.push(path[j]);
      }
      i = j;
    }
    return { waypoints, length };
  };
}

// The camera turns gradually. A traveller can keep looking around by
// dragging. Any manual step, the stop button or arrival ends the walk.
export function stroll(player, stopInput, refresh, control = document.querySelector('#walking')) {
  let journey = null;
  const cancel = () => {
    journey?.place.finish?.();
    journey = null;
    control.hidden = true;
  };
  control.onclick = cancel;
  function go(place, route, onArrival) {
    if (!route) return;
    cancel();
    stopInput();
    const p = route.waypoints;
    journey = { place, p, index: 1, paused: 0, x: player.x, z: player.z, onArrival };
    control.hidden = false;
    const count = place.remaining > 1 ? ' ' + place.remaining + '구간' : '';
    control.querySelector('span').textContent = place.escort ? '등롱 따라 걷기 · 멈춤' : place.name + '까지' + count + ' · 걷기 멈춤';
    refresh();
  }
  function read(dt, manual) {
    if (!journey) return manual;
    if (manual.dx || manual.dz) {
      cancel();
      return manual;
    }
    const q = journey;
    if (manual.turn || manual.freeLook) {
      q.paused = 2.4;
      q.freeLook = true;
    }
    q.paused = Math.max(0, q.paused - dt);
    while (q.index < q.p.length && Math.hypot(q.p[q.index].x - player.x, q.p[q.index].z - player.z) < 0.039)
      q.index++;
    const pace = q.place.update?.(dt, player, q) ?? (q.place.goal ? 2.5 : 1.78);
    if (q.index >= q.p.length) {
      if (q.place.escort && !q.place.done()) return manual;
      if (q.paused) {
        cancel();
        q.onArrival?.();
        return manual;
      }
      const end = q.place.arrival;
      const delta = Math.atan2(Math.sin(end.yaw - player.yaw), Math.cos(end.yaw - player.yaw));
      const pitch = end.pitch - player.pitch;
      if (Math.abs(delta) + Math.abs(pitch) < 0.02) {
        cancel();
        q.onArrival?.();
        return manual;
      }
      const turn = Math.min(1.76 * dt, Math.max(-1.76 * dt, delta * (1 - Math.exp(-dt * 5.8))));
      player.yaw += turn;
      player.pitch += pitch * (1 - Math.exp(-dt * 3.76));
      return { dx: 0, dz: 0, turn };
    }
    const next = q.p[q.index];
    const dx = next.x - player.x,
      dz = next.z - player.z;
    const remaining = Math.hypot(dx, dz);
    const fraction = Math.min(1, (pace * dt) / remaining);
    let heading = Math.atan2(dx, -dz);
    if (next.glance && !q.freeLook) {
      const gap = next.glance.yaw - heading;
      heading += Math.atan2(Math.sin(gap), Math.cos(gap)) * next.glance.weight;
    }
    const delta = Math.atan2(Math.sin(heading - player.yaw), Math.cos(heading - player.yaw));
    const turn = q.paused ? 0 : Math.min(1.33 * dt, Math.max(-1.33 * dt, delta * (1 - Math.exp(-dt * 3))));
    player.yaw += turn;
    if (!q.paused) {
      const pitch = q.freeLook && next.glance ? next.glance.pathPitch : next.pitch;
      player.pitch += ((pitch ?? -0.03) - player.pitch) * (1 - Math.exp(-dt * 1.47));
    }
    if (pace > 0 && Math.hypot(player.x - q.x, player.z - q.z) < 0.0001) q.blocked = (q.blocked || 0) + dt;
    else q.blocked = 0;
    q.x = player.x;
    q.z = player.z;
    if (q.blocked > 0.7) {
      cancel();
      return manual;
    }
    return { dx: dx * fraction, dz: dz * fraction, turn: manual.turn + turn };
  }
  return {
    go,
    cancel,
    read,
    get place() {
      return journey?.place;
    },
    get active() {
      return !!journey;
    }
  };
}
