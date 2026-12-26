import * as THREE from 'three';
import Scenery from './scenery.worker.js?worker';
import { byId } from './gazetteer.js';
import { unpack } from './parcel.js';
import { createStop } from './visits.js';
import { branch, advance, middle, handoff } from './connections.js';

// Keep one neighbour in reserve. On reaching the summit the old village
// becomes that neighbour, so a U-turn needs neither a rebuild nor a fade.
export function stream(painting, town, player, arrive) {
  let next,
    building,
    worker,
    idle,
    disabled = false;

  function abandon() {
    worker?.terminate();
    idle?.();
    worker = idle = building = null;
    if (next) {
      painting.release(next.scene);
      next = null;
    }
  }
  function create(id, eye) {
    const draft = Object.assign(Object.create(painting), { scene: new THREE.Scene(), lamps: [], eye });
    const town = createStop(draft, byId.get(id));
    return { town, scene: draft.scene, lamps: draft.lamps };
  }
  function prepare(edge) {
    const id = edge.to;
    if (next?.town.stop.id === id || building === id) return;
    abandon();
    building = id;
    const fallback = () => {
      if (building !== id) return;
      worker?.terminate();
      worker = null;
      disabled = true;
      const make = () => {
        if (building === id) {
          next = create(id, handoff(edge, player).p);
          building = idle = null;
        }
      };
      if (window.requestIdleCallback) {
        const n = window.requestIdleCallback(make, { timeout: 1800 });
        idle = () => window.cancelIdleCallback(n);
      } else {
        const n = setTimeout(make, 50);
        idle = () => clearTimeout(n);
      }
    };
    if (disabled || !window.Worker || location.protocol === 'file:') return fallback();
    try {
      const thread = (worker = new Scenery());
      thread.onmessage = ({ data }) => {
        if (thread !== worker || building !== id) return;
        try {
          next = unpack(painting, data, handoff(edge, player).p);
          building = null;
          thread.terminate();
          worker = null;
        } catch {
          fallback();
        }
      };
      thread.onerror = (e) => {
        e.preventDefault();
        if (thread === worker) fallback();
      };
      thread.postMessage(id);
    } catch {
      fallback();
    }
  }

  function step() {
    const edge = branch(town, player);
    const d = edge ? advance(edge, player) : 0;
    if (d < 14) {
      if (next || building) abandon();
      return;
    }
    if (d < 19) return;
    prepare(edge);
    if (d <= middle) return;
    const { opposite, p } = handoff(edge, player);
    if (!next) {
      abandon();
      next = create(edge.to, p);
    }
    const last = { town: { ...town }, scene: painting.scene, lamps: painting.lamps };
    delete last.town.localDrawing;
    painting.scene = next.scene;
    painting.lamps = next.lamps;
    for (const k of Object.keys(town)) delete town[k];
    Object.assign(town, next.town);
    next = last;
    painting.inkTime.rotate(p.yaw - player.yaw);
    Object.assign(player, p);
    painting.prepare(town);
    arrive(edge, opposite);
  }
  return {
    abandon,
    step,
    prepare,
    get neighbour() {
      return next?.town.stop.id;
    },
    get building() {
      return building;
    }
  };
}
