import { byId } from './gazetteer.js';
import {
  connections,
  branch,
  advance,
  local,
  world,
  direction,
  bend,
  length,
  middle,
  ease,
  level
} from './connections.js';
import { forked, bankSide, onSpur, forkWidth, extraHeight, upland } from './slopes.js';
import { ferryPosition } from './roadside.js';
import { routeFinder } from '../routes.js';

// Keep waypoints in the dirt strip rather than letting a long diagonal
// shorten a mountain bend through the grass. Use the town's own pedestrian
// network for the part that can have buildings and people in the way.
export function onPath(edge, d, spur = false, heading = 1) {
  const u = edge.reverse ? length - d : d;
  const v = (x) => bend(edge, x) + (spur ? bankSide(edge) * forkWidth(edge, x) : 0);
  const p = world(edge, u, v(u));
  if (upland(edge)) {
    // Sample on either side of the waypoint. The head follows the grade
    // over a few paces, independent of the tread marks on the road.
    const h = (x) => level(edge, x) + (spur ? extraHeight(edge, x) : 0);
    const k = heading * (edge.reverse ? -1 : 1) * 1.7;
    p.pitch = Math.atan2(h(u + k) - h(u - k), Math.hypot(3.4, v(u + k) - v(u - k))) * 0.76 - 0.07;
    // The sea is below shoulder height on this path. Glance towards the
    // inlet without turning the walker's feet away from the path.
    if (spur && heading > 0 && edge.kind === 'coast' && d > 24 && d < 49) {
      const weight = ease((d - 24) / 9) * ease((49 - d) / 9);
      const aim = world(edge, u + 6 * Math.sign(k), bankSide(edge) * 18);
      p.glance = { yaw: Math.atan2(aim.x - p.x, p.z - aim.z), weight, pathPitch: p.pitch };
      p.pitch += (-0.37 - p.pitch) * weight;
    }
  }
  return p;
}
function onFootpath(edge, player) {
  if (!edge || !forked(edge)) return false;
  const [u, v] = local(edge, player);
  return onSpur(edge, u, v - bend(edge, u));
}
export function itinerary(town, player, goal, target = null, ridge = false) {
  const list = connections(town.stop.id, goal);
  if (!list) return;
  const leg = list[0];
  const destination = byId.get(goal);
  const place = { goal, name: target?.label ?? destination.name, leg, remaining: list.length };
  const here = branch(town, player);
  const active = here?.index === leg?.index && leg;
  const sidePath = onFootpath(here, player);
  const spur = leg && forked(leg) && (ridge || (active && sidePath));
  const outgoing = leg
    ? Math.min(leg.water ? 11.85 : middle, active ? advance(leg, player) + (forked(leg) ? 1.48 : 3) : 10.61)
    : 0;
  place.arrival = leg
    ? { ...onPath(leg, leg.water ? 11.85 : middle + 1.6), yaw: Math.PI * 0.5 - direction(leg.dir), pitch: 0 }
    : (target?.arrival ?? town.start);
  let route;
  if (here && !active && !here.water && advance(here, player) > 17) {
    const first = { waypoints: [{ x: player.x, z: player.z }], length: 0 };
    const step = upland(here) ? 1.64 : 4.5;
    for (let d = advance(here, player) - Math.min(3, step); d > 9; d -= step)
      append(first, onPath(here, d, sidePath, -1));
    const start = first.waypoints.at(-1);
    route = routeFinder(town, start)(leg ? onPath(leg, outgoing, spur) : place.arrival);
    if (!route) return;
    route.waypoints.unshift(...first.waypoints.slice(0, -1));
    route.length += first.length;
  } else route = routeFinder(town, player)(leg ? onPath(leg, outgoing, spur) : place.arrival);
  if (!route) return;
  if (leg) {
    const step = upland(leg) ? 1.64 : 4.4;
    if (!leg.water) for (let d = outgoing + step; d < middle; d += step) append(route, onPath(leg, d, spur));
    append(route, place.arrival);
  }
  return { place, route };
}
// A scenic viewpoint is just before the crossing. Walk down the middle
// of the path, stopping short of both the handoff and the direction sign.
export function scenicRoute(town, player, stop) {
  const edge = town.exits.find((e) => e.to === stop.to);
  if (!edge || edge.water) return;
  const last = advance(edge, stop.arrival);
  if (
    branch(town, player) === edge &&
    (advance(edge, player) > last - 7 ||
      (stop.spur && advance(edge, player) > 21 && !onFootpath(edge, player)))
  )
    return routeFinder(town, player)(stop.arrival);
  const trip = itinerary(town, player, stop.to, null, stop.spur);
  if (!trip) return;
  const route = { waypoints: [{ x: player.x, z: player.z }], length: 0 };
  for (const p of trip.route.waypoints.slice(1)) {
    if (branch(town, p) === edge && advance(edge, p) > last - 2.3) break;
    append(route, p);
  }
  append(route, stop.arrival);
  return route;
}
function append(route, p) {
  const end = route.waypoints.at(-1);
  const dist = Math.hypot(p.x - end.x, p.z - end.z);
  if (dist < 0.01) return;
  route.waypoints.push(p);
  route.length += dist;
}

export function ferry(town, player, state, onDock) {
  let boat;
  function dock() {
    if (!boat) return;
    boat.u = 16.151;
    ferryPosition(boat);
    boat = null;
    state.sailing = null;
  }
  function board(edge, goal) {
    boat = town.boats?.find((o) => o.edge.index === edge.index);
    if (!boat) return;
    const target = Math.PI * 0.5 - direction(edge.dir);
    const diff = Math.atan2(Math.sin(target - player.yaw), Math.cos(target - player.yaw));
    state.sailing = {
      to: edge.to,
      goal,
      d: Math.max(10.66, Math.min(12.9, advance(edge, player))),
      diff,
      pitch: player.pitch,
      fast: false,
      inbound: false,
      time: 0
    };
  }
  function cross(edge, opposite) {
    const trip = state.sailing;
    if (!trip) return;
    const u = length - boat.u;
    boat.u = 16.151;
    ferryPosition(boat);
    boat = town.boats.find((o) => o.edge.index === opposite.index);
    boat.u = u;
    trip.inbound = true;
    ferryPosition(boat);
    boat.boat.rotation.y += Math.PI;
  }
  function sail(dt, turn) {
    const trip = state.sailing;
    trip.time += dt;
    const before = trip.time - dt;
    const align = (t) => ease(t / 1.05);
    if (turn) trip.diff = trip.pitch = 0;
    const delta = align(trip.time) - align(before);
    player.yaw += delta * trip.diff;
    player.pitch -= delta * trip.pitch;
    const speed = trip.fast ? 22 : 4.4;
    const gap = Math.min(trip.d, length - trip.d);
    const step = dt * (2.36 + (speed - 2.36) * ease((gap - 12) / 12));
    trip.d = Math.min(length - 10.66, trip.d + step);
    const d = trip.inbound ? length - trip.d : trip.d;
    Object.assign(player, onPath(boat.edge, d));
    boat.u = Math.max(16.151, d);
    ferryPosition(boat);
    if (trip.inbound) boat.boat.rotation.y += Math.PI;
    if (trip.d >= length - 10.66) {
      dock();
      onDock(trip.goal);
    }
    return step;
  }
  return { dock, board, cross, sail };
}
