import * as THREE from 'three';
import { createStop } from './visits.js';
import { byId, capital } from './gazetteer.js';
import { workshop } from './workshop.js';
import { palaceSurface } from './palace.js';
import { districtSurface } from './district.js';
import { trailSurface, animateTrail } from './trails.js';
import { regionalSurface } from './settlement.js';
import { roadSurface, ferryPosition } from './roadside.js';
import { area, elevation } from '../places.js';
import { drawActor, beginDay } from './actors.js';

// Paths and the immobile scenery can be made off the drawing thread. The
// browser transfers ownership of the vertex arrays without copying them.
// The visitor's materials, fonts, light buffers and textures stay on the GPU.
export function survey(id) {
  const scene = new THREE.Scene();
  const lamps = [];
  const painting = {
    survey: true,
    scene,
    lamps,
    add(batch, shadow = false) {
      if (!batch.count) return;
      if (batch.lamps) lamps.push(...batch.lamps);
      const geometry = batch.geometry();
      geometry.computeBoundingBox();
      const mesh = new THREE.Mesh(geometry, null);
      mesh.userData.shade = shadow;
      scene.add(mesh);
      return mesh;
    }
  };
  const { area: label, elevation: level, ...town } = createStop(painting, byId.get(id));
  for (const berth of town.boats ?? []) berth.boat = scene.children.indexOf(berth.boat);
  const buffers = [];
  const meshes = scene.children.map(({ geometry: g, userData }) => {
    const attributes = {};
    for (const [name, { itemSize, normalized, array }] of Object.entries(g.attributes)) {
      attributes[name] = { size: itemSize, unit: normalized, array };
      buffers.push(array.buffer);
    }
    const index = g.index.array;
    buffers.push(index.buffer);
    return { attributes, index, userData, bounds: g.boundingBox, sphere: g.boundingSphere };
  });
  return { body: { town, lamps, meshes }, buffers };
}

export function unpack(source, { town, lamps, meshes }, eye) {
  const scene = new THREE.Scene();
  for (const { attributes, index, userData, bounds, sphere } of meshes) {
    const geometry = new THREE.BufferGeometry();
    for (const [name, { size, unit, array }] of Object.entries(attributes)) {
      geometry.setAttribute(name, new THREE.BufferAttribute(array, size, unit));
    }
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.boundingBox = new THREE.Box3().copy(bounds);
    geometry.boundingSphere = new THREE.Sphere().copy(sphere);
    const part = new THREE.Mesh(geometry, userData.shade ? source.shade : source.ink);
    part.userData = userData;
    if(userData.machine)animateTrail(part,0);
    scene.add(part);
  }
  town.stop = byId.get(town.stop.id);
  if (town.stop === capital) {
    Object.assign(town, { area, elevation });
    palaceSurface(town);
  } else {
    regionalSurface(town);
    districtSurface(town);
    trailSurface(town);
  }
  roadSurface(town);
  for (const berth of town.boats ?? []) {
    berth.boat = scene.children[berth.boat];
    ferryPosition(berth);
  }
  const draft = Object.assign(Object.create(source), { scene, lamps, reassemble: true });
  const s = workshop(draft, town);
  for (const actor of town.actors) if (actor.art != null) drawActor(s, actor);
  beginDay(town, draft, eye);
  return { scene, town, lamps };
}
